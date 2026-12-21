import { fetchWithAuth, requestData } from '../client';
import { ApiError, apiErrorFromResponse } from '../errors';
import type {
  CopilotActionResponse,
  CopilotAskRequest,
  CopilotConversation,
  CopilotMessage,
  CopilotStreamAction,
  CopilotStreamDone,
  CopilotStreamMeta,
  CopilotStreamStatus,
  CopilotIntent,
  PendingActionDto,
  AiUsageSummary,
} from '../types';
import { env } from '@/lib/env';

export type CopilotStreamEvent =
  | { event: 'meta'; data: CopilotStreamMeta }
  | { event: 'token'; data: { text: string } }
  | { event: 'status'; data: CopilotStreamStatus }
  | { event: 'action'; data: CopilotStreamAction }
  | { event: 'done'; data: CopilotStreamDone }
  | { event: 'error'; data: { message: string } };

interface CopilotStreamOptions {
  signal: AbortSignal;
  onEvent: (event: CopilotStreamEvent) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCopilotIntent(value: unknown): value is CopilotIntent {
  return value === 'GENERAL' || value === 'ANALYTICS' || value === 'ACTION';
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isPendingAction(value: unknown): value is PendingActionDto | null {
  return (
    value === null ||
    (isRecord(value) &&
      typeof value.actionId === 'string' &&
      (value.type === 'EXPENSE' || value.type === 'INCOME') &&
      typeof value.amount === 'number' &&
      typeof value.categoryId === 'number' &&
      typeof value.categoryName === 'string' &&
      typeof value.date === 'string' &&
      typeof value.description === 'string' &&
      (typeof value.merchant === 'string' || value.merchant === null) &&
      typeof value.paymentMethod === 'string')
  );
}

function isStreamMeta(value: Record<string, unknown>): value is Record<string, unknown> & CopilotStreamMeta {
  return (
    typeof value.conversationId === 'string' &&
    isCopilotIntent(value.intent) &&
    isStringArray(value.intents)
  );
}

function isStreamAction(value: Record<string, unknown>): value is Record<string, unknown> & CopilotStreamAction {
  return (
    typeof value.conversationId === 'string' &&
    value.intent === 'ACTION' &&
    typeof value.answer === 'string' &&
    isPendingAction(value.pendingAction)
  );
}

function isStreamDone(value: Record<string, unknown>): value is Record<string, unknown> & CopilotStreamDone {
  return (
    typeof value.conversationId === 'string' &&
    typeof value.intent === 'string' &&
    isStringArray(value.intents)
  );
}

function decodeSseEvent(eventName: string, data: string): CopilotStreamEvent | null {
  if (!data || !['meta', 'token', 'status', 'action', 'done', 'error'].includes(eventName)) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(data);
  } catch {
    throw new Error(`The Copilot stream returned invalid JSON for the ${eventName} event.`);
  }
  if (!isRecord(payload)) throw new Error(`The Copilot stream returned an invalid ${eventName} event.`);

  switch (eventName) {
    case 'meta':
      if (isStreamMeta(payload)) return { event: 'meta', data: payload };
      break;
    case 'token':
      if (typeof payload.text === 'string') return { event: 'token', data: { text: payload.text } };
      break;
    case 'status':
      if (isCopilotIntent(payload.step) && typeof payload.label === 'string') {
        return { event: 'status', data: { step: payload.step, label: payload.label } };
      }
      break;
    case 'action':
      if (isStreamAction(payload)) return { event: 'action', data: payload };
      break;
    case 'done':
      if (isStreamDone(payload)) return { event: 'done', data: payload };
      break;
    case 'error':
      if (typeof payload.message === 'string') return { event: 'error', data: { message: payload.message } };
      break;
  }

  throw new Error(`The Copilot stream returned an invalid ${eventName} event.`);
}

function dispatchSseFrame(frame: string, onEvent: CopilotStreamOptions['onEvent']): void {
  let eventName = 'message';
  const dataLines: string[] = [];

  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith(':')) continue;
    const separator = line.indexOf(':');
    const field = separator < 0 ? line : line.slice(0, separator);
    const rawValue = separator < 0 ? '' : line.slice(separator + 1);
    const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue;
    if (field === 'event') eventName = value;
    if (field === 'data') dataLines.push(value);
  }

  const event = decodeSseEvent(eventName, dataLines.join('\n'));
  if (event) onEvent(event);
}

function nextSseFrame(buffer: string): { frame: string; length: number } | null {
  const separator = /\r?\n\r?\n/.exec(buffer);
  if (!separator || separator.index === undefined) return null;
  return { frame: buffer.slice(0, separator.index), length: separator[0].length };
}

async function consumeSseStream(response: Response, options: CopilotStreamOptions): Promise<void> {
  if (!response.body) {
    throw new ApiError({ status: response.status, message: 'The Copilot stream returned no response body.' });
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      let nextFrame = nextSseFrame(buffer);
      while (nextFrame) {
        dispatchSseFrame(nextFrame.frame, options.onEvent);
        buffer = buffer.slice(nextFrame.length + nextFrame.frame.length);
        nextFrame = nextSseFrame(buffer);
      }
    }

    if (buffer.trim()) dispatchSseFrame(buffer, options.onEvent);
  } finally {
    reader.releaseLock();
  }
}

async function streamAsk(body: CopilotAskRequest, options: CopilotStreamOptions): Promise<void> {
  const response = await fetchWithAuth(`${env.apiBaseUrl}/api/v1/copilot/ask/stream`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(body),
    signal: options.signal,
  });
  if (!response.ok) throw await apiErrorFromResponse(response);
  await consumeSseStream(response, options);
}

export const copilotApi = {
  conversations: () =>
    requestData<CopilotConversation[]>({
      url: '/api/v1/copilot/conversations',
      method: 'GET',
      withCredentials: true,
    }),
  deleteConversation: (conversationId: string) =>
    requestData<null>({
      url: `/api/v1/copilot/conversations/${encodeURIComponent(conversationId)}`,
      method: 'DELETE',
      withCredentials: true,
    }),
  streamAsk,
  messages: (conversationId: string) =>
    requestData<CopilotMessage[]>({
      url: `/api/v1/copilot/conversations/${encodeURIComponent(conversationId)}/messages`,
      method: 'GET',
      withCredentials: true,
    }),
  confirmAction: (actionId: string) =>
    requestData<CopilotActionResponse>({
      url: `/api/v1/copilot/actions/${encodeURIComponent(actionId)}/confirm`,
      method: 'POST',
      withCredentials: true,
    }),
  cancelAction: (actionId: string) =>
    requestData<CopilotActionResponse>({
      url: `/api/v1/copilot/actions/${encodeURIComponent(actionId)}/cancel`,
      method: 'POST',
      withCredentials: true,
    }),
  usageSummary: (days: number) =>
    requestData<AiUsageSummary>(
      {
        url: '/api/copilot/usage',
        method: 'GET',
        params: { days },
        withCredentials: true,
      },
      { unwrapEnvelope: false },
    ),
};

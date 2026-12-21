import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, getErrorMessage } from '@/api/errors';
import { copilotApi, type CopilotStreamEvent } from '@/api/endpoints/copilot';
import type { CopilotIntent, CopilotMessage } from '@/api/types';
import { createLogger } from '@/lib/logger';
import { qk } from '@/api/queryKeys';
import { useCancelCopilotAction, useConfirmCopilotAction, useCopilotMessages } from './hooks';
import type { ChatMessage } from './chatTypes';

const ACTIVE_CONVERSATION_KEY = 'rupeecopilot.activeConversationId';
const log = createLogger('copilot');

export interface PendingActionUiState {
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'CLOSED';
  isSubmitting: boolean;
  submittingAction: 'confirm' | 'cancel' | null;
  errorMessage: string | null;
}

interface CopilotSessionContextValue {
  messages: ChatMessage[];
  conversationId: string | null;
  isStreaming: boolean;
  isLoadingHistory: boolean;
  historyError: string | null;
  resetVersion: number;
  actionStates: Record<string, PendingActionUiState>;
  activate: () => void;
  sendMessage: (prompt: string) => Promise<void>;
  stopStreaming: (markStopped: boolean) => void;
  startNewChat: () => void;
  selectConversation: (conversationId: string) => void;
  conversationDeleted: (conversationId: string) => void;
  resolvePendingAction: (actionId: string, action: 'confirm' | 'cancel') => Promise<void>;
}

const CopilotSessionContext = createContext<CopilotSessionContextValue | null>(null);

function getSavedConversationId(): string | null {
  try {
    const saved = window.localStorage.getItem(ACTIVE_CONVERSATION_KEY);
    return saved && saved.trim() ? saved : null;
  } catch (error: unknown) {
    log.warn('could not restore the active conversation', { error });
    return null;
  }
}

function saveConversationId(conversationId: string): void {
  try {
    window.localStorage.setItem(ACTIVE_CONVERSATION_KEY, conversationId);
  } catch (error: unknown) {
    log.warn('could not persist the active conversation', { error });
  }
}

function clearSavedConversationId(): void {
  try {
    window.localStorage.removeItem(ACTIVE_CONVERSATION_KEY);
  } catch (error: unknown) {
    log.warn('could not clear the saved conversation', { error });
  }
}

function mapHistoryMessage(message: CopilotMessage): ChatMessage {
  return {
    id: String(message.id),
    role: message.role,
    content: message.content,
    steps: message.steps,
  };
}

function isCopilotIntent(value: string): value is CopilotIntent {
  return value === 'GENERAL' || value === 'ANALYTICS' || value === 'ACTION';
}

export function CopilotSessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const localMessageSequence = useRef(0);
  const activeAssistantId = useRef<string | null>(null);
  const streamController = useRef<AbortController | null>(null);
  const actionRequests = useRef(new Set<string>());
  const [conversationId, setConversationId] = useState<string | null>(getSavedConversationId);
  const [historyEnabled, setHistoryEnabled] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const [actionStates, setActionStates] = useState<Record<string, PendingActionUiState>>({});
  const historyQuery = useCopilotMessages(conversationId, historyEnabled);
  const confirmAction = useConfirmCopilotAction();
  const cancelAction = useCancelCopilotAction();

  useEffect(() => {
    if (historyEnabled && historyQuery.data) {
      setMessages(historyQuery.data.map(mapHistoryMessage));
    }
  }, [historyEnabled, historyQuery.data]);

  useEffect(
    () => () => {
      streamController.current?.abort();
    },
    [],
  );

  const activate = useCallback(() => {
    setHistoryEnabled((enabled) => enabled || messages.length === 0);
  }, [messages.length]);

  const updateAssistantMessage = useCallback(
    (assistantId: string, update: (message: ChatMessage) => ChatMessage) => {
      setMessages((currentMessages) =>
        currentMessages.map((message) => (message.id === assistantId ? update(message) : message)),
      );
    },
    [],
  );

  const stopStreaming = useCallback(
    (markStopped: boolean) => {
      const controller = streamController.current;
      if (!controller) return;
      controller.abort();
      streamController.current = null;
      setIsStreaming(false);
      if (markStopped && activeAssistantId.current) {
        updateAssistantMessage(activeAssistantId.current, (message) => ({
          ...message,
          status: undefined,
          stopped: true,
        }));
      }
      activeAssistantId.current = null;
    },
    [updateAssistantMessage],
  );

  const handleStreamEvent = useCallback(
    (event: CopilotStreamEvent, assistantId: string, requestConversationId: string | null, signal: AbortSignal) => {
      if (signal.aborted) return;

      switch (event.event) {
        case 'meta':
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            intent: event.data.intent,
            intents: event.data.intents,
            steps: [
              ...(message.steps ?? []),
              {
                stepOrder: (message.steps?.length ?? 0) + 1,
                stepType: 'ROUTER',
                label: 'Request routed',
                detail: event.data.intents.join(' · '),
              },
            ],
          }));
          if (requestConversationId === null) {
            setConversationId(event.data.conversationId);
            setHistoryEnabled(false);
            saveConversationId(event.data.conversationId);
            void queryClient.invalidateQueries({ queryKey: qk.copilot.conversations });
          }
          break;
        case 'token':
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            content: `${message.content ?? ''}${event.data.text}`,
            status: undefined,
          }));
          break;
        case 'status':
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            status: event.data,
            steps: [
              ...(message.steps ?? []),
              {
                stepOrder: (message.steps?.length ?? 0) + 1,
                stepType: 'AGENT',
                label: event.data.label,
                detail: event.data.step,
              },
            ],
          }));
          break;
        case 'action':
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            content: event.data.answer
              ? message.content
                ? `${message.content}\n\n${event.data.answer}`
                : event.data.answer
              : message.content ?? '',
            intent: event.data.intent,
            pendingAction: event.data.pendingAction,
            status: undefined,
          }));
          break;
        case 'done':
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            intent: isCopilotIntent(event.data.intent) ? event.data.intent : message.intent,
            intents: event.data.intents,
            status: undefined,
          }));
          void queryClient.invalidateQueries({ queryKey: qk.copilot.conversations });
          break;
        case 'error':
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            streamError: event.data.message,
            status: undefined,
          }));
          break;
      }
    },
    [queryClient, updateAssistantMessage],
  );

  const sendMessage = useCallback(
    async (prompt: string) => {
      if (streamController.current) return;
      const requestId = `local-${Date.now()}-${++localMessageSequence.current}`;
      const assistantId = `${requestId}-assistant`;
      const controller = new AbortController();
      streamController.current = controller;
      activeAssistantId.current = assistantId;
      setIsStreaming(true);
      setHistoryEnabled(false);
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: `${requestId}-user`, role: 'USER', content: prompt },
        { id: assistantId, role: 'ASSISTANT', content: '' },
      ]);

      try {
        await copilotApi.streamAsk(
          { conversationId, question: prompt },
          {
            signal: controller.signal,
            onEvent: (event) => handleStreamEvent(event, assistantId, conversationId, controller.signal),
          },
        );
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          updateAssistantMessage(assistantId, (message) => ({
            ...message,
            streamError: getErrorMessage(error),
            status: undefined,
          }));
        }
      } finally {
        if (streamController.current === controller) {
          streamController.current = null;
          activeAssistantId.current = null;
          setIsStreaming(false);
          updateAssistantMessage(assistantId, (message) => ({ ...message, status: undefined }));
        }
      }
    },
    [conversationId, handleStreamEvent, updateAssistantMessage],
  );

  const startNewChat = useCallback(() => {
    stopStreaming(false);
    setMessages([]);
    setConversationId(null);
    setHistoryEnabled(false);
    clearSavedConversationId();
    setResetVersion((version) => version + 1);
  }, [stopStreaming]);

  const selectConversation = useCallback(
    (selectedId: string) => {
      stopStreaming(false);
      setMessages([]);
      setConversationId(selectedId);
      setHistoryEnabled(true);
      saveConversationId(selectedId);
    },
    [stopStreaming],
  );

  const conversationDeleted = useCallback(
    (deletedId: string) => {
      if (conversationId !== deletedId) return;
      startNewChat();
    },
    [conversationId, startNewChat],
  );

  const resolvePendingAction = useCallback(
    async (actionId: string, action: 'confirm' | 'cancel') => {
      const currentState = actionStates[actionId];
      if (actionRequests.current.has(actionId) || (currentState && currentState.status !== 'PENDING')) return;
      actionRequests.current.add(actionId);
      setActionStates((current) => ({
        ...current,
        [actionId]: {
          status: 'PENDING',
          isSubmitting: true,
          submittingAction: action,
          errorMessage: null,
        },
      }));
      try {
        if (action === 'confirm') await confirmAction.mutateAsync(actionId);
        else await cancelAction.mutateAsync(actionId);
        setActionStates((current) => ({
          ...current,
          [actionId]: {
            status: action === 'confirm' ? 'CONFIRMED' : 'CANCELLED',
            isSubmitting: false,
            submittingAction: null,
            errorMessage: null,
          },
        }));
      } catch (error: unknown) {
        const status = error instanceof ApiError ? error.status : undefined;
        setActionStates((current) => ({
          ...current,
          [actionId]: {
            status: status === 409 || status === 410 || status === 404 ? 'CLOSED' : 'PENDING',
            isSubmitting: false,
            submittingAction: null,
            errorMessage: getErrorMessage(error),
          },
        }));
      } finally {
        actionRequests.current.delete(actionId);
      }
    },
    [actionStates, cancelAction, confirmAction],
  );

  const value: CopilotSessionContextValue = {
    messages,
    conversationId,
    isStreaming,
    isLoadingHistory: historyEnabled && conversationId !== null && historyQuery.isPending,
    historyError: historyQuery.isError ? getErrorMessage(historyQuery.error) : null,
    resetVersion,
    actionStates,
    activate,
    sendMessage,
    stopStreaming,
    startNewChat,
    selectConversation,
    conversationDeleted,
    resolvePendingAction,
  };

  return <CopilotSessionContext.Provider value={value}>{children}</CopilotSessionContext.Provider>;
}

export function useCopilotSession(): CopilotSessionContextValue {
  const session = useContext(CopilotSessionContext);
  if (!session) throw new Error('useCopilotSession must be used inside CopilotSessionProvider.');
  return session;
}

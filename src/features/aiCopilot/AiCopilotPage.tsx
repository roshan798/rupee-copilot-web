import { useEffect, useRef, useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { ApiError, getErrorMessage } from '@/api/errors';
import type { CopilotAskResponse, CopilotMessage } from '@/api/types';
import { createLogger } from '@/lib/logger';
import { ChatPanel, type ChatMessage } from './ChatPanel';
import { useAskCopilot, useCopilotMessages } from './hooks';
import { TracePanel } from './TracePanel';

const ACTIVE_CONVERSATION_KEY = 'rupeecopilot.activeConversationId';
const log = createLogger('copilot');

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
  };
}

export function AiCopilotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const localMessageSequence = useRef(0);
  const [resetVersion, setResetVersion] = useState(0);
  const [conversationId, setConversationId] = useState<string | null>(getSavedConversationId);
  const [shouldLoadHistory, setShouldLoadHistory] = useState(true);
  const askCopilot = useAskCopilot();
  const historyQuery = useCopilotMessages(shouldLoadHistory ? conversationId : null);

  useEffect(() => {
    if (historyQuery.data) {
      setMessages(historyQuery.data.map(mapHistoryMessage));
    }
  }, [historyQuery.data]);

  const handleSubmit = async (prompt: string) => {
    const requestId = `local-${Date.now()}-${++localMessageSequence.current}`;
    const assistantId = `${requestId}-assistant`;
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: `${requestId}-user`, role: 'USER', content: prompt },
      { id: assistantId, role: 'ASSISTANT' },
    ]);

    try {
      const response: CopilotAskResponse = await askCopilot.mutateAsync({ conversationId, question: prompt });
      setConversationId(response.conversationId);
      setShouldLoadHistory(false);
      saveConversationId(response.conversationId);
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: response.answer,
                intent: response.intent,
                pendingAction: response.pendingAction,
                kind: 'answer',
              }
            : message,
        ),
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof ApiError && error.status === 401
          ? 'Your session has expired. Please sign in again.'
          : getErrorMessage(error);
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === assistantId
            ? { ...message, content: errorMessage, kind: 'error' }
            : message,
        ),
      );
    }
  };

  const handleReset = () => {
    setMessages([]);
    setConversationId(null);
    setShouldLoadHistory(false);
    clearSavedConversationId();
    askCopilot.reset();
    setResetVersion((version) => version + 1);
  };

  return (
    <>
      <PageHeader
        title="AI Copilot"
        description="Chat with your finance copilot. Review and confirm proposed transactions before they are saved."
        actions={
          <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={askCopilot.isPending}>
            <MessageSquarePlus className="h-4 w-4" aria-hidden />
            New Chat
          </Button>
        }
      />

      <div className="grid gap-4 xl:h-[min(78vh,900px)] xl:min-h-[650px] xl:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)]">
        <ChatPanel
          messages={messages}
          isRunning={askCopilot.isPending}
          isLoadingHistory={historyQuery.isPending && shouldLoadHistory && conversationId !== null}
          historyError={historyQuery.isError ? getErrorMessage(historyQuery.error) : null}
          resetVersion={resetVersion}
          onSubmit={handleSubmit}
        />
        <TracePanel
          conversationId={conversationId}
          messageCount={messages.length}
          isLoading={historyQuery.isPending && shouldLoadHistory}
          isRunning={askCopilot.isPending}
        />
      </div>
    </>
  );
}

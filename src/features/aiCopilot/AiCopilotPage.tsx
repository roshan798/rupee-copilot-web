import { useEffect, useRef, useState } from 'react';
import { History, MessageSquarePlus } from 'lucide-react';
import { Drawer } from '@/components/shared/Drawer';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { ApiError, getErrorMessage } from '@/api/errors';
import type { CopilotAskResponse, CopilotMessage } from '@/api/types';
import { createLogger } from '@/lib/logger';
import { ChatPanel, type ChatMessage } from './ChatPanel';
import { ConversationSidebar } from './ConversationSidebar';
import { useAskCopilot, useCopilotConversations, useCopilotMessages } from './hooks';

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
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const askCopilot = useAskCopilot();
  const conversationsQuery = useCopilotConversations();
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

  const handleSelectConversation = (selectedId: string) => {
    setMessages([]);
    setConversationId(selectedId);
    setShouldLoadHistory(true);
    saveConversationId(selectedId);
    askCopilot.reset();
    setMobileHistoryOpen(false);
  };

  const handleDeletedConversation = (deletedId: string) => {
    if (conversationId !== deletedId) return;
    setMessages([]);
    setConversationId(null);
    setShouldLoadHistory(false);
    clearSavedConversationId();
    askCopilot.reset();
  };

  const sidebar = (
    <ConversationSidebar
      conversations={conversationsQuery.data ?? []}
      activeConversationId={conversationId}
      isLoading={conversationsQuery.isPending}
      error={conversationsQuery.isError ? getErrorMessage(conversationsQuery.error) : null}
      isDisabled={askCopilot.isPending}
      onSelect={handleSelectConversation}
      onNewChat={handleReset}
      onDeleted={handleDeletedConversation}
    />
  );

  return (
    <>
      <PageHeader
        title="AI Copilot"
        description="Chat with your finance copilot. Review and confirm proposed transactions before they are saved."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="xl:hidden"
              onClick={() => setMobileHistoryOpen(true)}
              aria-label="Open conversation history"
            >
              <History className="h-4 w-4" aria-hidden />
              History
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={askCopilot.isPending}>
              <MessageSquarePlus className="h-4 w-4" aria-hidden />
              New Chat
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:h-[min(78vh,900px)] xl:min-h-[650px] xl:grid-cols-[minmax(15rem,0.34fr)_minmax(0,1fr)]">
        <div className="hidden xl:block">{sidebar}</div>
        <ChatPanel
          messages={messages}
          isRunning={askCopilot.isPending}
          isLoadingHistory={historyQuery.isPending && shouldLoadHistory && conversationId !== null}
          historyError={historyQuery.isError ? getErrorMessage(historyQuery.error) : null}
          resetVersion={resetVersion}
          onSubmit={handleSubmit}
        />
      </div>
      <Drawer
        open={mobileHistoryOpen}
        onOpenChange={setMobileHistoryOpen}
        side="left"
        title="Conversation history"
        description="Open a previous chat, delete one, or start a new conversation."
      >
        {sidebar}
      </Drawer>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { History, MessageSquarePlus } from 'lucide-react';
import { Drawer } from '@/components/shared/Drawer';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { getErrorMessage } from '@/api/errors';
import { copilotApi, type CopilotStreamEvent } from '@/api/endpoints/copilot';
import type { CopilotIntent, CopilotMessage } from '@/api/types';
import { createLogger } from '@/lib/logger';
import { ChatPanel, type ChatMessage } from './ChatPanel';
import { ConversationSidebar } from './ConversationSidebar';
import { useCopilotConversations, useCopilotMessages } from './hooks';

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
    steps: message.steps,
  };
}

function isCopilotIntent(value: string): value is CopilotIntent {
  return value === 'GENERAL' || value === 'ANALYTICS' || value === 'ACTION';
}

export function AiCopilotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const localMessageSequence = useRef(0);
  const activeAssistantId = useRef<string | null>(null);
  const streamController = useRef<AbortController | null>(null);
  const [resetVersion, setResetVersion] = useState(0);
  const [conversationId, setConversationId] = useState<string | null>(getSavedConversationId);
  const [shouldLoadHistory, setShouldLoadHistory] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const conversationsQuery = useCopilotConversations();
  const historyQuery = useCopilotMessages(shouldLoadHistory ? conversationId : null);

  useEffect(() => {
    if (historyQuery.data) {
      setMessages(historyQuery.data.map(mapHistoryMessage));
    }
  }, [historyQuery.data]);

  useEffect(
    () => () => {
      streamController.current?.abort();
    },
    [],
  );

  const updateAssistantMessage = (assistantId: string, update: (message: ChatMessage) => ChatMessage) => {
    setMessages((currentMessages) =>
      currentMessages.map((message) => (message.id === assistantId ? update(message) : message)),
    );
  };

  const stopStreaming = (markStopped: boolean) => {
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
  };

  const handleStreamEvent = (
    event: CopilotStreamEvent,
    assistantId: string,
    requestConversationId: string | null,
    signal: AbortSignal,
  ) => {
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
          setShouldLoadHistory(false);
          saveConversationId(event.data.conversationId);
          void conversationsQuery.refetch();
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
        void conversationsQuery.refetch();
        break;
      case 'error':
        updateAssistantMessage(assistantId, (message) => ({
          ...message,
          streamError: event.data.message,
          status: undefined,
        }));
        break;
    }
  };

  const handleSubmit = async (prompt: string) => {
    if (streamController.current) return;
    const requestId = `local-${Date.now()}-${++localMessageSequence.current}`;
    const assistantId = `${requestId}-assistant`;
    const controller = new AbortController();
    streamController.current = controller;
    activeAssistantId.current = assistantId;
    setIsStreaming(true);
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
  };

  const handleReset = () => {
    stopStreaming(false);
    setMessages([]);
    setConversationId(null);
    setShouldLoadHistory(false);
    clearSavedConversationId();
    setResetVersion((version) => version + 1);
  };

  const handleSelectConversation = (selectedId: string) => {
    stopStreaming(false);
    setMessages([]);
    setConversationId(selectedId);
    setShouldLoadHistory(true);
    saveConversationId(selectedId);
    setMobileHistoryOpen(false);
  };

  const handleDeletedConversation = (deletedId: string) => {
    if (conversationId !== deletedId) return;
    stopStreaming(false);
    setMessages([]);
    setConversationId(null);
    setShouldLoadHistory(false);
    clearSavedConversationId();
  };

  const sidebar = (
    <ConversationSidebar
      conversations={conversationsQuery.data ?? []}
      activeConversationId={conversationId}
      isLoading={conversationsQuery.isPending}
      error={conversationsQuery.isError ? getErrorMessage(conversationsQuery.error) : null}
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
            <Button type="button" variant="outline" size="sm" onClick={handleReset}>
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
          isRunning={isStreaming}
          isLoadingHistory={historyQuery.isPending && shouldLoadHistory && conversationId !== null}
          historyError={historyQuery.isError ? getErrorMessage(historyQuery.error) : null}
          resetVersion={resetVersion}
          onSubmit={handleSubmit}
          onStop={() => stopStreaming(true)}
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

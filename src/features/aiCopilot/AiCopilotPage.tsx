import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { getErrorMessage } from '@/api/errors';
import { useCopilotSession } from './CopilotSessionContext';
import { ChatPanel } from './ChatPanel';
import { ConversationSidebar } from './ConversationSidebar';
import { useCopilotConversations } from './hooks';

export function AiCopilotPage() {
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const conversationsQuery = useCopilotConversations();
  const copilot = useCopilotSession();
  const { activate } = copilot;

  useEffect(() => {
    activate();
  }, [activate]);

  const sidebar = (
    <ConversationSidebar
      conversations={conversationsQuery.data ?? []}
      activeConversationId={copilot.conversationId}
      isLoading={conversationsQuery.isPending}
      error={conversationsQuery.isError ? getErrorMessage(conversationsQuery.error) : null}
      onSelect={(conversationId) => {
        copilot.selectConversation(conversationId);
        setMobileHistoryOpen(false);
      }}
      onNewChat={copilot.startNewChat}
      onDeleted={copilot.conversationDeleted}
    />
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={`grid min-h-0 flex-1 gap-4 ${
          historyExpanded ? 'xl:grid-cols-[minmax(15rem,0.34fr)_minmax(0,1fr)]' : 'xl:grid-cols-1'
        }`}
      >
        {historyExpanded && (
          <div id="copilot-conversation-history" className="hidden xl:block">
            {sidebar}
          </div>
        )}
        <ChatPanel
          messages={copilot.messages}
          isRunning={copilot.isStreaming}
          isLoadingHistory={copilot.isLoadingHistory}
          historyError={copilot.historyError}
          resetVersion={copilot.resetVersion}
          historyExpanded={historyExpanded}
          onOpenMobileHistory={() => setMobileHistoryOpen(true)}
          onToggleHistory={() => setHistoryExpanded((expanded) => !expanded)}
          onNewChat={copilot.startNewChat}
          onSubmit={copilot.sendMessage}
          onStop={() => copilot.stopStreaming(true)}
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
    </div>
  );
}

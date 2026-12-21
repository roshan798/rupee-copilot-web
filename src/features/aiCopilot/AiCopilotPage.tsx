import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { getErrorMessage } from '@/api/errors';
import { useCopilotSession } from './CopilotSessionContext';
import { ChatPanel } from './ChatPanel';
import { AiUsagePanel } from './AiUsageDialog';
import { ConversationSidebar } from './ConversationSidebar';
import { useCopilotConversations } from './hooks';

export function AiCopilotPage() {
  const [sidePanel, setSidePanel] = useState<'history' | 'usage' | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const conversationsQuery = useCopilotConversations();
  const copilot = useCopilotSession();
  const { activate } = copilot;
  const historyExpanded = sidePanel === 'history';
  const usageExpanded = sidePanel === 'usage';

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
          historyExpanded
            ? 'xl:grid-cols-[minmax(15rem,0.34fr)_minmax(0,1fr)]'
            : usageExpanded
              ? 'xl:grid-cols-[minmax(0,1fr)_minmax(15rem,0.34fr)]'
              : 'xl:grid-cols-1'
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
          usageExpanded={usageExpanded}
          onOpenMobileHistory={() => setMobileHistoryOpen(true)}
          onToggleHistory={() =>
            setSidePanel((current) => (current === 'history' ? null : 'history'))
          }
          onToggleUsage={() => setSidePanel((current) => (current === 'usage' ? null : 'usage'))}
          onNewChat={copilot.startNewChat}
          onSubmit={copilot.sendMessage}
          onStop={() => copilot.stopStreaming(true)}
        />
        <div
          id="copilot-ai-usage-panel"
          className={usageExpanded ? 'hidden xl:block' : 'hidden'}
        >
          <AiUsagePanel enabled={usageExpanded} />
        </div>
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

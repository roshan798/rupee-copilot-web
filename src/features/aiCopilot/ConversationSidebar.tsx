import { useMemo, useState } from 'react';
import { MessageSquarePlus, MessagesSquare, Trash2 } from 'lucide-react';
import type { CopilotConversation } from '@/api/types';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useDeleteCopilotConversation } from './hooks';

interface ConversationSidebarProps {
  conversations: CopilotConversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  error: string | null;
  isDisabled: boolean;
  onSelect: (conversationId: string) => void;
  onNewChat: () => void;
  onDeleted: (conversationId: string) => void;
}

export function ConversationSidebar({
  conversations,
  activeConversationId,
  isLoading,
  error,
  isDisabled,
  onSelect,
  onNewChat,
  onDeleted,
}: ConversationSidebarProps) {
  const [conversationToDelete, setConversationToDelete] = useState<CopilotConversation | null>(null);
  const deleteConversation = useDeleteCopilotConversation();
  const sortedConversations = useMemo(
    () => [...conversations].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)),
    [conversations],
  );

  const handleDelete = async () => {
    if (!conversationToDelete) return;
    await deleteConversation.mutateAsync(conversationToDelete.id);
    onDeleted(conversationToDelete.id);
    setConversationToDelete(null);
  };

  return (
    <>
      <aside className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm xl:min-h-0">
        <div className="flex items-center justify-between gap-2 border-b border-border/70 p-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <MessagesSquare className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <h2 className="truncate text-sm font-bold">Conversations</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={onNewChat}
            disabled={isDisabled}
            aria-label="Start a new chat"
            title="New chat"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2" aria-live="polite">
          {error && (
            <p role="alert" className="m-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive">
              {error}
            </p>
          )}
          {isLoading ? (
            <div className="space-y-2 p-2" aria-label="Loading conversations">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : sortedConversations.length > 0 ? (
            sortedConversations.map((conversation) => (
              <div key={conversation.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  disabled={isDisabled}
                  aria-current={activeConversationId === conversation.id ? 'page' : undefined}
                  className={cn(
                    'min-w-0 flex-1 rounded-xl px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    activeConversationId === conversation.id
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground/80 hover:bg-secondary/70',
                  )}
                >
                  <span className="block truncate font-medium">{conversation.title}</span>
                  <span className="mt-1 block truncate text-[10px] text-muted-foreground">
                    {new Date(conversation.updatedAt).toLocaleString()}
                  </span>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground opacity-100 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                  onClick={() => setConversationToDelete(conversation)}
                  disabled={isDisabled}
                  aria-label={`Delete conversation ${conversation.title}`}
                  title="Delete conversation"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </Button>
              </div>
            ))
          ) : !error ? (
            <div className="px-3 py-8 text-center">
              <MessagesSquare className="mx-auto h-5 w-5 text-muted-foreground/60" aria-hidden />
              <p className="mt-2 text-xs font-medium text-muted-foreground">No past conversations</p>
              <p className="mt-1 text-[10px] text-muted-foreground/80">Your chats will appear here.</p>
            </div>
          ) : null}
        </div>
      </aside>

      <ConfirmDialog
        open={conversationToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConversationToDelete(null);
        }}
        title="Delete conversation?"
        description={`“${conversationToDelete?.title ?? 'This conversation'}” and its saved messages will be permanently deleted.`}
        confirmLabel="Delete conversation"
        destructive
        onConfirm={handleDelete}
      />
    </>
  );
}

import { Activity, LoaderCircle, MessageSquareText, Sparkles } from 'lucide-react';

interface TracePanelProps {
  conversationId: string | null;
  messageCount: number;
  isLoading: boolean;
  isRunning: boolean;
}

export function TracePanel({ conversationId, messageCount, isLoading, isRunning }: TracePanelProps) {
  const statusText = isLoading
    ? 'Restoring conversation…'
    : isRunning
      ? 'Waiting for Copilot…'
      : conversationId
        ? 'Conversation saved'
        : 'New conversation';

  return (
    <section className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm xl:h-full xl:min-h-0">
      <header className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-muted-foreground ring-1 ring-border/70">
            <Activity className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold">Conversation memory</h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{statusText}</p>
          </div>
        </div>
        {(isLoading || isRunning) && (
          <LoaderCircle className="h-4 w-4 animate-spin text-primary" aria-label="Conversation request in progress" />
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        <div className="rounded-xl border border-border/70 bg-background/50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden />
            Backend-managed conversation
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            The conversation ID is assigned by the backend on your first message. Your active conversation can be restored when you return.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-xl border border-border/70 bg-card/70 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Conversation ID</p>
            <p className="mt-2 break-all font-mono text-xs text-foreground">
              {conversationId ?? 'Assigned after your first message'}
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-card/70 p-4">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-muted-foreground" aria-hidden />
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Messages in this chat</p>
            </div>
            <p className="mt-2 tabular text-2xl font-bold">{messageCount}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

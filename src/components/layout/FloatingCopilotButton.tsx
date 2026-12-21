import { useEffect, useState } from 'react';
import { Expand, MessageSquarePlus, Sparkles, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCopilotSession } from '@/features/aiCopilot/CopilotSessionContext';
import { AiUsageDialog } from '@/features/aiCopilot/AiUsageDialog';
import { ChatPanel } from '@/features/aiCopilot/ChatPanel';

const FLOATING_WINDOW_ID = 'copilot-floating-window';

export function FloatingCopilotButton() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const copilot = useCopilotSession();
  const { activate } = copilot;
  const [open, setOpen] = useState(false);
  const isFullPage = pathname === '/ai-copilot' || pathname.startsWith('/ai-copilot/');

  useEffect(() => {
    if (isFullPage) setOpen(false);
  }, [isFullPage]);

  useEffect(() => {
    if (open) activate();
  }, [open, activate]);

  if (isFullPage) return null;

  const openFullPage = () => {
    setOpen(false);
    navigate('/ai-copilot');
  };

  return (
    <>
      <Button
        type="button"
        size="lg"
        className={`fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] right-4 z-40 h-12 rounded-full px-5 shadow-lg shadow-primary/25 transition-opacity sm:right-6 ${
          open ? 'pointer-events-none opacity-0' : ''
        }`}
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={FLOATING_WINDOW_ID}
        aria-label="Open AI Copilot chat"
        aria-hidden={open}
        tabIndex={open ? -1 : 0}
        title="Ask your finance copilot"
      >
        <Sparkles className="h-4 w-4" aria-hidden />
        Ask Copilot
      </Button>
      <Dialog open={open} onOpenChange={setOpen} modal={false}>
        <DialogContent
          id={FLOATING_WINDOW_ID}
          showOverlay={false}
          hideClose
          className="fixed bottom-0 left-0 right-0 top-auto grid h-[100dvh] max-h-none w-full max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 p-0 shadow-2xl sm:bottom-5 sm:left-auto sm:right-5 sm:top-auto sm:h-[min(44rem,calc(100dvh-2.5rem))] sm:max-h-[calc(100dvh-2.5rem)] sm:w-[min(27rem,calc(100vw-2.5rem))] sm:rounded-2xl sm:border"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>AI Copilot chat</DialogTitle>
            <DialogDescription>
              Ask about your finances. Your conversation is shared with the full Copilot page.
            </DialogDescription>
          </DialogHeader>
          <div className="flex h-full min-h-0 flex-col">
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-card px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Finance Copilot</p>
                  <p className="truncate text-xs text-muted-foreground">Chat stays with you as you navigate</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <AiUsageDialog compact />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11"
                  onClick={copilot.startNewChat}
                  aria-label="Start a new chat"
                  title="New chat"
                >
                  <MessageSquarePlus className="h-4 w-4" aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11"
                  onClick={openFullPage}
                  aria-label="Open full Copilot page"
                  title="Open full page"
                >
                  <Expand className="h-4 w-4" aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11"
                  onClick={() => setOpen(false)}
                  aria-label="Close Copilot chat"
                  title="Close chat"
                >
                  <X className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </header>
            <div className="min-h-0 flex-1">
              <ChatPanel
                messages={copilot.messages}
                isRunning={copilot.isStreaming}
                isLoadingHistory={copilot.isLoadingHistory}
                historyError={copilot.historyError}
                resetVersion={copilot.resetVersion}
                onSubmit={copilot.sendMessage}
                onStop={() => copilot.stopStreaming(true)}
                hideHeader
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

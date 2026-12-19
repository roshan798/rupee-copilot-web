import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Bot, RotateCcw, Send, Sparkles, UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SUGGESTED_PROMPTS, type CopilotSource, type PipelineLayer } from '@/data/mockCopilotData';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content?: string;
  sources?: CopilotSource[];
}

interface ChatPanelProps {
  messages: ChatMessage[];
  isRunning: boolean;
  resetVersion: number;
  onSubmit: (prompt: string) => void;
  onSourceSelect: (layer: PipelineLayer) => void;
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    return part.startsWith('**') && part.endsWith('**') ? (
      <strong key={key} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={key}>{part}</span>
    );
  });
}

function renderMessage(content: string): ReactNode {
  return content.split('\n').map((line, index) => {
    if (!line.trim()) return <div key={`space-${index}`} className="h-2" />;
    if (line.startsWith('- ')) {
      return (
        <div key={`list-${index}`} className="flex gap-2 pl-1">
          <span className="mt-0.5 text-primary" aria-hidden>•</span>
          <span>{renderInlineMarkdown(line.slice(2), `list-${index}`)}</span>
        </div>
      );
    }
    return <p key={`paragraph-${index}`}>{renderInlineMarkdown(line, `paragraph-${index}`)}</p>;
  });
}

export function ChatPanel({ messages, isRunning, resetVersion, onSubmit, onSourceSelect }: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft('');
  }, [resetVersion]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isRunning]);

  const submitPrompt = (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || isRunning) return;
    onSubmit(trimmed);
    setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitPrompt(draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <section className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm xl:h-full xl:min-h-0">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-cyan-500/10 text-primary ring-1 ring-primary/15">
            <Sparkles className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold">Your finance copilot</h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">Ask a question about your money</p>
          </div>
        </div>
        <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/[0.06] text-[10px] font-semibold text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Demo Mode — Mock Data
        </Badge>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-xl flex-col justify-center py-4">
            <div className="mb-6 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                <Sparkles className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="text-xl font-bold">A clearer view of your money</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Explore a few sample questions. Every answer and trace on this page is simulated.
              </p>
            </div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Try a suggested prompt
            </p>
            <div className="grid gap-2">
              {SUGGESTED_PROMPTS.map((prompt, index) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isRunning}
                  onClick={() => submitPrompt(prompt)}
                  className="group flex items-start gap-3 rounded-xl border border-border/80 bg-background/60 p-3.5 text-left text-sm leading-relaxed transition-colors hover:border-primary/30 hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-secondary text-[11px] font-semibold text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                    0{index + 1}
                  </span>
                  <span className="text-foreground/85">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((message) =>
              message.role === 'user' ? (
                <div key={message.id} className="flex justify-end gap-3">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-md border border-primary/15 bg-primary/[0.09] px-4 py-3 text-sm leading-relaxed text-foreground sm:max-w-[80%]">
                    {message.content}
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                    <UserRound className="h-4 w-4" aria-hidden />
                  </span>
                </div>
              ) : (
                <div key={message.id} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Bot className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 max-w-[92%] space-y-3 sm:max-w-[88%]">
                    <div className="space-y-2 rounded-2xl rounded-tl-md border border-border/70 bg-background/70 px-4 py-3.5 text-sm leading-relaxed text-foreground/85">
                      {message.content ? (
                        renderMessage(message.content)
                      ) : (
                        <div className="space-y-3" aria-label="Preparing a grounded answer" aria-live="polite">
                          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                            Grounding an answer in the mock data…
                          </div>
                          <Skeleton className="h-3 w-11/12" />
                          <Skeleton className="h-3 w-4/5" />
                          <Skeleton className="h-3 w-2/3" />
                        </div>
                      )}
                    </div>
                    {message.sources && message.sources.length > 0 && (
                      <div className="flex flex-wrap gap-2" aria-label="Answer sources">
                        {message.sources.map((source) => (
                          <button
                            key={`${source.label}-${source.targetStepId}`}
                            type="button"
                            onClick={() => onSourceSelect(source.targetStepId)}
                            className="rounded-full border border-border/80 bg-secondary/60 px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {source.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            <div ref={messageEndRef} />
          </div>
        )}
        {messages.length === 0 && <div ref={messageEndRef} />}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border/70 bg-background/40 p-3.5 sm:p-4">
        <label htmlFor="copilot-prompt" className="sr-only">
          Ask your finance copilot
        </label>
        <div className="flex items-end gap-2 rounded-2xl border border-input bg-card p-2 shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10">
          <textarea
            id="copilot-prompt"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your spending, budgets…"
            rows={1}
            maxLength={500}
            disabled={isRunning}
            className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/80 disabled:opacity-60"
          />
          <Button
            type="submit"
            size="icon"
            className="h-10 w-10 shrink-0 rounded-xl"
            disabled={!draft.trim() || isRunning}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" aria-hidden />
          </Button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[10px] text-muted-foreground">
          <span>Mock answers only · No live financial data</span>
          <span className="flex items-center gap-1">
            <RotateCcw className="h-3 w-3" aria-hidden />
            Enter to send · Shift + Enter for a new line
          </span>
        </div>
      </form>
    </section>
  );
}

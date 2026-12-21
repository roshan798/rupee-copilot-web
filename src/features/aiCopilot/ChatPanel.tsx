import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Circle,
  LoaderCircle,
  RotateCcw,
  Route,
  Search,
  Send,
  Sparkles,
  Square,
  UserRound,
  Wrench,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type {
  CopilotIntent,
  CopilotMessageRole,
  CopilotStreamStatus,
  ExecutionStep,
  ExecutionStepType,
  PendingActionDto,
} from '@/api/types';
import { PendingActionCard } from './PendingActionCard';

export interface ChatMessage {
  id: string;
  role: CopilotMessageRole;
  content?: string;
  intent?: CopilotIntent;
  intents?: string[];
  steps?: ExecutionStep[];
  pendingAction?: PendingActionDto | null;
  status?: CopilotStreamStatus;
  streamError?: string;
  stopped?: boolean;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  isRunning: boolean;
  isLoadingHistory: boolean;
  historyError: string | null;
  resetVersion: number;
  onSubmit: (prompt: string) => void;
  onStop: () => void;
}

const STARTER_QUESTIONS = [
  'Summarize my spending this month.',
  'How much have I spent by category this month?',
  'What is my overall budget status?',
  'I want to log an expense.',
] as const;

const STEP_ICONS: Record<ExecutionStepType, typeof Circle> = {
  ROUTER: Route,
  AGENT: Bot,
  TOOL: Wrench,
  RAG: Search,
};

function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="[&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-primary/30 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_h1]:mb-2 [&_h1]:mt-3 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:mt-2 [&_h3]:font-semibold [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_strong]:text-foreground [&_table]:my-3 [&_table]:w-full [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:px-2 [&_th]:py-1 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

export function ChatPanel({
  messages,
  isRunning,
  isLoadingHistory,
  historyError,
  resetVersion,
  onSubmit,
  onStop,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(() => new Set());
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
          Live Copilot
        </Badge>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
        {historyError && (
          <p role="alert" className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-xs leading-relaxed text-destructive">
            {historyError}
          </p>
        )}
        {isLoadingHistory ? (
          <div className="space-y-4 py-4" aria-label="Loading conversation history">
            <Skeleton className="ml-auto h-16 w-3/4 rounded-2xl" />
            <Skeleton className="h-24 w-4/5 rounded-2xl" />
            <Skeleton className="ml-auto h-14 w-2/3 rounded-2xl" />
          </div>
        ) : messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-xl flex-col justify-center py-4">
            <div className="mb-6 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                <Sparkles className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="text-xl font-bold">A clearer view of your money</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Ask your finance copilot a question to get started.
              </p>
            </div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Try asking
            </p>
            <div className="grid gap-2">
              {STARTER_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setDraft(question)}
                  className="rounded-xl border border-border/80 bg-background/60 px-3.5 py-3 text-left text-sm text-foreground/85 transition-colors hover:border-primary/30 hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((message) =>
              message.role === 'USER' ? (
                <div key={message.id} className="flex justify-end gap-3">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-md border border-primary/15 bg-primary/[0.09] px-4 py-3 text-sm leading-relaxed text-foreground sm:max-w-[80%]">
                    <MarkdownContent content={message.content ?? ''} />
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
                    {message.status && (
                      <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground" role="status" aria-live="polite">
                        <LoaderCircle className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden />
                        <span className="animate-pulse">{message.status.label}</span>
                      </div>
                    )}
                    {!!message.steps?.length && (
                      <div className="space-y-2">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          aria-expanded={expandedSteps.has(message.id)}
                          onClick={() =>
                            setExpandedSteps((current) => {
                              const next = new Set(current);
                              if (next.has(message.id)) next.delete(message.id);
                              else next.add(message.id);
                              return next;
                            })
                          }
                        >
                          {expandedSteps.has(message.id) ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                              Hide steps
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                              Show steps ({message.steps.length})
                            </>
                          )}
                        </button>
                        {expandedSteps.has(message.id) && (
                          <div className="ml-1 border-l border-border/80 py-1 pl-3.5">
                            {[...message.steps]
                              .sort((first, second) => first.stepOrder - second.stepOrder)
                              .map((step) => {
                                const StepIcon = STEP_ICONS[step.stepType];
                                return (
                                  <div key={`${message.id}-step-${step.stepOrder}`} className="relative pb-3 last:pb-0">
                                    <span className="absolute -left-[1.18rem] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-card text-muted-foreground">
                                      <StepIcon className="h-3 w-3" aria-hidden />
                                    </span>
                                    <p className="text-xs font-medium text-foreground/85">{step.label}</p>
                                    {step.detail && (
                                      <p className="mt-0.5 whitespace-pre-wrap text-[11px] leading-relaxed text-muted-foreground">
                                        {step.detail}
                                      </p>
                                    )}
                                    <span className="mt-1 inline-block rounded bg-muted/70 px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                                      {step.stepType}
                                    </span>
                                  </div>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap space-y-2 rounded-2xl rounded-tl-md border border-border/70 bg-background/70 px-4 py-3.5 text-sm leading-relaxed text-foreground/85">
                      {message.intents && message.intents.length > 1 ? (
                        <div className="mb-1 flex flex-wrap gap-1.5">
                          {message.intents.map((intent, index) => (
                            <Badge key={`${intent}-${index}`} variant="outline" className="text-[9px] uppercase tracking-wide">
                              {intent}
                            </Badge>
                          ))}
                        </div>
                      ) : message.intent ? (
                        <Badge variant="outline" className="mb-1 text-[9px] uppercase tracking-wide">
                          {message.intent}
                        </Badge>
                      ) : null}
                      {message.content ? (
                        <MarkdownContent content={message.content} />
                      ) : (
                        isRunning ? (
                          <div className="space-y-3" aria-label="Waiting for Copilot response" aria-live="polite">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden />
                              Preparing a response…
                            </div>
                            <Skeleton className="h-3 w-11/12" />
                            <Skeleton className="h-3 w-4/5" />
                          </div>
                        ) : null
                      )}
                      {message.streamError && (
                        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                          {message.streamError}
                        </p>
                      )}
                      {message.stopped && (
                        <p className="text-[10px] text-muted-foreground">Response stopped.</p>
                      )}
                    </div>
                    {message.pendingAction && <PendingActionCard action={message.pendingAction} />}
                  </div>
                </div>
              ),
            )}
            <div ref={messageEndRef} />
          </div>
        )}
        {(messages.length === 0 || isLoadingHistory) && <div ref={messageEndRef} />}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border/70 bg-background/40 p-3.5 sm:p-4">
        <div className="flex items-end gap-2 rounded-2xl border border-input bg-card p-2 shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10">
          <label htmlFor="copilot-prompt" className="sr-only">
            Ask your finance copilot
          </label>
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
          {isRunning ? (
            <Button type="button" size="sm" variant="outline" className="h-10 shrink-0 rounded-xl" onClick={onStop}>
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden />
              Stop
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-xl"
              disabled={!draft.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" aria-hidden />
            </Button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[10px] text-muted-foreground">
          <span>Live account data · Sent securely</span>
          <span className="flex items-center gap-1">
            <RotateCcw className="h-3 w-3" aria-hidden />
            Enter to send · Shift + Enter for a new line
          </span>
        </div>
      </form>
    </section>
  );
}

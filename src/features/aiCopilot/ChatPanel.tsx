import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  BarChart3,
  Bot,
  ChevronDown,
  ChevronUp,
  Circle,
  History,
  LoaderCircle,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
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
import { AiUsageDialog } from './AiUsageDialog';
import type {
  ExecutionStepType,
} from '@/api/types';
import type { ChatMessage } from './chatTypes';
import { PendingActionCard } from './PendingActionCard';

export type { ChatMessage } from './chatTypes';

interface ChatPanelProps {
  messages: ChatMessage[];
  isRunning: boolean;
  isLoadingHistory: boolean;
  historyError: string | null;
  resetVersion: number;
  historyExpanded?: boolean;
  usageExpanded?: boolean;
  onOpenMobileHistory?: () => void;
  onToggleHistory?: () => void;
  onToggleUsage?: () => void;
  onNewChat?: () => void;
  onSubmit: (prompt: string) => void;
  onStop: () => void;
  hideHeader?: boolean;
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
  historyExpanded,
  usageExpanded,
  onOpenMobileHistory,
  onToggleHistory,
  onToggleUsage,
  onNewChat,
  onSubmit,
  onStop,
  hideHeader = false,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const wasRunningRef = useRef(false);

  useEffect(() => {
    setDraft('');
  }, [resetVersion]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 144)}px`;
  }, [draft]);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    messageEndRef.current?.scrollIntoView({
      behavior: isRunning || reduceMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages, isRunning]);

  useEffect(() => {
    if (isRunning && !wasRunningRef.current) {
      setAnnouncement('Copilot is responding.');
    } else if (!isRunning && wasRunningRef.current) {
      setAnnouncement('Copilot response complete.');
    }
    wasRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    const status = [...messages].reverse().find((message) => message.role === 'ASSISTANT')?.status?.label;
    if (status) setAnnouncement(status);
  }, [isRunning, messages]);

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
    <section
      className={`flex h-full min-h-0 flex-col overflow-hidden bg-card/85 ${
        hideHeader ? 'rounded-none border-0 shadow-none' : 'rounded-2xl border border-border/80 shadow-sm'
      }`}
    >
      {!hideHeader && (
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-gradient-to-r from-primary/[0.035] via-transparent to-cyan-500/[0.025] px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-cyan-500/10 text-primary ring-1 ring-primary/15">
            <Sparkles className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold">Your finance copilot</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">Ask about spending, budgets, or transactions</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Badge variant="outline" className="hidden gap-1.5 border-primary/20 bg-primary/[0.06] px-2.5 py-1 text-xs font-medium text-primary md:inline-flex">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
            Private account context
          </Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden min-h-11 xl:inline-flex"
            onClick={onToggleUsage}
            aria-expanded={usageExpanded}
            aria-controls={usageExpanded ? 'copilot-ai-usage-panel' : undefined}
            aria-label={`${usageExpanded ? 'Hide' : 'Show'} AI usage`}
            disabled={!onToggleUsage}
          >
            <BarChart3 className="h-4 w-4" aria-hidden />
            <span>AI usage</span>
          </Button>
          <div className="xl:hidden">
            <AiUsageDialog compact />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11 xl:hidden"
            onClick={onOpenMobileHistory}
            aria-label="Open conversation history"
            title="Conversation history"
            disabled={!onOpenMobileHistory}
          >
            <History className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden min-h-11 xl:inline-flex"
            onClick={onToggleHistory}
            aria-expanded={historyExpanded}
            aria-controls={historyExpanded ? 'copilot-conversation-history' : undefined}
            aria-label={`${historyExpanded ? 'Hide' : 'Show'} conversation history`}
            disabled={!onToggleHistory}
          >
            {historyExpanded ? <PanelLeftClose className="h-4 w-4" aria-hidden /> : <PanelLeftOpen className="h-4 w-4" aria-hidden />}
            <span className="hidden 2xl:inline">{historyExpanded ? 'Hide history' : 'Show history'}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11 sm:hidden"
            onClick={onNewChat}
            aria-label="Start a new chat"
            title="New chat"
            disabled={!onNewChat}
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden min-h-11 sm:inline-flex"
            onClick={onNewChat}
            disabled={!onNewChat}
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden />
            New Chat
          </Button>
        </div>
      </header>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6" aria-label="Conversation">
        <div className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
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
          <div className="mx-auto flex h-full max-w-2xl flex-col justify-center py-6">
            <div className="mb-8 text-center">
              <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-primary/15 to-cyan-500/10 text-primary ring-1 ring-primary/15 shadow-sm">
                <Sparkles className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">Make sense of your money</h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Ask a question about your finances, explore spending patterns, or prepare a transaction for your review.
              </p>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Try a prompt — you can edit it before sending
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {STARTER_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={isRunning}
                  onClick={() => {
                    setDraft(question);
                    inputRef.current?.focus();
                  }}
                  className="min-h-14 rounded-xl border border-border bg-card/70 px-4 py-3.5 text-left text-sm leading-relaxed text-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-7" role="log" aria-live="off" aria-relevant="additions">
            {messages.map((message) =>
              message.role === 'USER' ? (
                <article key={message.id} aria-label="Your message" className="flex justify-end gap-3">
                  <div className="max-w-[92%] rounded-2xl rounded-tr-md border border-primary/15 bg-primary/[0.08] px-4 py-3.5 text-sm leading-relaxed text-foreground sm:max-w-[80%]">
                    <MarkdownContent content={message.content ?? ''} />
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                    <UserRound className="h-4 w-4" aria-hidden />
                  </span>
                </article>
              ) : (
                <article key={message.id} aria-label="Copilot response" className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Bot className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 space-y-3">
                    {message.status && (
                      <div className="flex items-center gap-2 px-1 text-sm text-muted-foreground" aria-hidden="true">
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
                          aria-controls={`copilot-steps-${message.id}`}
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
                          <ol id={`copilot-steps-${message.id}`} className="ml-1 border-l border-border/80 py-1 pl-3.5">
                            {[...message.steps]
                              .sort((first, second) => first.stepOrder - second.stepOrder)
                              .map((step) => {
                                const StepIcon = STEP_ICONS[step.stepType];
                                return (
                                  <li key={`${message.id}-step-${step.stepOrder}`} className="relative pb-3 last:pb-0">
                                    <span className="absolute -left-[1.18rem] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-card text-muted-foreground">
                                      <StepIcon className="h-3 w-3" aria-hidden />
                                    </span>
                                    <p className="text-xs font-medium text-foreground/85">{step.label}</p>
                                    {step.detail && (
                                      <p className="mt-0.5 whitespace-pre-wrap text-[11px] leading-relaxed text-muted-foreground">
                                        {step.detail}
                                      </p>
                                    )}
                                    <span className="mt-1 inline-block rounded bg-muted/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                                      {step.stepType}
                                    </span>
                                  </li>
                                );
                              })}
                          </ol>
                        )}
                      </div>
                    )}
                    <div className="space-y-3 rounded-2xl rounded-tl-md border border-border/70 bg-background/70 px-4 py-4 text-sm leading-relaxed text-foreground/90 sm:px-5">
                      {message.intents && message.intents.length > 1 ? (
                        <div className="mb-1 flex flex-wrap gap-1.5">
                          {message.intents.map((intent, index) => (
                            <Badge key={`${intent}-${index}`} variant="outline" className="text-[10px] uppercase tracking-wide">
                              {intent}
                            </Badge>
                          ))}
                        </div>
                      ) : message.intent ? (
                        <Badge variant="outline" className="mb-1 text-[10px] uppercase tracking-wide">
                          {message.intent}
                        </Badge>
                      ) : null}
                      {message.content ? (
                        <MarkdownContent content={message.content} />
                      ) : (
                        isRunning ? (
                          <div className="space-y-3" aria-label="Waiting for Copilot response">
                          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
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
                </article>
              ),
            )}
            <div ref={messageEndRef} />
          </div>
        )}
        {(messages.length === 0 || isLoadingHistory) && <div ref={messageEndRef} />}
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 border-t border-border/70 bg-background/90 p-3.5 sm:p-4">
        <div className="flex items-end gap-2 rounded-2xl border border-input bg-card p-2 shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10">
          <label htmlFor="copilot-prompt" className="sr-only">
            Ask your finance copilot
          </label>
          <textarea
            id="copilot-prompt"
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your spending, budgets…"
            rows={1}
            maxLength={500}
            disabled={isRunning}
            aria-describedby="copilot-prompt-hint"
            className="max-h-36 min-h-12 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground disabled:opacity-60"
          />
          {isRunning ? (
            <Button type="button" size="sm" variant="outline" className="min-h-11 shrink-0 rounded-xl" onClick={onStop} aria-label="Stop Copilot response">
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden />
              Stop
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              className="h-11 w-11 shrink-0 rounded-xl"
              disabled={!draft.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" aria-hidden />
            </Button>
          )}
        </div>
        <div id="copilot-prompt-hint" className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-xs text-muted-foreground">
          <span>Uses your account data · Your message is sent securely</span>
          <span className="flex items-center gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Enter to send · Shift + Enter for a new line
          </span>
        </div>
      </form>
    </section>
  );
}

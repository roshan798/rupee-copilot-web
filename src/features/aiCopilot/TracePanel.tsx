import { useEffect, useRef } from 'react';
import { Activity, Check, ChevronDown, Circle, Database, LoaderCircle, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PipelineLayer, PipelineStep } from '@/data/mockCopilotData';

interface TracePanelProps {
  trace: PipelineStep[];
  completedStepCount: number;
  isRunning: boolean;
  highlightedLayer: PipelineLayer | null;
}

const LAYER_STYLES: Record<PipelineLayer, { icon: typeof ShieldCheck; tone: string; label: string; hint: string }> = {
  AUTH: {
    icon: ShieldCheck,
    tone: 'border-sky-500/20 bg-sky-500/[0.07] text-sky-600 dark:text-sky-300',
    label: 'AUTH',
    hint: 'Identity & tenant context',
  },
  RAG: {
    icon: Database,
    tone: 'border-violet-500/20 bg-violet-500/[0.07] text-violet-600 dark:text-violet-300',
    label: 'RAG · pgvector',
    hint: 'Relevant expense retrieval',
  },
  MCP: {
    icon: Wrench,
    tone: 'border-amber-500/25 bg-amber-500/[0.08] text-amber-700 dark:text-amber-300',
    label: 'MCP TOOLS',
    hint: 'Finance tool calls',
  },
  LLM: {
    icon: Sparkles,
    tone: 'border-indigo-500/20 bg-indigo-500/[0.07] text-indigo-600 dark:text-indigo-300',
    label: 'LLM',
    hint: 'Grounded answer synthesis',
  },
};

const PREVIEW_STEPS: Array<{ layer: PipelineLayer; stepName: string; summary: string }> = [
  { layer: 'AUTH', stepName: 'Auth & tenant context', summary: 'Resolve a mock user session' },
  { layer: 'RAG', stepName: 'RAG vector search', summary: 'Search simulated expense snippets' },
  { layer: 'MCP', stepName: 'MCP tool calls', summary: 'Inspect mock tool inputs and outputs' },
  { layer: 'LLM', stepName: 'LLM synthesis', summary: 'Compose a grounded sample answer' },
];

function JsonBlock({ label, value, tone }: { label: string; value: unknown; tone: 'muted' | 'success' }) {
  return (
    <div>
      <p className={cn('mb-1.5 text-[9px] font-bold uppercase tracking-[0.13em]', tone === 'success' ? 'text-emerald-600 dark:text-emerald-300' : 'text-muted-foreground')}>
        {label}
      </p>
      <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/75 p-2.5 text-[10px] leading-relaxed text-foreground/80">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

function StepStatus({ completed, active }: { completed: boolean; active: boolean }) {
  if (active) {
    return <LoaderCircle className="h-4 w-4 animate-spin text-primary" aria-label="Running" />;
  }
  if (completed) {
    return <Check className="h-4 w-4 text-emerald-500" aria-label="Complete" />;
  }
  return <Circle className="h-4 w-4 text-muted-foreground/45" aria-label="Waiting" />;
}

export function TracePanel({ trace, completedStepCount, isRunning, highlightedLayer }: TracePanelProps) {
  const highlightedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (highlightedLayer) {
      highlightedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [highlightedLayer]);

  const activeLayer = isRunning ? trace[completedStepCount]?.layer : null;
  const displaySteps: PipelineStep[] =
    trace.length > 0
      ? trace
      : PREVIEW_STEPS.map((step) => ({
          ...step,
          durationMs: 0,
          status: 'complete',
          details: {},
        }));

  return (
    <section className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm xl:h-full xl:min-h-0">
      <header className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-muted-foreground ring-1 ring-border/70">
            <Activity className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold">Live pipeline</h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {trace.length > 0 ? (isRunning ? 'Simulating latest request…' : 'Latest request trace') : 'Architecture preview'}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
          {trace.length > 0 && !isRunning ? `${trace.length} steps` : '4 layers'}
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {trace.length === 0 ? (
          <div className="mb-4 rounded-xl border border-dashed border-border bg-background/45 p-3.5 text-xs leading-relaxed text-muted-foreground">
            Send a prompt to watch the demo pipeline run. No requests are sent to a backend.
          </div>
        ) : (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Request progress</p>
              <p className="mt-1 truncate text-xs font-medium text-foreground">
                {isRunning ? `Running ${trace[Math.min(completedStepCount, trace.length - 1)]?.stepName ?? 'pipeline'}` : 'Mock trace complete'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5" aria-label={`${completedStepCount} of ${trace.length} steps complete`}>
              {trace.map((step, index) => (
                <span
                  key={step.layer}
                  className={cn(
                    'h-1.5 w-4 rounded-full transition-colors duration-300',
                    index < completedStepCount ? 'bg-emerald-500' : index === completedStepCount && isRunning ? 'animate-pulse bg-primary' : 'bg-muted',
                  )}
                />
              ))}
            </div>
          </div>
        )}

        <div className="relative space-y-3 before:absolute before:bottom-7 before:left-[19px] before:top-7 before:w-px before:bg-border/80">
          {displaySteps.map((step, index) => {
            const completed = trace.length > 0 && index < completedStepCount;
            const active = trace.length > 0 && activeLayer === step.layer;
            const highlighted = highlightedLayer === step.layer;
            const style = LAYER_STYLES[step.layer];
            const LayerIcon = style.icon;

            return (
              <div
                key={`${step.layer}-${index}`}
                ref={highlighted ? highlightedRef : null}
                className={cn(
                  'relative rounded-xl border bg-card/70 p-3.5 transition-all duration-300',
                  highlighted ? 'border-primary/40 ring-2 ring-primary/10' : 'border-border/70',
                  active && 'border-primary/35 shadow-sm shadow-primary/5',
                )}
              >
                <div className="flex items-start gap-3">
                  <span className={cn('relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', style.tone)}>
                    <LayerIcon className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{style.label}</span>
                      <span className="text-[10px] text-muted-foreground/70">·</span>
                      <span className="text-[10px] text-muted-foreground">{completed ? `${step.durationMs} ms` : active ? 'In progress' : style.hint}</span>
                    </div>
                    <h3 className="mt-1 text-xs font-semibold">{step.stepName}</h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{step.summary}</p>
                  </div>
                  <span className="mt-1 shrink-0">
                    {trace.length > 0 ? <StepStatus completed={completed} active={active} /> : <Circle className="h-4 w-4 text-muted-foreground/35" aria-label="Waiting for prompt" />}
                  </span>
                </div>

                {trace.length > 0 && completed && step.layer === 'MCP' && step.toolCalls && (
                  <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
                    {step.toolCalls.map((toolCall, toolIndex) => (
                      <details
                        key={`${toolCall.toolName}-${toolIndex}`}
                        open={highlighted}
                        className="group rounded-lg border border-border/70 bg-background/50"
                      >
                        <summary className="flex cursor-pointer list-none items-center gap-2 px-2.5 py-2 text-[10px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                          <Wrench className="h-3 w-3 text-amber-600 dark:text-amber-300" aria-hidden />
                          <span className="min-w-0 flex-1 truncate font-mono">{toolCall.toolName}</span>
                          <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                        </summary>
                        <div className="space-y-3 border-t border-border/60 p-2.5">
                          <JsonBlock label="Mock input" value={toolCall.input} tone="muted" />
                          <JsonBlock label="Mock output" value={toolCall.output} tone="success" />
                        </div>
                      </details>
                    ))}
                  </div>
                )}

                {trace.length > 0 && completed && step.layer !== 'MCP' && (
                  <details open={highlighted} className="group mt-3 border-t border-border/60 pt-2.5">
                    <summary className="flex cursor-pointer list-none items-center gap-2 text-[10px] font-semibold text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                      <span className="flex-1">View {step.layer === 'RAG' ? 'search results' : 'context'}</span>
                      <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="mt-2">
                      <JsonBlock label={step.layer === 'RAG' ? 'Similarity search details' : `${style.label} details`} value={step.details} tone="muted" />
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </div>
        {trace.length > 0 && !isRunning && (
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
            <Check className="h-3 w-3 text-emerald-500" aria-hidden />
            Grounded in local demo data · simulated durations
          </p>
        )}
      </div>
    </section>
  );
}

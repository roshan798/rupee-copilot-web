import { Activity, Check, Database, LoaderCircle, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TracePanelProps {
  isRunning: boolean;
  hasResponse: boolean;
  error: Error | null;
}

const STAGES = [
  {
    label: 'Authentication',
    description: 'Resolved by the Spring Security principal',
    icon: ShieldCheck,
    tone: 'border-sky-500/20 bg-sky-500/[0.07] text-sky-600 dark:text-sky-300',
  },
  {
    label: 'Finance context',
    description: 'Retrieval and live PostgreSQL tools',
    icon: Database,
    tone: 'border-violet-500/20 bg-violet-500/[0.07] text-violet-600 dark:text-violet-300',
  },
  {
    label: 'Tool execution',
    description: 'Tenant-scoped spending and budget tools',
    icon: Wrench,
    tone: 'border-amber-500/25 bg-amber-500/[0.08] text-amber-700 dark:text-amber-300',
  },
  {
    label: 'Answer',
    description: 'Gemini response synthesis',
    icon: Sparkles,
    tone: 'border-indigo-500/20 bg-indigo-500/[0.07] text-indigo-600 dark:text-indigo-300',
  },
] as const;

export function TracePanel({ isRunning, hasResponse, error }: TracePanelProps) {
  const statusText = isRunning
    ? 'Generating answer…'
    : error
      ? 'Request failed'
      : hasResponse
        ? 'Answer received'
        : 'Ready';

  return (
    <section className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm xl:h-full xl:min-h-0">
      <header className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-muted-foreground ring-1 ring-border/70">
            <Activity className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold">Live request</h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{statusText}</p>
          </div>
        </div>
        {isRunning ? (
          <LoaderCircle className="h-4 w-4 animate-spin text-primary" aria-label="Request running" />
        ) : error ? (
          <span className="h-2 w-2 rounded-full bg-destructive" aria-label="Request failed" />
        ) : (
          <span className={cn('h-2 w-2 rounded-full', hasResponse ? 'bg-emerald-500' : 'bg-muted-foreground/40')} />
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        <div className="mb-4 rounded-xl border border-border/70 bg-background/50 px-3.5 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Backend pipeline</p>
          <p className="mt-1 text-xs leading-relaxed text-foreground/80">
            Each answer is generated from the authenticated user’s finance context. This panel does not simulate or cache a trace.
          </p>
        </div>

        <div className="space-y-3">
          {STAGES.map((stage, index) => {
            const StageIcon = stage.icon;
            const complete = hasResponse && !isRunning && !error;
            return (
              <div
                key={stage.label}
                className="flex items-start gap-3 rounded-xl border border-border/70 bg-card/70 p-3.5"
              >
                <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', stage.tone)}>
                  <StageIcon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 text-xs font-semibold">{stage.label}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{stage.description}</p>
                </div>
                {isRunning ? (
                  <LoaderCircle className="mt-1 h-4 w-4 animate-spin text-primary" aria-label="In progress" />
                ) : complete ? (
                  <Check className="mt-1 h-4 w-4 text-emerald-500" aria-label="Complete" />
                ) : (
                  <span className="mt-1 h-2 w-2 rounded-full bg-muted-foreground/35" aria-label="Waiting" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

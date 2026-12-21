import { useState } from 'react';
import { BarChart3, LoaderCircle } from 'lucide-react';
import type { AiUsageBreakdown, AiUsageSummary } from '@/api/types';
import { ErrorState } from '@/components/shared/ErrorState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useCopilotUsageSummary } from './hooks';

type UsagePeriod = 7 | 30 | 90;

const USAGE_PERIODS: readonly UsagePeriod[] = [7, 30, 90];
const tokenFormatter = new Intl.NumberFormat('en-IN');
const sinceFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });

function formatTokens(tokens: number): string {
  return tokenFormatter.format(tokens);
}

function UsageBreakdown({ breakdown }: { breakdown: AiUsageBreakdown[] }) {
  if (breakdown.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm font-medium">No AI usage recorded</p>
        <p className="mt-1 text-xs text-muted-foreground">Usage will appear here after a Copilot response.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border/70 rounded-xl border border-border/70">
      {[...breakdown]
        .sort((first, second) => second.totalTokens - first.totalTokens)
        .map((item) => (
          <li key={`${item.agentName}-${item.modelName}`} className="px-3.5 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                  {item.agentName}
                </Badge>
                <p className="mt-1.5 truncate text-xs font-medium text-foreground/90" title={item.modelName}>
                  {item.modelName}
                </p>
              </div>
              <p className="shrink-0 pt-0.5 text-sm font-semibold tabular-nums">
                {formatTokens(item.totalTokens)}
                <span className="ml-1 text-[10px] font-normal text-muted-foreground">tokens</span>
              </p>
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Prompt {formatTokens(item.promptTokens)} <span aria-hidden>·</span> Completion{' '}
              {formatTokens(item.completionTokens)}
            </p>
          </li>
        ))}
    </ul>
  );
}

function UsageSummary({ summary, isRefreshing }: { summary: AiUsageSummary; isRefreshing: boolean }) {
  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-primary/15 bg-primary/[0.035] px-4 py-3.5" aria-label="Total token usage">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground">Total tokens</p>
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            {isRefreshing && <LoaderCircle className="h-3 w-3 animate-spin" aria-hidden />}
            Last {summary.days} days
          </span>
        </div>
        <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{formatTokens(summary.totalTokens)}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">Since {sinceFormatter.format(new Date(summary.since))}</p>
      </section>

      <section aria-labelledby="copilot-usage-breakdown-heading">
        <h3 id="copilot-usage-breakdown-heading" className="mb-2 text-xs font-semibold text-foreground/80">
          By agent and model
        </h3>
        <UsageBreakdown breakdown={summary.breakdown} />
      </section>
    </div>
  );
}

function UsageLoadingState() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading AI usage">
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-4 w-36" />
      <Skeleton className="h-20 w-full rounded-xl" />
      <Skeleton className="h-20 w-full rounded-xl" />
    </div>
  );
}

type UsageQuery = ReturnType<typeof useCopilotUsageSummary>;

function UsagePeriodControl({
  days,
  onChange,
}: {
  days: UsagePeriod;
  onChange: (period: UsagePeriod) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-xs font-medium text-muted-foreground">Time period</p>
      <div role="group" aria-label="Usage period" className="flex items-center gap-1 rounded-lg bg-muted/70 p-1">
        {USAGE_PERIODS.map((period) => (
          <Button
            key={period}
            type="button"
            variant={days === period ? 'secondary' : 'ghost'}
            size="sm"
            className="h-8 min-w-11 px-2 text-xs"
            aria-pressed={days === period}
            onClick={() => onChange(period)}
          >
            {period}d
          </Button>
        ))}
      </div>
    </div>
  );
}

function UsageContent({ query }: { query: UsageQuery }) {
  return query.isError ? (
    <ErrorState error={query.error} title="Usage unavailable" onRetry={() => void query.refetch()} />
  ) : query.data ? (
    <UsageSummary summary={query.data} isRefreshing={query.isFetching} />
  ) : (
    <UsageLoadingState />
  );
}

export function AiUsagePanel({ enabled = true }: { enabled?: boolean }) {
  const [days, setDays] = useState<UsagePeriod>(30);
  const usageQuery = useCopilotUsageSummary(days, enabled);

  return (
    <aside
      aria-label="AI usage"
      className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm xl:min-h-0"
    >
      <header className="shrink-0 space-y-3 border-b border-border/70 p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BarChart3 className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-sm font-bold">AI usage</h2>
            <p className="text-[11px] text-muted-foreground">Token consumption</p>
          </div>
        </div>
        <UsagePeriodControl days={days} onChange={setDays} />
      </header>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <UsageContent query={usageQuery} />
      </div>
    </aside>
  );
}

export function AiUsageDialog({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<UsagePeriod>(30);
  const usageQuery = useCopilotUsageSummary(days, open);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={compact ? 'icon' : 'sm'}
          className={compact ? 'h-11 w-11 shrink-0' : 'min-h-11 gap-2 px-3'}
          aria-label="View AI usage"
          title="AI usage"
        >
          <BarChart3 className="h-4 w-4" aria-hidden />
          {!compact && <span className="hidden md:inline">AI usage</span>}
        </Button>
      </DialogTrigger>
      <DialogContent id="copilot-ai-usage-dialog" className="max-h-[min(90vh,42rem)] overflow-y-auto p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>AI usage</DialogTitle>
          <DialogDescription>Token consumption for your Copilot account.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <UsagePeriodControl days={days} onChange={setDays} />
          <UsageContent query={usageQuery} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

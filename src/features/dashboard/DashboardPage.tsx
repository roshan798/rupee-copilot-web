import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { BudgetUtilizationChart } from '@/components/charts/BudgetUtilizationChart';
import { CategoryDonut } from '@/components/charts/CategoryDonut';
import { ChartCard } from '@/components/charts/ChartCard';
import { IncomeExpenseChart } from '@/components/charts/IncomeExpenseChart';
import { MerchantsChart } from '@/components/charts/MerchantsChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MonthPicker } from '@/components/shared/MonthPicker';
import { PageHeader } from '@/components/shared/PageHeader';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { StatCard } from '@/components/shared/StatCard';
import { ErrorState } from '@/components/shared/ErrorState';
import { currentMonthYear, monthLabel, addMonths } from '@/lib/dates';
import { formatINR, formatPercent, formatSignedPercent } from '@/lib/format';
import { useBudgetStatus } from '@/features/budgets/hooks';
import { useDashboardSummary, useIncomeByCategory, useTrend } from './hooks';

const FLOW_TABS = [
  { value: 'spending', label: 'Spending' },
  { value: 'income', label: 'Income' },
] as const;

export function DashboardPage() {
  const [period, setPeriod] = useState(currentMonthYear);
  const [flow, setFlow] = useState<'spending' | 'income'>('spending');

  const summary = useDashboardSummary(period);
  const incomeByCategory = useIncomeByCategory(period);
  const trend = useTrend(period, 6);
  const budgets = useBudgetStatus(period.month, period.year);

  const s = summary.data;
  const net = (s?.totalIncome ?? 0) - (s?.totalSpent ?? 0);
  const delta = s?.monthOverMonthChangeAmount ?? 0;
  const deltaPct = s?.monthOverMonthChangePercent ?? 0;
  const prevLabel = monthLabel(addMonths(period, -1));
  const DeltaIcon = delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus;

  const categoryData = flow === 'spending' ? (s?.categoryBreakdown ?? []) : (incomeByCategory.data ?? []);
  const categoryQuery = flow === 'spending' ? summary : incomeByCategory;

  if (summary.isError && !s) {
    return (
      <>
        <PageHeader title="Dashboard" actions={<MonthPicker value={period} onChange={setPeriod} />} />
        <Card>
          <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Your money in ${monthLabel(period)}.`}
        actions={<MonthPicker value={period} onChange={setPeriod} />}
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <StatCard
          emphasis
          className="lg:col-span-2"
          title="Net cash flow"
          icon={<Wallet />}
          value={formatINR(net)}
          tone={net < 0 ? 'negative' : 'positive'}
          loading={summary.isPending}
          hint={net < 0 ? 'You spent more than you earned this month.' : 'Income minus spending for the month.'}
        />
        <StatCard
          title="Total income"
          icon={<TrendingUp />}
          value={formatINR(s?.totalIncome)}
          tone="positive"
          loading={summary.isPending}
        />
        <StatCard title="Total spent" icon={<TrendingDown />} value={formatINR(s?.totalSpent)} loading={summary.isPending} />
      </div>

      <Card className="mt-4 p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DeltaIcon className="h-4 w-4" aria-hidden />
            Spending vs {prevLabel}
          </div>
          {summary.isPending ? null : (
            <>
              <p className={`tabular font-display text-lg font-bold ${delta > 0 ? 'text-destructive' : delta < 0 ? 'text-success' : ''}`}>
                {delta > 0 ? '+' : delta < 0 ? '−' : ''}
                {formatINR(Math.abs(delta))}
              </p>
              <p className="tabular text-sm text-muted-foreground">{formatSignedPercent(deltaPct)}</p>
              <p className="tabular text-sm text-muted-foreground">
                {prevLabel}: {formatINR(s?.previousMonthSpent)}
              </p>
            </>
          )}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Where it went"
          description={flow === 'spending' ? 'Spending by category' : 'Income by category'}
          action={<SegmentedControl label="Category chart type" value={flow} onChange={setFlow} options={FLOW_TABS} />}
          isLoading={categoryQuery.isPending}
          error={categoryQuery.isError ? categoryQuery.error : undefined}
          onRetry={() => void categoryQuery.refetch()}
          isEmpty={categoryData.length === 0}
          emptyText={flow === 'spending' ? 'No spending recorded this month.' : 'No income recorded this month.'}
          height={260}
        >
          <CategoryDonut data={categoryData} />
        </ChartCard>

        <ChartCard
          title="Top merchants"
          description="Biggest spend by merchant"
          isLoading={summary.isPending}
          isEmpty={(s?.topMerchants.length ?? 0) === 0}
          emptyText="No merchant data this month."
          height={260}
        >
          <MerchantsChart data={s?.topMerchants ?? []} />
        </ChartCard>

        <ChartCard
          title="Income vs expenses"
          description="Last 6 months"
          isLoading={trend.isLoading}
          error={trend.error}
          onRetry={trend.refetch}
          height={260}
        >
          <IncomeExpenseChart data={trend.points} />
        </ChartCard>

        <ChartCard
          title="Budget utilization"
          description="How much of each budget is used"
          isLoading={budgets.isPending}
          error={budgets.isError ? budgets.error : undefined}
          onRetry={() => void budgets.refetch()}
          isEmpty={(budgets.data?.length ?? 0) === 0}
          emptyText="No budgets set for this month."
          height={Math.max(220, (budgets.data?.length ?? 0) * 44)}
        >
          <BudgetUtilizationChart data={budgets.data ?? []} />
        </ChartCard>
      </div>

      {(s?.topMerchants.length ?? 0) > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Merchant breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {s?.topMerchants.map((m) => (
                <li key={m.merchant} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="truncate font-medium">{m.merchant}</span>
                  <span className="tabular shrink-0 text-muted-foreground">
                    {m.transactionCount} {m.transactionCount === 1 ? 'txn' : 'txns'} ·{' '}
                    <span className="font-medium text-foreground">{formatINR(m.totalAmount)}</span>
                    {s.totalSpent > 0 && <> · {formatPercent((m.totalAmount / s.totalSpent) * 100, 0)}</>}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
}

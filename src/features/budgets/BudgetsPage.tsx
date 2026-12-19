import { useState } from 'react';
import { PiggyBank, Plus } from 'lucide-react';
import type { BudgetStatusResponse } from '@/api/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BudgetUtilizationChart } from '@/components/charts/BudgetUtilizationChart';
import { ChartCard } from '@/components/charts/ChartCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { MonthPicker } from '@/components/shared/MonthPicker';
import { PageHeader } from '@/components/shared/PageHeader';
import { currentMonthYear, monthLabel } from '@/lib/dates';
import { BudgetCard } from './BudgetCard';
import { BudgetFormModal } from './BudgetFormModal';
import { useBudgetStatus } from './hooks';

export function BudgetsPage() {
  const [period, setPeriod] = useState(currentMonthYear);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetStatusResponse | undefined>();
  const query = useBudgetStatus(period.month, period.year);

  const budgets = query.data ?? [];
  const overall = budgets.find((b) => b.categoryId === null);
  const byCategory = budgets.filter((b) => b.categoryId !== null);

  function openCreate() {
    setEditing(undefined);
    setFormOpen(true);
  }
  function openEdit(b: BudgetStatusResponse) {
    setEditing(b);
    setFormOpen(true);
  }

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Set an overall limit and per-category limits for each month."
        actions={
          <>
            <MonthPicker value={period} onChange={setPeriod} />
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Set budget
            </Button>
          </>
        }
      />

      <p className="mb-4 text-sm text-muted-foreground">
        <span className="font-medium text-success">Safe</span> up to 80% ·{' '}
        <span className="font-medium text-warning">Warning</span> above 80% ·{' '}
        <span className="font-medium text-destructive">Exceeded</span> above 100%
      </p>

      {query.isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : query.isError ? (
        <Card>
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        </Card>
      ) : budgets.length === 0 ? (
        <Card>
          <EmptyState
            icon={<PiggyBank />}
            title={`No budgets for ${monthLabel(period)}`}
            description="Set an overall budget to keep an eye on the month, then add limits for categories you want to watch."
            action={
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> Set budget
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4">
          {overall && <BudgetCard budget={overall} onEdit={openEdit} featured />}
          {byCategory.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {byCategory.map((b) => (
                <BudgetCard key={b.budgetId} budget={b} onEdit={openEdit} />
              ))}
            </div>
          )}
          <ChartCard
            title="Budget utilization"
            description="Dashed lines mark 80% and 100%."
            height={Math.max(180, budgets.length * 44)}
          >
            <BudgetUtilizationChart data={budgets} />
          </ChartCard>
        </div>
      )}

      <BudgetFormModal key={editing?.budgetId ?? 'new'} open={formOpen} onOpenChange={setFormOpen} period={period} budget={editing} />
    </>
  );
}

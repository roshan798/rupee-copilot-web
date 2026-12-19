import { Pencil } from 'lucide-react';
import type { BudgetStatus, BudgetStatusResponse } from '@/api/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatINR, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';

const BAR: Record<BudgetStatus, string> = {
  SAFE: 'bg-success',
  WARNING: 'bg-warning',
  EXCEEDED: 'bg-destructive',
};

interface Props {
  budget: BudgetStatusResponse;
  onEdit: (budget: BudgetStatusResponse) => void;
  featured?: boolean;
}

export function BudgetCard({ budget, onEdit, featured }: Props) {
  const name = budget.categoryName ?? 'Overall monthly budget';
  const over = budget.remainingBalance < 0;
  return (
    <Card className={cn('p-5', featured && 'border-primary/40')}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-display font-semibold">{name}</h3>
          <p className="tabular mt-0.5 text-sm text-muted-foreground">
            {formatINR(budget.spentAmount)} of {formatINR(budget.limitAmount)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <StatusBadge status={budget.status} />
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit budget for ${name}`} onClick={() => onEdit(budget)}>
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <Progress className="mt-4" label={`${name} budget used`} value={budget.percentageUsed} indicatorClassName={BAR[budget.status]} />
      <div className="mt-2 flex justify-between text-sm">
        <span className="tabular text-muted-foreground">{formatPercent(budget.percentageUsed)} used</span>
        <span className={cn('tabular font-medium', over && 'text-destructive')}>
          {over ? `${formatINR(Math.abs(budget.remainingBalance))} over` : `${formatINR(budget.remainingBalance)} left`}
        </span>
      </div>
    </Card>
  );
}

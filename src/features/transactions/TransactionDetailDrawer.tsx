import { Pencil, Trash2 } from 'lucide-react';
import type { ExpenseResponse } from '@/api/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Drawer } from '@/components/shared/Drawer';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate, formatDateTime } from '@/lib/dates';
import { formatSignedINR } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useExpense } from './hooks';
import { PAYMENT_LABELS } from './schemas';

interface Props {
  row: ExpenseResponse | null;
  onClose: () => void;
  onEdit: (row: ExpenseResponse) => void;
  onDelete: (row: ExpenseResponse) => void;
}

export function TransactionDetailDrawer({ row, onClose, onEdit, onDelete }: Props) {
  const query = useExpense(row?.id ?? null, row ?? undefined);
  const tx = query.data;

  return (
    <Drawer open={row !== null} onOpenChange={(o) => !o && onClose()} title="Transaction details" description="Full record for this entry.">
      {query.isError && !tx ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !tx ? (
        <div className="grid gap-3">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <div className="grid gap-6">
          <div>
            <p className={cn('tabular font-display text-3xl font-bold', tx.categoryType === 'INCOME' ? 'text-success' : 'text-foreground')}>
              {formatSignedINR(tx.amount, tx.categoryType)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{tx.merchant || 'No merchant'}</p>
          </div>
          <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-3 text-sm">
            <dt className="text-muted-foreground">Type</dt>
            <dd>
              <StatusBadge status={tx.categoryType} />
            </dd>
            <dt className="text-muted-foreground">Category</dt>
            <dd>{tx.categoryName}</dd>
            <dt className="text-muted-foreground">Date</dt>
            <dd>{formatDate(tx.transactionDate)}</dd>
            <dt className="text-muted-foreground">Payment</dt>
            <dd>{PAYMENT_LABELS[tx.paymentMethod]}</dd>
            <dt className="text-muted-foreground">Note</dt>
            <dd className="whitespace-pre-wrap break-words">{tx.description || '—'}</dd>
            <dt className="text-muted-foreground">Created</dt>
            <dd>{formatDateTime(tx.createdAt)}</dd>
            <dt className="text-muted-foreground">Updated</dt>
            <dd>{formatDateTime(tx.updatedAt)}</dd>
          </dl>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onEdit(tx)}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
            <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => onDelete(tx)}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

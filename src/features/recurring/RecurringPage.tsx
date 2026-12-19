import { useState } from 'react';
import { Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import type { RecurringResponse } from '@/api/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/dates';
import { formatINR } from '@/lib/format';
import { notifyError, notifySuccess } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { FREQUENCY_LABELS, PAYMENT_LABELS } from './schemas';
import { RecurringFormModal } from './RecurringFormModal';
import { useDeleteRecurring, useRecurring, useUpdateRecurring } from './hooks';

export function RecurringPage() {
  const query = useRecurring();
  const update = useUpdateRecurring();
  const remove = useDeleteRecurring();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringResponse | undefined>();
  const [deleting, setDeleting] = useState<RecurringResponse | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  function openCreate() {
    setEditing(undefined);
    setFormOpen(true);
  }

  function openEdit(row: RecurringResponse) {
    setEditing(row);
    setFormOpen(true);
  }

  async function toggleActive(row: RecurringResponse) {
    setTogglingId(row.id);
    try {
      await update.mutateAsync({ id: row.id, body: { active: !row.active } });
      notifySuccess(row.active ? 'Recurring transaction paused' : 'Recurring transaction resumed');
    } catch (error) {
      notifyError(error);
    } finally {
      setTogglingId(null);
    }
  }

  const columns: Column<RecurringResponse>[] = [
      {
        id: 'merchant',
        header: 'Merchant',
        cell: (row) => (
          <div className="min-w-[8rem]">
            <p className="font-medium">{row.merchant || '—'}</p>
            {row.description && <p className="max-w-[16rem] truncate text-xs text-muted-foreground">{row.description}</p>}
          </div>
        ),
      },
      {
        id: 'category',
        header: 'Category',
        cell: (row) => (
          <div className="flex flex-wrap items-center gap-2">
            <span>{row.categoryName}</span>
            <StatusBadge status={row.categoryType} />
          </div>
        ),
      },
      {
        id: 'amount',
        header: 'Amount',
        align: 'right',
        cell: (row) => (
          <span className={cn('tabular whitespace-nowrap font-medium', row.categoryType === 'INCOME' && 'text-success')}>
            {formatINR(row.amount)}
          </span>
        ),
      },
      {
        id: 'payment',
        header: 'Payment',
        cell: (row) => PAYMENT_LABELS[row.paymentMethod],
        className: 'whitespace-nowrap',
      },
      {
        id: 'frequency',
        header: 'Frequency',
        cell: (row) => <Badge variant="outline">{FREQUENCY_LABELS[row.frequency]}</Badge>,
      },
      {
        id: 'next-run',
        header: 'Next run',
        cell: (row) => <span className="whitespace-nowrap">{formatDate(row.nextRunDate)}</span>,
      },
      {
        id: 'status',
        header: 'Status',
        cell: (row) => <StatusBadge status={row.active ? 'ACTIVE' : 'PAUSED'} />,
      },
      {
        id: 'actions',
        header: <span className="sr-only">Actions</span>,
        align: 'right',
        cell: (row) => (
          <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`${row.active ? 'Pause' : 'Resume'} recurring transaction ${row.id}`}
              loading={togglingId === row.id}
              onClick={() => void toggleActive(row)}
            >
              {row.active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Edit recurring transaction ${row.id}`} onClick={() => openEdit(row)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete recurring transaction ${row.id}`}
              onClick={() => setDeleting(row)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ),
      },
    ];

  return (
    <>
      <PageHeader
        title="Recurring transactions"
        description="Automate repetitive income and expenses."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> New recurring
          </Button>
        }
      />

      <Card>
        <DataTable
          caption="Recurring transactions"
          columns={columns}
          data={query.data ?? []}
          getRowId={(row) => row.id}
          isLoading={query.isPending}
          isFetching={query.isFetching}
          error={query.isError && !query.data ? query.error : undefined}
          onRetry={() => void query.refetch()}
          emptyTitle="No recurring transactions"
          emptyDescription="Create a rule for subscriptions, rent, salary, or other repeating money."
          emptyAction={
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" /> New recurring
            </Button>
          }
        />
      </Card>

      <RecurringFormModal
        key={editing?.id ?? 'new'}
        open={formOpen}
        onOpenChange={setFormOpen}
        recurring={editing}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        destructive
        title="Delete this recurring transaction?"
        description={
          deleting
            ? `${formatINR(deleting.amount)} · ${deleting.merchant || deleting.categoryName}. Future runs for this rule will stop.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleting) return;
          await remove.mutateAsync(deleting.id);
          notifySuccess('Recurring transaction deleted');
        }}
      />
    </>
  );
}

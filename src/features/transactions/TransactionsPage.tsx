import { useMemo, useState } from 'react';
import { FilterX, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ExpenseResponse } from '@/api/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SelectInput } from '@/components/ui/select';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MONTH_NAMES, formatDate, monthLabel, monthRange, yearOptions } from '@/lib/dates';
import { formatINR, formatSignedINR } from '@/lib/format';
import { notifySuccess } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { useCategories } from '@/features/categories/hooks';
import { useDeleteExpense, useExpenses, usePeriodTotal } from './hooks';
import { PAYMENT_LABELS } from './schemas';
import { TransactionDetailDrawer } from './TransactionDetailDrawer';
import { TransactionFormModal } from './TransactionFormModal';
import { useTransactionFilters } from './useTransactionFilters';

const ALL = 'all';

export function TransactionsPage() {
  const { filters, apiParams, setPeriod, setCategory, setPage, setSize, setSort, reset } = useTransactionFilters();
  const query = useExpenses(apiParams);
  const categories = useCategories();
  const remove = useDeleteExpense();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseResponse | undefined>();
  const [viewing, setViewing] = useState<ExpenseResponse | null>(null);
  const [deleting, setDeleting] = useState<ExpenseResponse | null>(null);

  const range =
    filters.month !== undefined && filters.year !== undefined
      ? monthRange({ month: filters.month, year: filters.year })
      : undefined;
  const income = usePeriodTotal('INCOME', range?.startDate, range?.endDate);
  const spent = usePeriodTotal('EXPENSE', range?.startDate, range?.endDate);

  const monthOptions = [{ value: ALL, label: 'All months' }, ...MONTH_NAMES.map((n, i) => ({ value: String(i + 1), label: n }))];
  const yearOpts = [{ value: ALL, label: 'All years' }, ...yearOptions(6, 1).map((y) => ({ value: String(y), label: String(y) }))];
  const categoryOptions = [
    { value: ALL, label: 'All categories' },
    ...(categories.data ?? []).map((c) => ({ value: String(c.id), label: `${c.name} (${c.type === 'EXPENSE' ? 'expense' : 'income'})` })),
  ];

  function openCreate() {
    setEditing(undefined);
    setFormOpen(true);
  }
  function openEdit(row: ExpenseResponse) {
    setViewing(null);
    setEditing(row);
    setFormOpen(true);
  }

  const columns = useMemo<Column<ExpenseResponse>[]>(
    () => [
      { id: 'date', header: 'Date', sortKey: 'transactionDate', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.transactionDate)}</span> },
      {
        id: 'merchant',
        header: 'Merchant',
        sortKey: 'merchant',
        cell: (r) => (
          <div className="min-w-[8rem]">
            <p className="font-medium">{r.merchant || '—'}</p>
            {r.description && <p className="max-w-[16rem] truncate text-xs text-muted-foreground">{r.description}</p>}
          </div>
        ),
      },
      {
        id: 'category',
        header: 'Category',
        cell: (r) => (
          <div className="flex flex-wrap items-center gap-2">
            <span>{r.categoryName}</span>
            <StatusBadge status={r.categoryType} />
          </div>
        ),
      },
      { id: 'payment', header: 'Payment', cell: (r) => PAYMENT_LABELS[r.paymentMethod], className: 'whitespace-nowrap' },
      {
        id: 'amount',
        header: 'Amount',
        sortKey: 'amount',
        align: 'right',
        cell: (r) => (
          <span className={cn('tabular whitespace-nowrap font-medium', r.categoryType === 'INCOME' && 'text-success')}>
            {formatSignedINR(r.amount, r.categoryType)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: <span className="sr-only">Actions</span>,
        align: 'right',
        cell: (r) => (
          <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" aria-label={`Edit transaction ${r.id}`} onClick={() => openEdit(r)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Delete transaction ${r.id}`} onClick={() => setDeleting(r)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const page = query.data;
  const periodText = range && filters.month && filters.year ? monthLabel({ month: filters.month, year: filters.year }) : 'selected period';
  const hasFilters = filters.categoryId !== undefined || filters.month === undefined || filters.year === undefined;

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Everything you've spent and earned. Click a row for details."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> New transaction
          </Button>
        }
      />

      {range && (
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <StatCard title={`Income · ${periodText}`} value={formatINR(income.data)} tone="positive" loading={income.isPending} />
          <StatCard title={`Spent · ${periodText}`} value={formatINR(spent.data)} loading={spent.isPending} />
          <StatCard
            title="Net"
            value={formatINR((income.data ?? 0) - (spent.data ?? 0))}
            tone={(income.data ?? 0) - (spent.data ?? 0) < 0 ? 'negative' : 'neutral'}
            loading={income.isPending || spent.isPending}
          />
        </div>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b p-3">
          <SelectInput
            aria-label="Month"
            className="w-36"
            value={filters.month === undefined ? ALL : String(filters.month)}
            options={monthOptions}
            onValueChange={(v) => setPeriod(v === ALL ? undefined : Number(v), filters.year)}
          />
          <SelectInput
            aria-label="Year"
            className="w-28"
            value={filters.year === undefined ? ALL : String(filters.year)}
            options={yearOpts}
            onValueChange={(v) => setPeriod(v === ALL ? undefined : filters.month, v === ALL ? undefined : Number(v))}
          />
          <SelectInput
            aria-label="Category"
            className="w-52"
            value={filters.categoryId === undefined ? ALL : String(filters.categoryId)}
            options={categoryOptions}
            onValueChange={(v) => setCategory(v === ALL ? undefined : Number(v))}
          />
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <FilterX className="h-4 w-4" /> Reset
            </Button>
          )}
        </div>

        <DataTable
          caption="Transactions"
          columns={columns}
          data={page?.content ?? []}
          getRowId={(r) => r.id}
          isLoading={query.isPending}
          isFetching={query.isFetching}
          error={query.isError && !page ? query.error : undefined}
          onRetry={() => void query.refetch()}
          sort={filters.sort}
          onSortChange={setSort}
          pagination={
            page ? { page: page.number, size: page.size, totalPages: page.totalPages, totalElements: page.totalElements } : undefined
          }
          onPageChange={setPage}
          onPageSizeChange={setSize}
          onRowClick={setViewing}
          emptyTitle="No transactions found"
          emptyDescription="Nothing matches these filters. Try another month or add a transaction."
          emptyAction={
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" /> New transaction
            </Button>
          }
        />
      </Card>

      <TransactionFormModal key={editing?.id ?? 'new'} open={formOpen} onOpenChange={setFormOpen} transaction={editing} />

      <TransactionDetailDrawer
        row={viewing}
        onClose={() => setViewing(null)}
        onEdit={openEdit}
        onDelete={(r) => {
          setViewing(null);
          setDeleting(r);
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        destructive
        title="Delete this transaction?"
        description={
          deleting
            ? `${formatSignedINR(deleting.amount, deleting.categoryType)} · ${deleting.merchant || deleting.categoryName} on ${formatDate(deleting.transactionDate)}. This also updates your budgets and analytics.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleting) return;
          await remove.mutateAsync(deleting.id);
          notifySuccess('Transaction deleted');
        }}
      />
    </>
  );
}

import { useMemo, useState } from 'react';
import type { MonthlySnapshot } from '@/api/types';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Modal } from '@/components/shared/Modal';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSnapshotDetail, useSnapshots } from '@/features/snapshots/hooks';
import { monthLabel } from '@/lib/dates';
import { formatINR, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';

function SnapshotValues({ snapshot }: { snapshot: MonthlySnapshot }) {
  return (
    <>
      <div>
        <p className="text-sm text-muted-foreground">Total income</p>
        <p className="mt-1 tabular font-semibold">{formatINR(snapshot.totalIncome)}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Total spent</p>
        <p className="mt-1 tabular font-semibold">{formatINR(snapshot.totalSpent)}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Savings rate</p>
        <p className={cn('mt-1 tabular font-semibold', snapshot.savingsRate > 0 && 'text-success', snapshot.savingsRate < 0 && 'text-destructive')}>
          {formatPercent(snapshot.savingsRate)}
        </p>
      </div>
    </>
  );
}

function SnapshotDetails({ snapshot }: { snapshot: MonthlySnapshot }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <SnapshotValues snapshot={snapshot} />
      </div>
      <dl className="grid gap-4 border-t pt-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted-foreground">Top category</dt>
          <dd className="mt-1 font-medium">{snapshot.topCategory ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Top merchant</dt>
          <dd className="mt-1 font-medium">{snapshot.topMerchant ?? '—'}</dd>
        </div>
      </dl>
    </div>
  );
}

function SnapshotSkeleton() {
  return (
    <Card className="space-y-5 p-5">
      <Skeleton className="h-5 w-2/3" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-12" />)}
      </div>
      <Skeleton className="h-4 w-1/2" />
    </Card>
  );
}

export function SnapshotsPage() {
  const snapshotsQuery = useSnapshots();
  const [selected, setSelected] = useState<MonthlySnapshot | null>(null);
  const detailQuery = useSnapshotDetail(selected?.year, selected?.month);
  const snapshots = useMemo(
    () =>
      [...(snapshotsQuery.data ?? [])].sort(
        (left, right) => right.year - left.year || right.month - left.month,
      ),
    [snapshotsQuery.data],
  );

  return (
    <>
      <PageHeader title="Monthly snapshots" description="A month-by-month view of your finances." />

      {snapshotsQuery.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading monthly snapshots">
          {Array.from({ length: 3 }, (_, index) => <SnapshotSkeleton key={index} />)}
        </div>
      ) : snapshotsQuery.isError && !snapshotsQuery.data ? (
        <Card>
          <ErrorState error={snapshotsQuery.error} onRetry={() => void snapshotsQuery.refetch()} />
        </Card>
      ) : snapshots.length === 0 ? (
        <Card>
          <EmptyState
            title="No monthly snapshots yet"
            description="Monthly snapshots are generated automatically at the end of each month."
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {snapshots.map((snapshot) => (
            <Card key={snapshot.id} className="overflow-hidden transition-colors hover:border-primary/40">
              <button
                type="button"
                className="w-full space-y-5 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                aria-label={`View ${monthLabel({ month: snapshot.month, year: snapshot.year })} snapshot`}
                onClick={() => setSelected(snapshot)}
              >
                <span className="block font-display text-lg font-semibold">
                  {monthLabel({ month: snapshot.month, year: snapshot.year })}
                </span>
                <span className="grid grid-cols-2 gap-4 sm:grid-cols-1 xl:grid-cols-2">
                  <span>
                    <span className="block text-xs text-muted-foreground">Total income</span>
                    <span className="mt-1 block tabular font-medium">{formatINR(snapshot.totalIncome)}</span>
                  </span>
                  <span>
                    <span className="block text-xs text-muted-foreground">Total spent</span>
                    <span className="mt-1 block tabular font-medium">{formatINR(snapshot.totalSpent)}</span>
                  </span>
                  <span>
                    <span className="block text-xs text-muted-foreground">Savings rate</span>
                    <span
                      className={cn(
                        'mt-1 block tabular font-medium',
                        snapshot.savingsRate > 0 && 'text-success',
                        snapshot.savingsRate < 0 && 'text-destructive',
                      )}
                    >
                      {formatPercent(snapshot.savingsRate)}
                    </span>
                  </span>
                  <span>
                    <span className="block text-xs text-muted-foreground">Top category</span>
                    <span className="mt-1 block truncate font-medium">{snapshot.topCategory ?? '—'}</span>
                  </span>
                  <span className="col-span-2 sm:col-span-1 xl:col-span-2">
                    <span className="block text-xs text-muted-foreground">Top merchant</span>
                    <span className="mt-1 block truncate font-medium">{snapshot.topMerchant ?? '—'}</span>
                  </span>
                </span>
              </button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={detailQuery.data ? monthLabel({ month: detailQuery.data.month, year: detailQuery.data.year }) : 'Snapshot details'}
        description="Monthly income, spending, and savings summary."
        size="md"
      >
        {detailQuery.isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : detailQuery.isError ? (
          <ErrorState error={detailQuery.error} onRetry={() => void detailQuery.refetch()} />
        ) : detailQuery.data ? (
          <SnapshotDetails snapshot={detailQuery.data} />
        ) : null}
        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
        </div>
      </Modal>
    </>
  );
}

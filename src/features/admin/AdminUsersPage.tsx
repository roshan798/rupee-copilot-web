import { useMemo, useState } from 'react';
import type { UserResponse } from '@/api/types';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column, type SortState } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useAuth } from '@/features/auth/AuthContext';
import { formatDate } from '@/lib/dates';
import { notifySuccess } from '@/lib/notify';
import { useHardDeleteUser, useUsers } from './hooks';
import { UserDetailDrawer } from './UserDetailDrawer';

export function AdminUsersPage() {
  const { user: me } = useAuth();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [sort, setSort] = useState<SortState>({ key: 'createdAt', direction: 'desc' });
  const [viewing, setViewing] = useState<UserResponse | null>(null);
  const [deleting, setDeleting] = useState<UserResponse | null>(null);

  const query = useUsers({ page, size, sort: `${sort.key},${sort.direction.toUpperCase()}` });
  const remove = useHardDeleteUser();
  const data = query.data;

  const columns = useMemo<Column<UserResponse>[]>(
    () => [
      { id: 'id', header: 'ID', sortKey: 'id', cell: (u) => <span className="tabular text-muted-foreground">{u.id}</span> },
      {
        id: 'name',
        header: 'Name',
        sortKey: 'fullName',
        cell: (u) => (
          <div className="min-w-[10rem]">
            <p className="font-medium">{u.fullName}</p>
            <p className="text-xs text-muted-foreground">{u.email}</p>
          </div>
        ),
      },
      { id: 'role', header: 'Role', cell: (u) => <StatusBadge status={u.role} /> },
      { id: 'status', header: 'Status', cell: (u) => <StatusBadge status={u.accountStatus} /> },
      { id: 'created', header: 'Joined', sortKey: 'createdAt', cell: (u) => <span className="whitespace-nowrap">{formatDate(u.createdAt.slice(0, 10))}</span> },
    ],
    [],
  );

  return (
    <>
      <PageHeader title="Users" description="Review accounts, change their status or remove them." />
      <Card>
        <DataTable
          caption="Users"
          columns={columns}
          data={data?.content ?? []}
          getRowId={(u) => u.id}
          isLoading={query.isPending}
          isFetching={query.isFetching}
          error={query.isError && !data ? query.error : undefined}
          onRetry={() => void query.refetch()}
          sort={sort}
          onSortChange={(s) => {
            setSort(s);
            setPage(0);
          }}
          pagination={data ? { page: data.number, size: data.size, totalPages: data.totalPages, totalElements: data.totalElements } : undefined}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setSize(s);
            setPage(0);
          }}
          onRowClick={setViewing}
          emptyTitle="No users found"
        />
      </Card>

      <UserDetailDrawer
        row={viewing}
        isSelf={viewing?.id === me?.id}
        onClose={() => setViewing(null)}
        onDelete={(u) => {
          setViewing(null);
          setDeleting(u);
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        destructive
        title={`Permanently delete ${deleting?.fullName ?? 'this user'}?`}
        description="This hard-deletes the account and can't be undone. Consider suspending or deactivating instead."
        confirmLabel="Delete permanently"
        onConfirm={async () => {
          if (!deleting) return;
          await remove.mutateAsync(deleting.id);
          notifySuccess('User deleted');
        }}
      />
    </>
  );
}

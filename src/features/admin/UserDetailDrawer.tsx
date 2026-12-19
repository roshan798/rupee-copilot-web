import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ACCOUNT_STATUSES, type AccountStatus, type UserResponse } from '@/api/types';
import { Button } from '@/components/ui/button';
import { SelectInput } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Drawer } from '@/components/shared/Drawer';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate, formatDateTime } from '@/lib/dates';
import { formatINR } from '@/lib/format';
import { notifyError, notifySuccess } from '@/lib/notify';
import { useUpdateUserStatus, useUser } from './hooks';

interface Props {
  row: UserResponse | null;
  isSelf: boolean;
  onClose: () => void;
  onDelete: (user: UserResponse) => void;
}

const STATUS_LABEL: Record<AccountStatus, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  PENDING_VERIFICATION: 'Pending verification',
  DEACTIVATED: 'Deactivated',
};

export function UserDetailDrawer({ row, isSelf, onClose, onDelete }: Props) {
  const query = useUser(row?.id ?? null, row ?? undefined);
  const user = query.data;

  return (
    <Drawer open={row !== null} onOpenChange={(o) => !o && onClose()} title="User details" description="Account information and administration.">
      {query.isError && !user ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !user ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid gap-6">
          <div>
            <p className="font-display text-xl font-bold">{user.fullName}</p>
            <p className="break-all text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex gap-2">
              <StatusBadge status={user.role} />
              <StatusBadge status={user.accountStatus} />
            </div>
          </div>
          <dl className="grid grid-cols-[9rem_1fr] gap-x-3 gap-y-3 text-sm">
            <dt className="text-muted-foreground">User ID</dt>
            <dd>{user.id}</dd>
            <dt className="text-muted-foreground">Date of birth</dt>
            <dd>{formatDate(user.dob)}</dd>
            <dt className="text-muted-foreground">Currency</dt>
            <dd>{user.preferredCurrency ?? '—'}</dd>
            <dt className="text-muted-foreground">Monthly income</dt>
            <dd className="tabular">{user.monthlyIncome === null ? '—' : formatINR(user.monthlyIncome)}</dd>
            <dt className="text-muted-foreground">Goal</dt>
            <dd className="whitespace-pre-wrap break-words">{user.financialGoalSummary || '—'}</dd>
            <dt className="text-muted-foreground">Joined</dt>
            <dd>{formatDateTime(user.createdAt)}</dd>
          </dl>

          <StatusEditor key={`${user.id}-${user.accountStatus}`} user={user} disabled={isSelf} />

          <div className="border-t pt-4">
            <Button variant="destructive" disabled={isSelf} onClick={() => onDelete(user)}>
              <Trash2 className="h-4 w-4" /> Delete permanently
            </Button>
            {isSelf && <p className="mt-2 text-xs text-muted-foreground">You can't change or delete your own account here.</p>}
          </div>
        </div>
      )}
    </Drawer>
  );
}

function StatusEditor({ user, disabled }: { user: UserResponse; disabled: boolean }) {
  const [status, setStatus] = useState<AccountStatus>(user.accountStatus);
  const update = useUpdateUserStatus();

  async function save() {
    try {
      await update.mutateAsync({ id: user.id, status });
      notifySuccess(`Status set to ${STATUS_LABEL[status].toLowerCase()}`);
    } catch (error) {
      notifyError(error);
    }
  }

  return (
    <div className="grid gap-2">
      <label htmlFor="user-status" className="text-sm font-medium">
        Account status
      </label>
      <div className="flex gap-2">
        <SelectInput
          id="user-status"
          value={status}
          onValueChange={(v) => setStatus(v as AccountStatus)}
          options={ACCOUNT_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
          disabled={disabled}
        />
        <Button onClick={() => void save()} loading={update.isPending} disabled={disabled || status === user.accountStatus}>
          Update
        </Button>
      </div>
    </div>
  );
}

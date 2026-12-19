import { Badge, type BadgeProps } from '@/components/ui/badge';

type Variant = NonNullable<BadgeProps['variant']>;

const STATUS_MAP: Record<string, { label: string; variant: Variant }> = {
  SAFE: { label: 'Safe', variant: 'success' },
  WARNING: { label: 'Warning', variant: 'warning' },
  EXCEEDED: { label: 'Exceeded', variant: 'destructive' },
  ACTIVE: { label: 'Active', variant: 'success' },
  SUSPENDED: { label: 'Suspended', variant: 'destructive' },
  PENDING_VERIFICATION: { label: 'Pending verification', variant: 'warning' },
  DEACTIVATED: { label: 'Deactivated', variant: 'secondary' },
  PAUSED: { label: 'Paused', variant: 'secondary' },
  EXPENSE: { label: 'Expense', variant: 'destructive' },
  INCOME: { label: 'Income', variant: 'success' },
  ADMIN: { label: 'Admin', variant: 'info' },
  USER: { label: 'User', variant: 'secondary' },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const entry = STATUS_MAP[status] ?? { label: status, variant: 'outline' as Variant };
  return (
    <Badge variant={entry.variant} className={className}>
      {entry.label}
    </Badge>
  );
}

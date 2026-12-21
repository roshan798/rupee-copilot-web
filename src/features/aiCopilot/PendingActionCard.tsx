import { Check, CircleSlash, LoaderCircle } from 'lucide-react';
import type { PendingActionDto } from '@/api/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/lib/format';
import { useCopilotSession } from './CopilotSessionContext';

export function PendingActionCard({ action }: { action: PendingActionDto }) {
  const { actionStates, resolvePendingAction } = useCopilotSession();
  const actionState = actionStates[action.actionId] ?? {
    status: 'PENDING' as const,
    isSubmitting: false,
    submittingAction: null,
    errorMessage: null,
  };
  const isClosed = actionState.status !== 'PENDING';

  return (
    <section className="rounded-xl border border-primary/20 bg-primary/[0.035] p-4" aria-label="Transaction confirmation">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Review transaction</h3>
        <Badge variant={action.type === 'INCOME' ? 'success' : 'warning'}>{action.type}</Badge>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="mt-0.5 font-semibold tabular text-foreground">{formatINR(action.amount)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Category</dt>
          <dd className="mt-0.5 truncate font-medium">{action.categoryName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Date</dt>
          <dd className="mt-0.5 font-medium">{action.date}</dd>
        </div>
        {action.merchant && (
          <div>
            <dt className="text-muted-foreground">Merchant</dt>
            <dd className="mt-0.5 truncate font-medium">{action.merchant}</dd>
          </div>
        )}
        <div>
          <dt className="text-muted-foreground">Payment method</dt>
          <dd className="mt-0.5 font-medium">{action.paymentMethod}</dd>
        </div>
        <div className="col-span-2 sm:col-span-3">
          <dt className="text-muted-foreground">Description</dt>
          <dd className="mt-0.5 break-words font-medium">{action.description}</dd>
        </div>
      </dl>

      {actionState.errorMessage && (
        <p role="alert" className="mt-3 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {actionState.errorMessage}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {actionState.status === 'CONFIRMED' ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
            <Check className="h-3.5 w-3.5" aria-hidden />
            Confirmed &amp; Saved
          </span>
        ) : actionState.status === 'CANCELLED' ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            <CircleSlash className="h-3.5 w-3.5" aria-hidden />
            Cancelled
          </span>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              onClick={() => void resolvePendingAction(action.actionId, 'confirm')}
              disabled={actionState.isSubmitting || isClosed}
            >
              {actionState.submittingAction === 'confirm' && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />}
              Confirm
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void resolvePendingAction(action.actionId, 'cancel')}
              disabled={actionState.isSubmitting || isClosed}
            >
              {actionState.submittingAction === 'cancel' && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />}
              Cancel
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

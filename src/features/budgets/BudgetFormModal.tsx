import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { BudgetStatusResponse } from '@/api/types';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { SelectInput } from '@/components/ui/select';
import { CurrencyInput } from '@/components/shared/CurrencyInput';
import { FormField } from '@/components/shared/FormField';
import { Modal } from '@/components/shared/Modal';
import { monthLabel, type MonthYear } from '@/lib/dates';
import { handleFormError, notifySuccess } from '@/lib/notify';
import { useCategories } from '@/features/categories/hooks';
import { amountSchema } from '@/features/transactions/schemas';
import { useSetBudget } from './hooks';

const OVERALL = 'overall';

const schema = z.object({
  scope: z.string().min(1, 'Choose what this budget covers'),
  limitAmount: amountSchema,
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  period: MonthYear;
  /** When editing, the budget being changed (scope is locked). */
  budget?: BudgetStatusResponse;
}

export function BudgetFormModal({ open, onOpenChange, period, budget }: Props) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={budget ? 'Edit budget' : 'Set a budget'}
      description={`For ${monthLabel(period)}. Saving a budget that already exists updates its limit.`}
    >
      <BudgetForm period={period} budget={budget} onDone={() => onOpenChange(false)} />
    </Modal>
  );
}

function BudgetForm({ period, budget, onDone }: { period: MonthYear; budget?: BudgetStatusResponse; onDone: () => void }) {
  const setBudget = useSetBudget();
  const categories = useCategories('EXPENSE');

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      scope: budget ? (budget.categoryId === null ? OVERALL : String(budget.categoryId)) : '',
      limitAmount: budget?.limitAmount,
    },
  });

  const scopeOptions = [
    { value: OVERALL, label: 'Overall monthly budget' },
    ...(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name })),
  ];

  async function onSubmit(values: FormValues) {
    try {
      await setBudget.mutateAsync({
        month: period.month,
        year: period.year,
        limitAmount: values.limitAmount,
        ...(values.scope !== OVERALL && { categoryId: Number(values.scope) }),
      });
      notifySuccess(budget ? 'Budget updated' : 'Budget saved');
      onDone();
    } catch (error) {
      handleFormError(error, setError, ['limitAmount'], { categoryId: 'scope' });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <FormField label="Applies to" htmlFor="bg-scope" required error={errors.scope?.message}>
        <Controller
          control={control}
          name="scope"
          render={({ field }) => (
            <SelectInput
              id="bg-scope"
              placeholder="Choose…"
              value={field.value}
              onValueChange={field.onChange}
              options={scopeOptions}
              disabled={Boolean(budget)}
              invalid={!!errors.scope}
            />
          )}
        />
      </FormField>
      <FormField label="Monthly limit" htmlFor="bg-limit" required error={errors.limitAmount?.message}>
        <Controller
          control={control}
          name="limitAmount"
          render={({ field }) => (
            <CurrencyInput id="bg-limit" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!errors.limitAmount} />
          )}
        />
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save budget
        </Button>
      </DialogFooter>
    </form>
  );
}

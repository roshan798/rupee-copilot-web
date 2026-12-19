import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  PAYMENT_METHODS,
  RECURRENCE_FREQUENCIES,
  type CategoryType,
  type RecurringResponse,
} from '@/api/types';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SelectInput } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CurrencyInput } from '@/components/shared/CurrencyInput';
import { DatePicker } from '@/components/shared/DatePicker';
import { FormField } from '@/components/shared/FormField';
import { Modal } from '@/components/shared/Modal';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { todayISO } from '@/lib/dates';
import { handleFormError, notifySuccess } from '@/lib/notify';
import { useCategories } from '@/features/categories/hooks';
import { useCreateRecurring, useUpdateRecurring } from './hooks';
import {
  FREQUENCY_LABELS,
  PAYMENT_LABELS,
  recurringSchema,
  type RecurringFormValues,
} from './schemas';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recurring?: RecurringResponse;
}

const TYPE_TABS = [
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'INCOME', label: 'Income' },
] as const;

export function RecurringFormModal({ open, onOpenChange, recurring }: Props) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={recurring ? 'Edit recurring transaction' : 'New recurring transaction'}
      description={recurring ? 'Update this recurring payment or income rule.' : 'Create a rule for a payment or income that repeats.'}
      size="lg"
    >
      <RecurringForm recurring={recurring} onDone={() => onOpenChange(false)} />
    </Modal>
  );
}

function RecurringForm({ recurring, onDone }: { recurring?: RecurringResponse; onDone: () => void }) {
  const create = useCreateRecurring();
  const update = useUpdateRecurring();
  const categories = useCategories();

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RecurringFormValues>({
    resolver: zodResolver(recurringSchema),
    defaultValues: {
      type: recurring?.categoryType ?? 'EXPENSE',
      amount: recurring?.amount,
      categoryId: recurring?.categoryId,
      paymentMethod: recurring?.paymentMethod ?? 'UPI',
      frequency: recurring?.frequency ?? 'MONTHLY',
      nextRunDate: recurring?.nextRunDate ?? todayISO(),
      merchant: recurring?.merchant ?? '',
      description: recurring?.description ?? '',
    },
  });

  const type = watch('type');
  const categoryOptions = (categories.data ?? [])
    .filter((category) => category.type === type)
    .map((category) => ({ value: String(category.id), label: category.name }));

  async function onSubmit(values: RecurringFormValues) {
    try {
      const body = {
        amount: values.amount,
        categoryId: values.categoryId,
        paymentMethod: values.paymentMethod,
        frequency: values.frequency,
        nextRunDate: values.nextRunDate,
        ...(values.merchant.trim() && { merchant: values.merchant.trim() }),
        ...(values.description.trim() && { description: values.description.trim() }),
      };

      if (recurring) {
        await update.mutateAsync({ id: recurring.id, body });
        notifySuccess('Recurring transaction updated');
      } else {
        await create.mutateAsync(body);
        notifySuccess('Recurring transaction created');
      }
      onDone();
    } catch (error) {
      handleFormError(error, setError, [
        'amount',
        'categoryId',
        'paymentMethod',
        'frequency',
        'nextRunDate',
        'merchant',
        'description',
      ]);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <SegmentedControl
            label="Transaction type"
            value={field.value}
            options={TYPE_TABS}
            onChange={(next: CategoryType) => {
              field.onChange(next);
              setValue('categoryId', undefined as unknown as number);
            }}
          />
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Amount" htmlFor="recurring-amount" required error={errors.amount?.message}>
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <CurrencyInput
                id="recurring-amount"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={!!errors.amount}
              />
            )}
          />
        </FormField>
        <FormField label="Next run date" htmlFor="recurring-next-run" required error={errors.nextRunDate?.message}>
          <DatePicker id="recurring-next-run" aria-invalid={!!errors.nextRunDate} {...register('nextRunDate')} />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Category" htmlFor="recurring-category" required error={errors.categoryId?.message}>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <SelectInput
                id="recurring-category"
                placeholder={categories.isPending ? 'Loading…' : 'Choose category'}
                value={field.value === undefined ? '' : String(field.value)}
                onValueChange={(value) => field.onChange(Number(value))}
                options={categoryOptions}
                invalid={!!errors.categoryId}
              />
            )}
          />
        </FormField>
        <FormField label="Payment method" htmlFor="recurring-payment" required error={errors.paymentMethod?.message}>
          <Controller
            control={control}
            name="paymentMethod"
            render={({ field }) => (
              <SelectInput
                id="recurring-payment"
                value={field.value}
                onValueChange={field.onChange}
                options={PAYMENT_METHODS.map((method) => ({ value: method, label: PAYMENT_LABELS[method] }))}
                invalid={!!errors.paymentMethod}
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Frequency" htmlFor="recurring-frequency" required error={errors.frequency?.message}>
        <Controller
          control={control}
          name="frequency"
          render={({ field }) => (
            <SelectInput
              id="recurring-frequency"
              value={field.value}
              onValueChange={field.onChange}
              options={RECURRENCE_FREQUENCIES.map((frequency) => ({
                value: frequency,
                label: FREQUENCY_LABELS[frequency],
              }))}
              invalid={!!errors.frequency}
            />
          )}
        />
      </FormField>

      <FormField label="Merchant" htmlFor="recurring-merchant" error={errors.merchant?.message}>
        <Input id="recurring-merchant" placeholder="e.g. Netflix" aria-invalid={!!errors.merchant} {...register('merchant')} />
      </FormField>
      <FormField label="Description" htmlFor="recurring-description" error={errors.description?.message}>
        <Textarea id="recurring-description" rows={2} aria-invalid={!!errors.description} {...register('description')} />
      </FormField>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>
          {recurring ? 'Save changes' : 'Create rule'}
        </Button>
      </DialogFooter>
    </form>
  );
}

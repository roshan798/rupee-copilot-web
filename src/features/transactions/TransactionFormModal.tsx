import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PAYMENT_METHODS, type CategoryType, type ExpenseResponse } from '@/api/types';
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
import { useCreateExpense, useUpdateExpense } from './hooks';
import { PAYMENT_LABELS, transactionSchema, type TransactionFormValues } from './schemas';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: ExpenseResponse;
}

const TYPE_TABS = [
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'INCOME', label: 'Income' },
] as const;

export function TransactionFormModal({ open, onOpenChange, transaction }: Props) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={transaction ? 'Edit transaction' : 'New transaction'}
      description={transaction ? 'Changes apply to your ledger and budgets immediately.' : 'Record money going out or coming in.'}
    >
      <TransactionForm transaction={transaction} onDone={() => onOpenChange(false)} />
    </Modal>
  );
}

function TransactionForm({ transaction, onDone }: { transaction?: ExpenseResponse; onDone: () => void }) {
  const create = useCreateExpense();
  const update = useUpdateExpense();
  const categories = useCategories();

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.categoryType ?? 'EXPENSE',
      amount: transaction?.amount,
      categoryId: transaction?.categoryId,
      paymentMethod: transaction?.paymentMethod ?? 'UPI',
      transactionDate: transaction?.transactionDate ?? todayISO(),
      merchant: transaction?.merchant ?? '',
      description: transaction?.description ?? '',
    },
  });

  const type = watch('type');
  const categoryOptions = (categories.data ?? [])
    .filter((c) => c.type === type)
    .map((c) => ({ value: String(c.id), label: c.name }));

  async function onSubmit(values: TransactionFormValues) {
    try {
      if (transaction) {
        await update.mutateAsync({
          id: transaction.id,
          body: {
            amount: values.amount,
            categoryId: values.categoryId,
            paymentMethod: values.paymentMethod,
            transactionDate: values.transactionDate,
            merchant: values.merchant.trim(),
            description: values.description.trim(),
          },
        });
        notifySuccess('Transaction updated');
      } else {
        await create.mutateAsync({
          amount: values.amount,
          categoryId: values.categoryId,
          paymentMethod: values.paymentMethod,
          transactionDate: values.transactionDate,
          ...(values.merchant.trim() && { merchant: values.merchant.trim() }),
          ...(values.description.trim() && { description: values.description.trim() }),
        });
        notifySuccess('Transaction added');
      }
      onDone();
    } catch (error) {
      handleFormError(error, setError, ['amount', 'categoryId', 'paymentMethod', 'transactionDate', 'merchant', 'description']);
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
              setValue('categoryId', undefined as unknown as number); // category list changes with type
            }}
          />
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Amount" htmlFor="tx-amount" required error={errors.amount?.message}>
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <CurrencyInput id="tx-amount" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!errors.amount} />
            )}
          />
        </FormField>
        <FormField label="Date" htmlFor="tx-date" required error={errors.transactionDate?.message}>
          <DatePicker id="tx-date" aria-invalid={!!errors.transactionDate} {...register('transactionDate')} />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Category" htmlFor="tx-category" required error={errors.categoryId?.message}>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <SelectInput
                id="tx-category"
                placeholder={categories.isPending ? 'Loading…' : 'Choose category'}
                value={field.value === undefined ? '' : String(field.value)}
                onValueChange={(v) => field.onChange(Number(v))}
                options={categoryOptions}
                invalid={!!errors.categoryId}
              />
            )}
          />
        </FormField>
        <FormField label="Payment method" htmlFor="tx-payment" required error={errors.paymentMethod?.message}>
          <Controller
            control={control}
            name="paymentMethod"
            render={({ field }) => (
              <SelectInput
                id="tx-payment"
                value={field.value}
                onValueChange={field.onChange}
                options={PAYMENT_METHODS.map((m) => ({ value: m, label: PAYMENT_LABELS[m] }))}
                invalid={!!errors.paymentMethod}
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Merchant" htmlFor="tx-merchant" error={errors.merchant?.message}>
        <Input id="tx-merchant" placeholder="e.g. Swiggy" aria-invalid={!!errors.merchant} {...register('merchant')} />
      </FormField>
      <FormField label="Note" htmlFor="tx-description" error={errors.description?.message}>
        <Textarea id="tx-description" rows={2} aria-invalid={!!errors.description} {...register('description')} />
      </FormField>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {transaction ? 'Save changes' : 'Add transaction'}
        </Button>
      </DialogFooter>
    </form>
  );
}

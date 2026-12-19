import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CATEGORY_TYPES, type CategoryResponse, type CategoryType } from '@/api/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectInput } from '@/components/ui/select';
import { DialogFooter } from '@/components/ui/dialog';
import { FormField } from '@/components/shared/FormField';
import { Modal } from '@/components/shared/Modal';
import { handleFormError, notifySuccess } from '@/lib/notify';
import { useCreateCategory, useUpdateCategory } from './hooks';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters').max(60, 'Use at most 60 characters'),
  type: z.enum(CATEGORY_TYPES),
});
type FormValues = z.infer<typeof schema>;

const TYPE_OPTIONS = [
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'INCOME', label: 'Income' },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: CategoryResponse;
  defaultType: CategoryType;
}

export function CategoryFormModal({ open, onOpenChange, category, defaultType }: Props) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={category ? 'Edit category' : 'New category'}
      description={category ? 'Rename this category or change its type.' : 'Custom categories are only visible to you.'}
    >
      <CategoryForm category={category} defaultType={defaultType} onDone={() => onOpenChange(false)} />
    </Modal>
  );
}

function CategoryForm({ category, defaultType, onDone }: { category?: CategoryResponse; defaultType: CategoryType; onDone: () => void }) {
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? '', type: category?.type ?? defaultType },
  });

  async function onSubmit(values: FormValues) {
    try {
      if (category) {
        await update.mutateAsync({ id: category.id, body: values });
        notifySuccess('Category updated');
      } else {
        await create.mutateAsync(values);
        notifySuccess('Category created');
      }
      onDone();
    } catch (error) {
      handleFormError(error, setError, ['name', 'type']);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <FormField label="Name" htmlFor="cat-name" required error={errors.name?.message}>
        <Input id="cat-name" autoFocus aria-invalid={!!errors.name} {...register('name')} />
      </FormField>
      <FormField label="Type" htmlFor="cat-type" required error={errors.type?.message}>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SelectInput id="cat-type" value={field.value} onValueChange={field.onChange} options={TYPE_OPTIONS} invalid={!!errors.type} />
          )}
        />
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {category ? 'Save changes' : 'Create category'}
        </Button>
      </DialogFooter>
    </form>
  );
}

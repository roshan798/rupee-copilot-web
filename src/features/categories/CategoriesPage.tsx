import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { CategoryResponse, CategoryType } from '@/api/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { notifySuccess } from '@/lib/notify';
import { CategoryFormModal } from './CategoryFormModal';
import { useCategories, useDeleteCategory } from './hooks';

const TYPE_TABS = [
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'INCOME', label: 'Income' },
] as const;

export function CategoriesPage() {
  const [type, setType] = useState<CategoryType>('EXPENSE');
  const [editing, setEditing] = useState<CategoryResponse | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<CategoryResponse | null>(null);

  const query = useCategories(type);
  const remove = useDeleteCategory();

  const defaults = query.data?.filter((c) => c.isSystemDefault) ?? [];
  const custom = query.data?.filter((c) => !c.isSystemDefault) ?? [];

  function openCreate() {
    setEditing(undefined);
    setFormOpen(true);
  }
  function openEdit(c: CategoryResponse) {
    setEditing(c);
    setFormOpen(true);
  }

  return (
    <>
      <PageHeader
        title="Categories"
        description="System defaults are shared by everyone. Add your own to organise spending the way you think about it."
        actions={
          <>
            <SegmentedControl label="Category type" value={type} onChange={setType} options={TYPE_TABS} />
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New category
            </Button>
          </>
        }
      />

      {query.isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : query.isError ? (
        <Card>
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Your categories</CardTitle>
              <CardDescription>Created by you — editable and removable.</CardDescription>
            </CardHeader>
            <CardContent>
              {custom.length === 0 ? (
                <EmptyState
                  title="No custom categories yet"
                  description={`Add one for anything the defaults don't cover.`}
                  action={
                    <Button size="sm" onClick={openCreate}>
                      <Plus className="h-4 w-4" /> New category
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y">
                  {custom.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-2 py-2.5">
                      <span className="truncate font-medium">{c.name}</span>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Edit ${c.name}`} onClick={() => openEdit(c)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System defaults</CardTitle>
              <CardDescription>Built in and read-only.</CardDescription>
            </CardHeader>
            <CardContent>
              {defaults.length === 0 ? (
                <EmptyState title="No default categories" />
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {defaults.map((c) => (
                    <li key={c.id}>
                      <Badge variant="secondary" className="px-3 py-1 text-sm font-normal">
                        {c.name}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <CategoryFormModal
        key={editing?.id ?? 'new'}
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
        defaultType={type}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        destructive
        title={`Delete "${deleting?.name ?? ''}"?`}
        description="This can't be undone. Categories that are still used by transactions or budgets may not be deletable."
        confirmLabel="Delete category"
        onConfirm={async () => {
          if (!deleting) return;
          await remove.mutateAsync(deleting.id);
          notifySuccess('Category deleted');
        }}
      />
    </>
  );
}

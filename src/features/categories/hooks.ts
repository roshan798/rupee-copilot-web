import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '@/api/endpoints/categories';
import { qk } from '@/api/queryKeys';
import type { CategoryType, CreateCategoryRequest, UpdateCategoryRequest } from '@/api/types';

export function useCategories(type?: CategoryType) {
  return useQuery({
    queryKey: qk.categories(type),
    queryFn: () => categoriesApi.list(type),
    staleTime: 5 * 60_000,
  });
}

function useInvalidateCategoryDependents() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ['categories'] }),
      // names appear in ledger rows, budgets and analytics
      qc.invalidateQueries({ queryKey: qk.expenses.all }),
      qc.invalidateQueries({ queryKey: qk.budgets.all }),
      qc.invalidateQueries({ queryKey: qk.analytics.all }),
      qc.invalidateQueries({ queryKey: qk.recurring.all }),
    ]);
}

export function useCreateCategory() {
  const invalidate = useInvalidateCategoryDependents();
  return useMutation({
    mutationFn: (body: CreateCategoryRequest) => categoriesApi.create(body),
    onSuccess: invalidate,
  });
}

export function useUpdateCategory() {
  const invalidate = useInvalidateCategoryDependents();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateCategoryRequest }) => categoriesApi.update(id, body),
    onSuccess: invalidate,
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidateCategoryDependents();
  return useMutation({
    mutationFn: (id: number) => categoriesApi.remove(id),
    onSuccess: invalidate,
  });
}

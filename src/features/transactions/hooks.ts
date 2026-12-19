import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { expensesApi } from '@/api/endpoints/expenses';
import { qk } from '@/api/queryKeys';
import type {
  CategoryType,
  CreateExpenseRequest,
  ExpenseListParams,
  ExpenseResponse,
  UpdateExpenseRequest,
} from '@/api/types';

export function useExpenses(params: ExpenseListParams) {
  return useQuery({
    queryKey: qk.expenses.list(params),
    queryFn: () => expensesApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useExpense(id: number | null, initial?: ExpenseResponse) {
  return useQuery({
    queryKey: qk.expenses.detail(id ?? -1),
    queryFn: () => expensesApi.getById(id as number),
    enabled: id !== null,
    placeholderData: initial,
  });
}

export function usePeriodTotal(type: CategoryType, startDate: string | undefined, endDate: string | undefined) {
  return useQuery({
    queryKey: qk.expenses.total(type, startDate ?? '', endDate ?? ''),
    queryFn: () => expensesApi.totalByType({ type, startDate: startDate as string, endDate: endDate as string }),
    enabled: Boolean(startDate && endDate),
  });
}

/** Every ledger mutation changes totals, budgets and analytics too. */
function useInvalidateLedger() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: qk.expenses.all }),
      qc.invalidateQueries({ queryKey: qk.budgets.all }),
      qc.invalidateQueries({ queryKey: qk.analytics.all }),
    ]);
}

export function useCreateExpense() {
  const invalidate = useInvalidateLedger();
  return useMutation({ mutationFn: (b: CreateExpenseRequest) => expensesApi.create(b), onSuccess: invalidate });
}

export function useUpdateExpense() {
  const invalidate = useInvalidateLedger();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateExpenseRequest }) => expensesApi.update(id, body),
    onSuccess: invalidate,
  });
}

export function useDeleteExpense() {
  const invalidate = useInvalidateLedger();
  return useMutation({ mutationFn: (id: number) => expensesApi.remove(id), onSuccess: invalidate });
}

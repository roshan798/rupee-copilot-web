import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetsApi } from '@/api/endpoints/budgets';
import { qk } from '@/api/queryKeys';
import type { SetBudgetRequest } from '@/api/types';

export function useBudgetStatus(month: number, year: number) {
  return useQuery({ queryKey: qk.budgets.status(month, year), queryFn: () => budgetsApi.status(month, year) });
}

export function useSetBudget() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SetBudgetRequest) => budgetsApi.setOrUpdate(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.budgets.all }),
  });
}

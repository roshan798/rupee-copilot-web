import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { recurringApi } from '@/api/endpoints/recurring';
import { qk } from '@/api/queryKeys';
import type { CreateRecurringRequest, UpdateRecurringRequest } from '@/api/types';

export function useRecurring() {
  return useQuery({
    queryKey: qk.recurring.list,
    queryFn: recurringApi.list,
  });
}

function useInvalidateRecurring() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: qk.recurring.all });
}

export function useCreateRecurring() {
  const invalidate = useInvalidateRecurring();
  return useMutation({
    mutationFn: (body: CreateRecurringRequest) => recurringApi.create(body),
    onSuccess: invalidate,
  });
}

export function useUpdateRecurring() {
  const invalidate = useInvalidateRecurring();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateRecurringRequest }) => recurringApi.update(id, body),
    onSuccess: invalidate,
  });
}

export function useDeleteRecurring() {
  const invalidate = useInvalidateRecurring();
  return useMutation({
    mutationFn: (id: number) => recurringApi.remove(id),
    onSuccess: invalidate,
  });
}

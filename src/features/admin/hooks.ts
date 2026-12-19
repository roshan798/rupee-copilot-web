import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/endpoints/users';
import { qk } from '@/api/queryKeys';
import type { AccountStatus, PageParams, UserResponse } from '@/api/types';

export function useUsers(params: PageParams) {
  return useQuery({ queryKey: qk.users.list(params), queryFn: () => usersApi.list(params), placeholderData: keepPreviousData });
}

export function useUser(id: number | null, initial?: UserResponse) {
  return useQuery({
    queryKey: qk.users.detail(id ?? -1),
    queryFn: () => usersApi.getById(id as number),
    enabled: id !== null,
    placeholderData: initial,
  });
}

export function useUpdateUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AccountStatus }) => usersApi.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.users.all }),
  });
}

export function useHardDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => usersApi.hardDelete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.users.all }),
  });
}

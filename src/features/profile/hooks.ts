import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/endpoints/users';
import { qk } from '@/api/queryKeys';
import type { ChangePasswordRequest, UpdateUserProfileRequest } from '@/api/types';

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateUserProfileRequest) => usersApi.updateMe(body),
    onSuccess: (user) => qc.setQueryData(qk.me, user),
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: (body: ChangePasswordRequest) => usersApi.changePassword(body) });
}

export function useDeactivateAccount() {
  return useMutation({ mutationFn: () => usersApi.deactivateMe() });
}

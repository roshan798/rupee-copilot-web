import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { copilotApi } from '@/api/endpoints/copilot';
import { qk } from '@/api/queryKeys';
import type { CopilotAskRequest } from '@/api/types';

export function useAskCopilot() {
  return useMutation({
    mutationFn: (body: CopilotAskRequest) => copilotApi.ask(body),
  });
}

export function useCopilotMessages(conversationId: string | null) {
  return useQuery({
    queryKey: qk.copilot.messages(conversationId ?? ''),
    queryFn: () => {
      if (conversationId === null) {
        throw new Error('A conversation ID is required to load conversation messages.');
      }
      return copilotApi.messages(conversationId);
    },
    enabled: conversationId !== null,
    retry: false,
  });
}

export function useConfirmCopilotAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (actionId: string) => copilotApi.confirmAction(actionId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.expenses.all }),
        queryClient.invalidateQueries({ queryKey: qk.budgets.all }),
        queryClient.invalidateQueries({ queryKey: qk.analytics.all }),
      ]);
    },
  });
}

export function useCancelCopilotAction() {
  return useMutation({
    mutationFn: (actionId: string) => copilotApi.cancelAction(actionId),
  });
}

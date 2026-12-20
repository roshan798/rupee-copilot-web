import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { copilotApi } from '@/api/endpoints/copilot';
import { qk } from '@/api/queryKeys';
import type { CopilotAskRequest } from '@/api/types';

export function useAskCopilot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CopilotAskRequest) => copilotApi.ask(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.copilot.conversations }),
  });
}

export function useCopilotConversations() {
  return useQuery({
    queryKey: qk.copilot.conversations,
    queryFn: copilotApi.conversations,
    retry: false,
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

export function useDeleteCopilotConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) => copilotApi.deleteConversation(conversationId),
    onSuccess: async (_data, conversationId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.copilot.conversations }),
        queryClient.removeQueries({ queryKey: qk.copilot.messages(conversationId) }),
      ]);
    },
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

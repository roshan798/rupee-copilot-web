import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { notificationsApi } from '@/api/endpoints/notifications';
import { qk } from '@/api/queryKeys';
import type { NotificationItem, NotificationUnreadCount } from '@/api/types';
import { notifyError } from '@/lib/notify';

interface NotificationMutationContext {
  lists: Array<[QueryKey, NotificationItem[] | undefined]>;
  unreadCount: NotificationUnreadCount | undefined;
}

export function useNotifications(unreadOnly: boolean, enabled: boolean) {
  return useQuery({
    queryKey: qk.notifications.list(unreadOnly),
    queryFn: () => notificationsApi.list(unreadOnly),
    enabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useNotificationUnreadCount() {
  return useQuery({
    queryKey: qk.notifications.unreadCount,
    queryFn: notificationsApi.unreadCount,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationsApi.markRead(id),
    onMutate: async (id): Promise<NotificationMutationContext> => {
      await queryClient.cancelQueries({ queryKey: qk.notifications.lists });
      await queryClient.cancelQueries({ queryKey: qk.notifications.unreadCount });
      const lists = queryClient.getQueriesData<NotificationItem[]>({ queryKey: qk.notifications.lists });
      const unreadCount = queryClient.getQueryData<NotificationUnreadCount>(qk.notifications.unreadCount);

      lists.forEach(([key, items]) => {
        if (items) queryClient.setQueryData(key, items.map((item) => (item.id === id ? { ...item, read: true } : item)));
      });
      if (unreadCount) {
        queryClient.setQueryData(qk.notifications.unreadCount, {
          unreadCount: Math.max(0, unreadCount.unreadCount - 1),
        });
      }

      return { lists, unreadCount };
    },
    onError: (error, _id, context) => {
      context?.lists.forEach(([key, items]) => queryClient.setQueryData(key, items));
      if (context?.unreadCount) queryClient.setQueryData(qk.notifications.unreadCount, context.unreadCount);
      notifyError(error);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: qk.notifications.lists });
      await queryClient.invalidateQueries({ queryKey: qk.notifications.unreadCount });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onMutate: async (): Promise<NotificationMutationContext> => {
      await queryClient.cancelQueries({ queryKey: qk.notifications.lists });
      await queryClient.cancelQueries({ queryKey: qk.notifications.unreadCount });
      const lists = queryClient.getQueriesData<NotificationItem[]>({ queryKey: qk.notifications.lists });
      const unreadCount = queryClient.getQueryData<NotificationUnreadCount>(qk.notifications.unreadCount);

      lists.forEach(([key, items]) => {
        if (items) queryClient.setQueryData(key, items.map((item) => ({ ...item, read: true })));
      });
      queryClient.setQueryData(qk.notifications.unreadCount, { unreadCount: 0 });

      return { lists, unreadCount };
    },
    onError: (error, _variables, context) => {
      context?.lists.forEach(([key, items]) => queryClient.setQueryData(key, items));
      if (context?.unreadCount) queryClient.setQueryData(qk.notifications.unreadCount, context.unreadCount);
      notifyError(error);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: qk.notifications.lists });
      await queryClient.invalidateQueries({ queryKey: qk.notifications.unreadCount });
    },
  });
}

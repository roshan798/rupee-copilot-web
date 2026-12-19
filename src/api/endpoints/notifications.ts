import { requestData } from '../client';
import type { NotificationItem, NotificationUnreadCount } from '../types';

export const notificationsApi = {
  list: (unreadOnly = false) =>
    requestData<NotificationItem[]>({
      url: '/api/v1/notifications',
      method: 'GET',
      params: { unreadOnly },
    }),
  unreadCount: () =>
    requestData<NotificationUnreadCount>({ url: '/api/v1/notifications/unread-count', method: 'GET' }),
  markRead: (id: number) =>
    requestData<NotificationItem>({ url: `/api/v1/notifications/${id}/read`, method: 'PATCH' }),
  markAllRead: () =>
    requestData<void>({ url: '/api/v1/notifications/read-all', method: 'PATCH' }),
};

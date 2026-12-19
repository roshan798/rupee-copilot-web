import { useEffect, useRef, useState } from 'react';
import { Bell, Check, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotificationUnreadCount, useNotifications } from '@/features/notifications/hooks';

function relativeTimestamp(timestamp: string): string {
  const elapsedSeconds = Math.floor((Date.now() - Date.parse(timestamp)) / 1000);
  if (!Number.isFinite(elapsedSeconds)) return 'Recently';
  if (elapsedSeconds < 0) {
    const minutes = Math.ceil(Math.abs(elapsedSeconds) / 60);
    return minutes < 60 ? `in ${Math.max(1, minutes)}m` : `in ${Math.ceil(minutes / 60)}h`;
  }
  if (elapsedSeconds < 60) return 'just now';
  if (elapsedSeconds < 3600) return `${Math.floor(elapsedSeconds / 60)}m ago`;
  if (elapsedSeconds < 86400) return `${Math.floor(elapsedSeconds / 3600)}h ago`;
  return `${Math.floor(elapsedSeconds / 86400)}d ago`;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const unreadCountQuery = useNotificationUnreadCount();
  const notificationsQuery = useNotifications(unreadOnly, open);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const unreadCount = unreadCountQuery.data?.unreadCount ?? 0;
  const notifications = [...(notificationsQuery.data ?? [])].sort(
    (left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt),
  );

  useEffect(() => {
    if (!open) return;

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-controls="notification-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-destructive-foreground">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <section
          id="notification-panel"
          aria-label="Notifications"
          className="fixed inset-x-3 top-16 z-50 flex max-h-[min(34rem,calc(100vh-5rem))] flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[min(24rem,calc(100vw-2rem))]"
        >
          <div className="border-b p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Notifications</h2>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                disabled={unreadCount === 0 || markAllRead.isPending}
                onClick={() => markAllRead.mutate()}
              >
                <Check className="h-3.5 w-3.5" /> Mark all as read
              </Button>
            </div>
            <div className="mt-3 flex gap-1" role="group" aria-label="Notification filter">
              {[{ label: 'All', value: false }, { label: 'Unread', value: true }].map((filter) => (
                <Button
                  key={filter.label}
                  type="button"
                  size="sm"
                  variant={unreadOnly === filter.value ? 'secondary' : 'ghost'}
                  aria-pressed={unreadOnly === filter.value}
                  onClick={() => setUnreadOnly(filter.value)}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="min-h-32 overflow-y-auto">
            {notificationsQuery.isPending ? (
              <div className="space-y-3 p-4" role="status" aria-label="Loading notifications">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                ))}
              </div>
            ) : notificationsQuery.isError && !notificationsQuery.data ? (
              <ErrorState error={notificationsQuery.error} onRetry={() => void notificationsQuery.refetch()} />
            ) : notifications.length === 0 ? (
              <EmptyState
                title={unreadOnly ? "You're all caught up" : 'No notifications yet'}
                icon={<Bell />}
              />
            ) : (
              <ul>
                {notifications.map((notification) => (
                  <li key={notification.id} className="border-b last:border-b-0">
                    <button
                      type="button"
                      className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                        notification.read ? '' : 'bg-primary/5'
                      }`}
                      onClick={() => {
                        if (!notification.read) markRead.mutate(notification.id);
                      }}
                    >
                      <span className="mt-1.5 w-3 shrink-0 text-primary" aria-hidden>
                        {notification.read ? null : <Circle className="h-2.5 w-2.5 fill-current" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="font-medium">{notification.title}</span>
                          <time
                            className="shrink-0 pt-0.5 text-xs text-muted-foreground"
                            dateTime={notification.createdAt}
                          >
                            {relativeTimestamp(notification.createdAt)}
                          </time>
                        </span>
                        <span className="mt-1 block whitespace-normal text-sm text-muted-foreground">
                          {notification.message}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

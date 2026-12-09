'use client';

import { AlertCircle, Bell, CheckCheck, Eye, Gem, HeartHandshake, UserPlus, UserX, type LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '../../../features/notifications/data/api/notificationsApi';
import type { AppNotification, NotificationType } from '../../../features/notifications/domain/entities/AppNotification';
import { useSubscriptionPrompt } from '../../../features/subscription/presentation/context/SubscriptionPromptContext';
import { Button } from '../../../shared/components';
import { EmptyState, ErrorState } from '../../../shared/components/EmptyState';
import { Skeleton } from '../../../shared/components/Skeleton';
import { cn } from '../../../shared/utils/cn';
import { formatRelativeTime } from '../../../shared/utils/formatRelativeTime';

const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  requestReceived: UserPlus,
  requestAccepted: HeartHandshake,
  requestDeclined: UserX,
  profileViewed: Eye,
  paymentApproved: Gem,
  paymentRejected: AlertCircle,
};

export default function NotificationsPage() {
  const router = useRouter();
  const { openCheckout } = useSubscriptionPrompt();
  const { data, isLoading, error, refetch } = useGetNotificationsQuery();
  const [fetchOlder, { isFetching: isLoadingOlder }] = useLazyGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead, { isLoading: isMarkingAll }] = useMarkAllNotificationsReadMutation();
  const [older, setOlder] = useState<AppNotification[]>([]);
  const [olderHasMore, setOlderHasMore] = useState<boolean | null>(null);

  const items = useMemo(() => {
    const latest = data?.items ?? [];
    const latestIds = new Set(latest.map((n) => n.id));
    return [...latest, ...older.filter((n) => !latestIds.has(n.id))];
  }, [data?.items, older]);
  const hasMore = olderHasMore ?? data?.hasMore ?? false;

  const loadOlder = async () => {
    const last = items[items.length - 1];
    if (!last) return;
    try {
      const page = await fetchOlder({ before: last.id }).unwrap();
      setOlder((current) => [...current, ...page.items]);
      setOlderHasMore(page.hasMore);
    } catch {
      // The button stays, so the member can try again.
    }
  };

  const open = (notification: AppNotification) => {
    if (!notification.isRead) {
      markRead(notification.id);
      setOlder((current) => current.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n)));
    }
    // A new request is answered from the requests list; everything else is about a profile.
    // Payment updates open checkout: the active membership, or why a slip was rejected.
    if (notification.type === 'paymentApproved' || notification.type === 'paymentRejected') openCheckout();
    else if (notification.type === 'requestReceived') router.push('/requests');
    else if (notification.relatedProfileId) router.push(`/profiles/${notification.relatedProfileId}`);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-ink-muted">Requests, responses and who viewed your profile.</p>
        </div>
        {!!data?.unreadCount && (
          <Button
            size="sm"
            variant="secondary"
            loading={isMarkingAll}
            onClick={() => {
              markAllRead();
              setOlder((current) => current.map((n) => ({ ...n, isRead: true })));
            }}
          >
            <CheckCheck size={15} /> Mark all as read
          </Button>
        )}
      </div>

      {error ? (
        <ErrorState message="We couldn't load your notifications." onRetry={refetch} />
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-18 w-full rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell size={22} />}
          title="No notifications yet"
          description="You'll hear here when someone sends you a request, responds to yours, or views your profile."
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((n) => {
            const Icon = TYPE_ICON[n.type] ?? Bell;
            return (
              <button
                key={n.id}
                onClick={() => open(n)}
                className={cn(
                  'flex items-start gap-4 rounded-2xl border p-4 text-left shadow-card transition-colors hover:border-primary-dark',
                  n.isRead ? 'border-border bg-surface' : 'border-primary/50 bg-primary-tint'
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    n.type === 'requestDeclined' || n.type === 'paymentRejected' ? 'bg-danger-tint text-danger' : 'bg-surface text-primary-dark'
                  )}
                >
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className={cn('truncate text-sm text-ink', !n.isRead && 'font-semibold')}>{n.title}</span>
                    <span className="shrink-0 text-xs text-ink-faint">{formatRelativeTime(n.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-muted">{n.body}</span>
                </span>
                {!n.isRead && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-primary-dark" aria-label="Unread" />}
              </button>
            );
          })}
          {hasMore && (
            <button
              onClick={loadOlder}
              disabled={isLoadingOlder}
              className="self-center rounded-full px-4 py-1.5 text-xs font-semibold text-primary-dark hover:bg-primary-tint disabled:opacity-60"
            >
              {isLoadingOlder ? 'Loading…' : 'Load older notifications'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

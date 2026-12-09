'use client';

import { Check, Gem, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useAcceptRequestMutation, useCancelRequestMutation, useDeclineRequestMutation } from '../../../profile/data/api/profileApi';
import { useSubscriptionPrompt } from '../../../subscription/presentation/context/SubscriptionPromptContext';
import { Avatar, Badge, Button } from '../../../../shared/components';
import { formatRelativeTime } from '../../../../shared/utils/formatRelativeTime';
import type { ConnectionRequest, ConnectionRequestStatus } from '../../domain/entities/ConnectionRequest';

const STATUS_LABEL: Record<ConnectionRequestStatus, string> = {
  sent: 'Sent',
  pending: 'Pending',
  accepted: 'Connected',
  declined: 'Declined',
  blocked: 'Blocked',
};

const STATUS_TONE: Record<ConnectionRequestStatus, 'neutral' | 'success' | 'danger'> = {
  sent: 'neutral',
  pending: 'neutral',
  accepted: 'success',
  declined: 'danger',
  blocked: 'danger',
};

export function RequestListItem({ request, direction }: { request: ConnectionRequest; direction: 'received' | 'sent' }) {
  const router = useRouter();
  const [accept, { isLoading: isAccepting }] = useAcceptRequestMutation();
  const [decline, { isLoading: isDeclining }] = useDeclineRequestMutation();
  const [cancel, { isLoading: isCancelling }] = useCancelRequestMutation();
  const { isPaid, promptSubscription } = useSubscriptionPrompt();

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
      <div className="flex items-center gap-4">
        <Link href={`/profiles/${request.profile.id}`} className="flex flex-1 items-center gap-4 min-w-0">
          <Avatar src={request.profile.photo} name={request.profile.name} size={52} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold text-ink">
                {request.profile.name}, {request.profile.age}
              </p>
              {request.profile.isGold && <Badge tone="gold">Gold</Badge>}
            </div>
            <p className="truncate text-sm text-ink-muted">
              {request.profile.city} · {formatRelativeTime(request.createdAt)}
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {/* Only a request still waiting on a response can be acted on; answered ones (kept in
              the list as history) just show their outcome. */}
          {direction === 'received' && request.status === 'pending' ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                loading={isDeclining}
                disabled={isAccepting}
                onClick={() => decline(request.id)}
              >
                <X size={15} /> Decline
              </Button>
              <Button size="sm" loading={isAccepting} disabled={isDeclining} onClick={() => accept(request.id)}>
                <Check size={15} /> Accept
              </Button>
            </>
          ) : direction === 'sent' && request.status === 'sent' ? (
            <Button size="sm" variant="secondary" loading={isCancelling} onClick={() => cancel(request.profile.id)}>
              <X size={15} /> Cancel
            </Button>
          ) : (
            <>
              {/* Accepted, but messaging (and, for the sender, the response itself) needs Gold. */}
              {request.status === 'accepted' &&
                (isPaid ? (
                  <Button size="sm" variant="secondary" onClick={() => router.push(`/messages/${request.profile.id}`)}>
                    <MessageCircle size={15} /> Message
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => promptSubscription(direction === 'sent' ? 'requestSent' : 'messaging')}>
                    <Gem size={15} /> {direction === 'sent' ? 'Subscribe to view the response' : 'Subscribe to message'}
                  </Button>
                ))}
              <Badge tone={STATUS_TONE[request.status]}>{STATUS_LABEL[request.status]}</Badge>
            </>
          )}
        </div>
      </div>
      {direction === 'received' && request.status === 'pending' && (
        <p className="rounded-xl bg-surface-sunken px-4 py-3 text-sm text-ink-muted italic">“{request.message}”</p>
      )}
    </div>
  );
}

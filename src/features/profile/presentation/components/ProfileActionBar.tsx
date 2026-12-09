'use client';

import { Heart, Lock, MessageCircle, Send, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useCancelRequestMutation, useSendRequestMutation, useToggleFavouriteMutation } from '../../data/api/profileApi';
import { useAuthGate } from '../../../auth/presentation/context/AuthGateContext';
import { useSubscriptionPrompt } from '../../../subscription/presentation/context/SubscriptionPromptContext';
import { Button } from '../../../../shared/components';
import { cn } from '../../../../shared/utils/cn';
import type { Profile } from '../../domain/entities/Profile';
import { useProfileGate } from '../context/ProfileGateContext';

export function ProfileActionBar({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { requireAuth } = useAuthGate();
  const { requireProfile } = useProfileGate();
  const [sendRequest, { isLoading: isSending }] = useSendRequestMutation();
  const [cancelRequest, { isLoading: isCancelling }] = useCancelRequestMutation();
  const [toggleFavourite, { isLoading: isFavouriting }] = useToggleFavouriteMutation();
  const { isPaid, promptSubscription } = useSubscriptionPrompt();

  // A free member is shown the subscription pop-up right after a successful send (use cases
  // 3 and 4): the request is pending, but seeing the response and talking needs Gold.
  const handleSendRequest = () =>
    requireAuth(() =>
      requireProfile(() =>
        sendRequest(profile.id)
          .unwrap()
          .then(() => {
            if (!isPaid) promptSubscription('requestSent');
          })
          .catch(() => {
            // The button stays as it was; the profile refetch shows the real state.
          })
      )
    );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {profile.relationshipStatus === 'none' && (
        <Button loading={isSending} onClick={handleSendRequest}>
          <Send size={16} /> Send Request
        </Button>
      )}
      {profile.relationshipStatus === 'declined' && (
        // Either they declined us (two re-requests are allowed; a third decline blocks it) or we
        // declined them and changed our mind (the backend then completes the match).
        <Button loading={isSending} onClick={handleSendRequest}>
          <Send size={16} /> Send Request
        </Button>
      )}
      {profile.relationshipStatus === 'blocked' && (
        <p className="text-sm text-ink-muted">This profile has declined your requests.</p>
      )}
      {profile.relationshipStatus === 'sent' && (
        <Button variant="secondary" loading={isCancelling} onClick={() => cancelRequest(profile.id)}>
          <X size={16} /> Cancel Request
        </Button>
      )}
      {profile.relationshipStatus === 'pending' && (
        <Button variant="secondary" onClick={() => router.push('/requests')}>
          Respond to Request
        </Button>
      )}
      {(profile.relationshipStatus === 'accepted' || profile.relationshipStatus === 'connected') &&
        (profile.access.messaging === 'subscriptionRequired' ? (
          <Button onClick={() => promptSubscription('messaging')}>
            <Lock size={16} /> Subscribe to message
          </Button>
        ) : (
          <Button onClick={() => router.push(`/messages/${profile.id}`)}>
            <MessageCircle size={16} /> Message
          </Button>
        ))}

      <Button
        variant="secondary"
        loading={isFavouriting}
        onClick={() => requireAuth(() => requireProfile(() => toggleFavourite(profile.id)))}
        aria-pressed={profile.isFavourite}
      >
        <Heart size={16} className={cn(profile.isFavourite && 'fill-danger text-danger')} />
        {profile.isFavourite ? 'Saved' : 'Save'}
      </Button>
    </div>
  );
}

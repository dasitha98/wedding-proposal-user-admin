'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '../../../auth/presentation/hooks/useAuth';
import { useGetMyProfileQuery } from '../../../profile/data/api/profileApi';
import { SubscriptionPromoModal, type SubscriptionPromptReason } from '../components/SubscriptionPromoModal';

interface SubscriptionPromptValue {
  /** The signed-in member holds a paid (Gold) membership. False for guests. */
  isPaid: boolean;
  /** False while the signed-in member's own profile (which carries isPaid) is still loading. */
  isPaidKnown: boolean;
  /** Opens the "go Gold" pop-up. */
  promptSubscription: (reason: SubscriptionPromptReason) => void;
}

const SubscriptionPromptContext = createContext<SubscriptionPromptValue | null>(null);

/** One shared subscription pop-up for the member app, so every locked feature opens the same one. */
export function SubscriptionPromptProvider({ children }: { children: ReactNode }) {
  const { isSignedIn } = useAuth();
  const { data: myProfile } = useGetMyProfileQuery(undefined, { skip: !isSignedIn });
  const [reason, setReason] = useState<SubscriptionPromptReason | null>(null);

  const promptSubscription = useCallback((next: SubscriptionPromptReason) => setReason(next), []);
  const close = useCallback(() => setReason(null), []);

  const isPaidKnown = !isSignedIn || myProfile !== undefined;
  const value = useMemo(
    () => ({ isPaid: isSignedIn && (myProfile?.isGold ?? false), isPaidKnown, promptSubscription }),
    [isSignedIn, myProfile?.isGold, isPaidKnown, promptSubscription]
  );

  return (
    <SubscriptionPromptContext.Provider value={value}>
      {children}
      {reason && (
        <SubscriptionPromoModal
          reason={reason}
          isSriLanka={myProfile?.residency.country === 'Sri Lanka'}
          onClose={close}
        />
      )}
    </SubscriptionPromptContext.Provider>
  );
}

export function useSubscriptionPrompt(): SubscriptionPromptValue {
  const value = useContext(SubscriptionPromptContext);
  if (!value) throw new Error('useSubscriptionPrompt must be used inside SubscriptionPromptProvider');
  return value;
}

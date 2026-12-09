'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '../../../auth/presentation/hooks/useAuth';
import { useGetMyProfileQuery } from '../../../profile/data/api/profileApi';
import { CheckoutModal } from '../components/checkout/CheckoutModal';
import { SubscriptionPromoModal, type SubscriptionPromptReason } from '../components/SubscriptionPromoModal';

interface SubscriptionPromptValue {
  /** The signed-in member holds a paid (Gold) membership. False for guests. */
  isPaid: boolean;
  /** False while the signed-in member's own profile (which carries isPaid) is still loading. */
  isPaidKnown: boolean;
  /** Opens the "go Gold" pop-up; "Subscribe Now" continues to checkout. */
  promptSubscription: (reason: SubscriptionPromptReason) => void;
  /** Opens checkout directly (sidebar, payment notifications). It resumes a payment in
   * progress, or shows the active membership. */
  openCheckout: () => void;
}

const SubscriptionPromptContext = createContext<SubscriptionPromptValue | null>(null);

type Open = { kind: 'promo'; reason: SubscriptionPromptReason } | { kind: 'checkout' } | null;

/** One shared subscription flow for the member app, so every locked feature opens the same one. */
export function SubscriptionPromptProvider({ children }: { children: ReactNode }) {
  const { isSignedIn } = useAuth();
  const { data: myProfile } = useGetMyProfileQuery(undefined, { skip: !isSignedIn });
  const [open, setOpen] = useState<Open>(null);

  const promptSubscription = useCallback((reason: SubscriptionPromptReason) => setOpen({ kind: 'promo', reason }), []);
  const openCheckout = useCallback(() => setOpen({ kind: 'checkout' }), []);
  const close = useCallback(() => setOpen(null), []);

  const isPaidKnown = !isSignedIn || myProfile !== undefined;
  const value = useMemo(
    () => ({ isPaid: isSignedIn && (myProfile?.isGold ?? false), isPaidKnown, promptSubscription, openCheckout }),
    [isSignedIn, myProfile?.isGold, isPaidKnown, promptSubscription, openCheckout]
  );

  return (
    <SubscriptionPromptContext.Provider value={value}>
      {children}
      {open?.kind === 'promo' && <SubscriptionPromoModal reason={open.reason} onSubscribe={openCheckout} onClose={close} />}
      {open?.kind === 'checkout' && isSignedIn && <CheckoutModal onClose={close} />}
    </SubscriptionPromptContext.Provider>
  );
}

export function useSubscriptionPrompt(): SubscriptionPromptValue {
  const value = useContext(SubscriptionPromptContext);
  if (!value) throw new Error('useSubscriptionPrompt must be used inside SubscriptionPromptProvider');
  return value;
}

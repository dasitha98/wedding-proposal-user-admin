'use client';

import { EyeOff, Gem, Lock, Users } from 'lucide-react';

import type { AccessState } from '../../../profile/domain/entities/Profile';
import { Button } from '../../../../shared/components';
import { useSubscriptionPrompt } from '../context/SubscriptionPromptContext';

export type LockedItem = 'details' | 'photos' | 'contact' | 'messaging';

const MESSAGES: Record<Exclude<AccessState, 'unlocked'>, Record<LockedItem, string>> = {
  subscriptionRequired: {
    details: 'Subscribe to see family, lifestyle and assets details.',
    photos: 'Subscribe to see private photos.',
    contact: 'Subscribe to see the contact number.',
    messaging: 'Subscribe to read and send messages.',
  },
  connectionRequired: {
    details: 'Family and lifestyle details become visible once you are connected.',
    photos: 'Private photos become visible once you are connected.',
    contact: 'The contact number becomes visible once you are connected.',
    messaging: 'You can message once you are connected.',
  },
  notShared: {
    details: 'This member hasn’t shared these details.',
    photos: 'This member hasn’t shared these photos.',
    contact: 'This member hasn’t shared a contact number.',
    messaging: 'Messaging isn’t available.',
  },
};

/**
 * Stands in for a part of a profile the viewer can't see. It says why, and offers to
 * subscribe when subscribing is what unlocks it.
 */
export function LockedContentCard({ state, item }: { state: Exclude<AccessState, 'unlocked'>; item: LockedItem }) {
  const { promptSubscription } = useSubscriptionPrompt();
  const Icon = state === 'subscriptionRequired' ? Lock : state === 'connectionRequired' ? Users : EyeOff;

  return (
    <div className="relative overflow-hidden rounded-xl border border-dashed border-border-strong bg-surface-sunken px-4 py-5">
      {/* Placeholder rows, blurred, so the card reads as "there is something here". */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2.5 px-4 opacity-50 blur-[3px]">
        <div className="h-3 w-3/4 rounded bg-border-strong" />
        <div className="h-3 w-1/2 rounded bg-border-strong" />
        <div className="h-3 w-2/3 rounded bg-border-strong" />
      </div>
      <div className="relative flex flex-col items-center gap-3 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface shadow-card">
          <Icon size={18} className={state === 'subscriptionRequired' ? 'text-primary-dark' : 'text-ink-muted'} />
        </span>
        <p className="max-w-xs text-sm font-medium text-ink">{MESSAGES[state][item]}</p>
        {state === 'subscriptionRequired' && (
          <Button size="sm" onClick={() => promptSubscription(item === 'messaging' ? 'messaging' : 'lockedContent')}>
            <Gem size={15} /> Subscribe to unlock
          </Button>
        )}
      </div>
    </div>
  );
}

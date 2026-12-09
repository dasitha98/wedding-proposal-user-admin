'use client';

import { ChevronRight, Gem } from 'lucide-react';

import { cn } from '../../../../shared/utils/cn';
import { useSubscriptionPrompt } from '../context/SubscriptionPromptContext';

/**
 * Always-visible way into checkout. "card" sits in the desktop sidebar; "icon" in the phone
 * header. Free members see a gold call to action; Gold members open their membership.
 */
export function GoldMembershipButton({ variant }: { variant: 'card' | 'icon' }) {
  const { isPaid, isPaidKnown, openCheckout } = useSubscriptionPrompt();
  if (!isPaidKnown) return null;

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={openCheckout}
        aria-label={isPaid ? 'My Gold membership' : 'Go Gold'}
        className={cn(
          'rounded-full p-2 transition-colors',
          isPaid ? 'text-primary-dark hover:bg-primary-tint' : 'bg-linear-to-br from-primary-light to-primary text-ink shadow-glow'
        )}
      >
        <Gem size={18} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openCheckout}
      className={cn(
        'group relative mx-3 mb-3 flex items-center gap-3 overflow-hidden rounded-2xl p-3.5 text-left transition-transform hover:-translate-y-0.5',
        isPaid ? 'bg-linear-to-br from-[#262626] to-black text-white' : 'bg-linear-to-br from-primary-light to-primary text-ink shadow-glow'
      )}
    >
      <span className="pointer-events-none absolute -top-8 -right-8 h-20 w-20 rounded-full bg-white/25 blur-xl" />
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
          isPaid ? 'bg-linear-to-br from-primary-light to-primary text-ink' : 'bg-ink text-primary'
        )}
      >
        <Gem size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{isPaid ? 'Gold member' : 'Go Gold'}</span>
        <span className={cn('block text-xs', isPaid ? 'text-white/60' : 'text-ink/70')}>
          {isPaid ? 'View your membership' : 'Unlock responses & messaging'}
        </span>
      </span>
      <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

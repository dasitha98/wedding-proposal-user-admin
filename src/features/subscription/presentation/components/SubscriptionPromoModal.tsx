'use client';

import { CheckCircle2, Gem, Gift, Images, MailOpen, MessagesSquare, Phone, Sparkles, X, type LucideIcon } from 'lucide-react';

import { Button, Modal } from '../../../../shared/components';
import { useGetPromotionQuery } from '../../data/api/subscriptionApi';
import { claimable, formatOfferDate } from '../../domain/entities/Payment';

/** Where the pop-up was opened from. It picks the headline; the benefits stay the same. */
export type SubscriptionPromptReason = 'requestSent' | 'lockedContent' | 'messaging';

const COPY: Record<SubscriptionPromptReason, { title: string; subtitle: string }> = {
  requestSent: {
    title: 'Don’t miss their answer',
    subtitle: 'Go Gold to see their response and get in touch the moment they accept.',
  },
  lockedContent: {
    title: 'Unlock the full profile',
    subtitle: 'Gold members see everything a connection shares.',
  },
  messaging: {
    title: 'Start the conversation',
    subtitle: 'Gold members can read and send messages to their connections.',
  },
};

const BENEFITS: { icon: LucideIcon; text: string }[] = [
  { icon: MailOpen, text: 'See responses to your requests' },
  { icon: Images, text: 'Unlock full profiles and private photos' },
  { icon: Phone, text: 'View contact details of your connections' },
  { icon: MessagesSquare, text: 'Message the people you connect with' },
  { icon: Sparkles, text: 'Get noticed first with premium matchmaking' },
];

interface SubscriptionPromoModalProps {
  reason: SubscriptionPromptReason;
  /** Continues to checkout (plans, payment method, bank slip). */
  onSubscribe: () => void;
  onClose: () => void;
}

/**
 * The "go Gold" pop-up shown wherever a free member reaches a subscription wall: right after
 * sending a request, on locked profile content, and on locked messaging.
 */
export function SubscriptionPromoModal({ reason, onSubscribe, onClose }: SubscriptionPromoModalProps) {
  const copy = COPY[reason];
  const promotion = claimable(useGetPromotionQuery().data);

  return (
    <Modal open onClose={onClose} className="max-w-md overflow-hidden p-0">
      <div className="relative flex flex-col items-center bg-linear-to-b from-[#1a1a1a] to-black px-6 pt-7 pb-6 text-center text-white">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {reason === 'requestSent' && (
          <div role="status" className="mb-4 flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium">
            <CheckCircle2 size={16} className="text-primary" />
            Request sent successfully
          </div>
        )}

        <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-glow">
          <Gem size={28} className="text-ink" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-semibold">{copy.title}</h2>
        <p className="mt-1.5 text-sm text-white/75">{copy.subtitle}</p>

        {promotion && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-primary-light to-primary px-3.5 py-1.5 text-xs font-extrabold text-ink">
            <Gift size={14} /> Limited offer · Gold is free until {formatOfferDate(promotion.endsAt)}
          </p>
        )}
      </div>

      <ul className="flex flex-col gap-3 px-6 py-5">
        {BENEFITS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm text-ink">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-tint">
              <Icon size={17} className="text-primary-dark" />
            </span>
            {text}
          </li>
        ))}
      </ul>

      <div className="flex flex-col items-center gap-2 border-t border-border px-6 py-4">
        <Button fullWidth onClick={onSubscribe}>
          {promotion ? (
            <>
              <Gift size={16} /> Get Gold free
            </>
          ) : (
            <>
              <Gem size={16} /> Subscribe Now
            </>
          )}
        </Button>
        <button onClick={onClose} className="px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-ink">
          Maybe later
        </button>
      </div>
    </Modal>
  );
}

'use client';

import { CheckCircle2, Gem, Images, MailOpen, MessagesSquare, Phone, Sparkles, X, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

import { Button, Modal } from '../../../../shared/components';
import { cn } from '../../../../shared/utils/cn';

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

// Same plans and prices as the mobile app's plan picker.
const SRI_LANKA_PLANS = [
  { months: 1, price: 2500 },
  { months: 2, price: 4000 },
  { months: 3, price: 6500 },
];
const INTERNATIONAL_PLANS = [
  { months: 1, price: 3500 },
  { months: 2, price: 5999 },
  { months: 3, price: 7999 },
];
const MOST_POPULAR_MONTHS = 2;

function formatPrice(price: number, isSriLanka: boolean) {
  const amount = price.toLocaleString('en-US');
  return isSriLanka ? `Rs. ${amount}` : `$${amount}`;
}

interface SubscriptionPromoModalProps {
  reason: SubscriptionPromptReason;
  isSriLanka: boolean;
  onClose: () => void;
}

/**
 * The "go Gold" pop-up shown wherever a free member reaches a subscription wall: right after
 * sending a request, on locked profile content, and on locked messaging.
 */
export function SubscriptionPromoModal({ reason, isSriLanka, onClose }: SubscriptionPromoModalProps) {
  const [step, setStep] = useState<'promo' | 'plans'>('promo');
  const plans = isSriLanka ? SRI_LANKA_PLANS : INTERNATIONAL_PLANS;
  const [selected, setSelected] = useState(MOST_POPULAR_MONTHS);
  const [showPaymentNote, setShowPaymentNote] = useState(false);
  const copy = COPY[reason];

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

        {reason === 'requestSent' && step === 'promo' && (
          <div role="status" className="mb-4 flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium">
            <CheckCircle2 size={16} className="text-primary" />
            Request sent successfully
          </div>
        )}

        <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-glow">
          <Gem size={28} className="text-ink" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-semibold">{step === 'promo' ? copy.title : 'Choose your plan'}</h2>
        <p className="mt-1.5 text-sm text-white/75">
          {step === 'promo' ? copy.subtitle : 'Upgrade to Gold and get noticed first.'}
        </p>
      </div>

      {step === 'promo' ? (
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
      ) : (
        <div className="flex flex-col gap-2.5 px-6 py-5" role="radiogroup" aria-label="Plans">
          {plans.map((plan) => (
            <button
              key={plan.months}
              role="radio"
              aria-checked={selected === plan.months}
              onClick={() => setSelected(plan.months)}
              className={cn(
                'flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors',
                selected === plan.months ? 'border-primary-dark bg-primary-tint' : 'border-border hover:border-border-strong'
              )}
            >
              <span>
                <span className="flex items-center gap-2 font-semibold text-ink">
                  {plan.months} {plan.months === 1 ? 'Month' : 'Months'}
                  {plan.months === MOST_POPULAR_MONTHS && (
                    <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-white">Most Popular</span>
                  )}
                </span>
                <span className="text-xs text-ink-muted">one-time payment</span>
              </span>
              <span className="font-semibold text-ink">{formatPrice(plan.price, isSriLanka)}</span>
            </button>
          ))}
          {showPaymentNote && (
            <p role="status" className="rounded-xl bg-surface-sunken px-4 py-3 text-sm text-ink-muted">
              Online payment isn’t available yet. Please check back soon.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col items-center gap-2 border-t border-border px-6 py-4">
        {step === 'promo' ? (
          <Button fullWidth onClick={() => setStep('plans')}>
            <Gem size={16} /> Subscribe Now
          </Button>
        ) : (
          <Button fullWidth onClick={() => setShowPaymentNote(true)}>
            Continue
          </Button>
        )}
        <button onClick={onClose} className="px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-ink">
          Maybe later
        </button>
      </div>
    </Modal>
  );
}

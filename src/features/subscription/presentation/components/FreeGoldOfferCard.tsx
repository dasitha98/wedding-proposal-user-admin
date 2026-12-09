import { CalendarDays, CreditCard, FileX, Gift, Sparkles, Zap, type LucideIcon } from 'lucide-react';

import { Button } from '../../../../shared/components';
import { daysUntil, formatOfferDate } from '../../domain/entities/Payment';

const PERKS: { icon: LucideIcon; text: string }[] = [
  { icon: CreditCard, text: 'No payment' },
  { icon: FileX, text: 'No bank slip' },
  { icon: Zap, text: 'Instant access' },
];

interface FreeGoldOfferCardProps {
  /** When the free Gold ends (ISO). */
  endsAt: string;
  isClaiming: boolean;
  onClaim: () => void;
}

/**
 * The launch promotion: a black-and-gold ticket with a floating gift, a light sweep across it,
 * and one button that makes the member Gold for free until the offer's end date.
 */
export function FreeGoldOfferCard({ endsAt, isClaiming, onClaim }: FreeGoldOfferCardProps) {
  const date = formatOfferDate(endsAt);
  const days = daysUntil(endsAt);

  return (
    <section
      aria-labelledby="free-gold-title"
      className="relative overflow-hidden rounded-3xl border border-primary/50 bg-linear-to-br from-[#2e2e2e] to-[#0b0b0b] p-6 text-white shadow-glow"
    >
      {/* Decorative glows and the light sweep. */}
      <span aria-hidden className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-primary/20 blur-2xl" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-primary-light/10 blur-2xl" />
      <span aria-hidden className="offer-shine pointer-events-none absolute inset-y-[-40%] left-0 w-16 rotate-[20deg] bg-white/10" />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-linear-to-r from-primary-light to-primary px-3 py-1 text-[11px] font-black tracking-widest text-ink uppercase">
            <Sparkles size={12} /> Launch offer
          </span>
          <p className="mt-4 text-xs font-extrabold tracking-[0.2em] text-white/65 uppercase">Gold membership</p>
          <h3
            id="free-gold-title"
            className="font-display text-6xl leading-none font-black tracking-wide text-primary drop-shadow-[0_0_18px_rgba(254,196,22,0.45)]"
          >
            FREE
          </h3>
        </div>
        <span className="offer-float flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-[0_0_28px_rgba(254,196,22,0.7)]">
          <Gift size={28} className="text-ink" />
        </span>
      </div>

      <p className="relative mt-3 text-sm text-white/85">
        Every Gold feature, on us, until <strong className="text-white">{date}</strong>.
      </p>
      <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
        <CalendarDays size={14} /> {days} {days === 1 ? 'day' : 'days'} of Gold, free
      </p>

      {/* Ticket tear line. */}
      <div aria-hidden className="relative -mx-6 my-5 flex items-center">
        <span className="-ml-3 h-6 w-6 rounded-full bg-surface" />
        <span className="mx-2 flex-1 border-t-2 border-dashed border-white/20" />
        <span className="-mr-3 h-6 w-6 rounded-full bg-surface" />
      </div>

      <ul className="relative mb-5 flex flex-wrap gap-2">
        {PERKS.map(({ icon: Icon, text }) => (
          <li key={text} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
            <Icon size={14} className="text-primary" /> {text}
          </li>
        ))}
      </ul>

      <Button size="lg" fullWidth loading={isClaiming} onClick={onClaim} className="relative">
        <Gift size={18} /> Claim free Gold
      </Button>
    </section>
  );
}

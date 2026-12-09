import { CalendarDays, Check, Gem, PlusCircle, Sparkles } from 'lucide-react';

import { Button } from '../../../../../shared/components';

interface GoldActiveStepProps {
  /** "success" right after approval; "active" when opening checkout while already Gold. */
  variant: 'success' | 'active';
  paidUntil: string | null;
  onExtend: () => void;
  onDone: () => void;
}

/** The black-and-gold membership card: celebrates a new Gold member, or shows an active one. */
export function GoldActiveStep({ variant, paidUntil, onExtend, onDone }: GoldActiveStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="relative flex flex-col items-center overflow-hidden rounded-3xl bg-linear-to-br from-[#262626] to-black px-6 py-10 text-center text-white">
        <span className="pointer-events-none absolute -top-24 h-64 w-64 rounded-full bg-primary/25 blur-3xl" />
        <span className="relative flex h-20 w-20 animate-fade-in-up items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-glow">
          <Gem size={34} className="text-ink" />
        </span>
        <p className="relative mt-4 text-xs font-extrabold tracking-[0.25em] text-primary uppercase">Gold member</p>
        <h3 className="relative mt-1 font-display text-3xl font-semibold">
          {variant === 'success' ? 'You’re Gold!' : 'Gold is active'}
        </h3>
        {paidUntil && (
          <p className="relative mt-3 flex items-center gap-1.5 rounded-full border border-primary/50 px-3.5 py-1.5 text-sm">
            <CalendarDays size={14} className="text-primary" />
            Valid until {new Date(paidUntil).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        )}
      </div>
      <p className="text-center text-sm text-ink-muted">
        See responses, unlock full profiles and private photos, view contact details and message your connections.
      </p>
      <Button size="lg" fullWidth onClick={onDone}>
        {variant === 'success' ? (
          <>
            <Sparkles size={18} /> Start exploring
          </>
        ) : (
          <>
            <Check size={18} /> Done
          </>
        )}
      </Button>
      <Button variant="secondary" fullWidth onClick={onExtend}>
        <PlusCircle size={16} /> Extend membership
      </Button>
    </div>
  );
}

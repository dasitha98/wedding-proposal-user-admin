import { Check, Gem, ShieldCheck } from 'lucide-react';

import { cn } from '../../../../../shared/utils/cn';
import { formatMoney } from '../../../domain/entities/Payment';
import type { CheckoutStep } from '../../hooks/useCheckoutFlow';

const STAGES = [
  { label: 'Choose a plan', hint: 'Pick how long you want Gold' },
  { label: 'Pay', hint: 'Card or bank transfer' },
  { label: 'Review', hint: 'We confirm and activate Gold' },
] as const;

const STAGE_OF: Partial<Record<CheckoutStep, number>> = { plan: 0, method: 1, bank: 1, review: 2, success: 3, active: 3 };

interface CheckoutAsideProps {
  step: CheckoutStep;
  summary: { months: number; amount: number; currency: string; reference?: string } | null;
}

/** The dark Gold panel beside checkout: where the member is in the flow and what they're buying. */
export function CheckoutAside({ step, summary }: CheckoutAsideProps) {
  const stage = STAGE_OF[step] ?? 0;

  return (
    <aside className="relative flex flex-col gap-6 overflow-hidden bg-linear-to-b from-[#1f1f1f] to-black p-6 text-white md:p-7">
      <div className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-glow">
          <Gem size={20} className="text-ink" />
        </span>
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-primary uppercase">Gold membership</p>
          <p className="font-display text-lg font-semibold">Wedding Proposal</p>
        </div>
      </div>

      <ol className="relative hidden flex-col gap-1 md:flex" aria-label="Checkout progress">
        {STAGES.map((item, index) => {
          const done = index < stage;
          const active = index === stage;
          return (
            <li key={item.label} className="flex gap-3" aria-current={active ? 'step' : undefined}>
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-colors',
                    done && 'border-primary bg-primary text-ink',
                    active && 'border-primary bg-primary/15 text-primary',
                    !done && !active && 'border-white/20 text-white/50'
                  )}
                >
                  {done ? <Check size={14} strokeWidth={3} /> : index + 1}
                </span>
                {index < STAGES.length - 1 && <span className={cn('my-1 h-8 w-0.5', done ? 'bg-primary' : 'bg-white/15')} />}
              </div>
              <div className="pt-0.5">
                <p className={cn('text-sm font-semibold', active || done ? 'text-white' : 'text-white/50')}>{item.label}</p>
                <p className="text-xs text-white/45">{item.hint}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {summary && (
        <div className="relative mt-auto rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <p className="text-xs text-white/55">Gold · {summary.months} {summary.months === 1 ? 'month' : 'months'}</p>
          <p className="font-display text-3xl font-semibold text-primary">{formatMoney(summary.amount, summary.currency)}</p>
          {summary.reference && (
            <p className="mt-2 text-xs text-white/55">
              Reference <span className="font-mono font-semibold tracking-wider text-white">{summary.reference}</span>
            </p>
          )}
        </div>
      )}

      <p className="relative flex items-center gap-2 text-xs text-white/50">
        <ShieldCheck size={14} className="text-primary" /> One-time payment · no automatic renewal
      </p>
    </aside>
  );
}

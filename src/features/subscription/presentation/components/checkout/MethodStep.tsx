import { ArrowLeftRight, ArrowRight, Building2, Check, ChevronRight, Clock, CloudUpload, Lock, Wifi } from 'lucide-react';
import { useState } from 'react';

import { Button } from '../../../../../shared/components';
import { cn } from '../../../../../shared/utils/cn';
import { formatMoney, type PaymentMethod, type PaymentMethodOption, type SubscriptionPlan } from '../../../domain/entities/Payment';

interface MethodStepProps {
  plan: SubscriptionPlan | null;
  methods: PaymentMethodOption[];
  isSubmitting: boolean;
  onContinue: (method: PaymentMethod) => void;
}

/**
 * How to pay. Every method goes through the same checkout; card shows "coming soon" until the
 * backend reports a card provider as available.
 */
export function MethodStep({ plan, methods, isSubmitting, onContinue }: MethodStepProps) {
  const available = (method: PaymentMethod) => methods.some((m) => m.method === method && m.isAvailable);
  const [selected, setSelected] = useState<PaymentMethod | null>(
    available('card') ? 'card' : available('bankTransfer') ? 'bankTransfer' : null
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
        <CardTile available={available('card')} selected={selected === 'card'} onSelect={() => setSelected('card')} />
        <BankTile
          available={available('bankTransfer')}
          selected={selected === 'bankTransfer'}
          onSelect={() => setSelected('bankTransfer')}
        />
      </div>

      <Button size="lg" fullWidth loading={isSubmitting} disabled={!selected} onClick={() => selected && onContinue(selected)}>
        {selected === 'bankTransfer' ? (
          <>
            Continue with bank transfer <ArrowRight size={18} />
          </>
        ) : (
          <>
            <Lock size={16} /> Pay {plan ? formatMoney(plan.price, plan.currency) : ''}
          </>
        )}
      </Button>
    </div>
  );
}

interface TileProps {
  available: boolean;
  selected: boolean;
  onSelect: () => void;
}

/** A black credit card with chip and masked number: reads as "card payment" at a glance. */
function CardTile({ available, selected, onSelect }: TileProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={!available}
      disabled={!available}
      onClick={onSelect}
      className={cn(
        'group relative flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-2xl border-2 bg-linear-to-br from-[#2b2b2b] to-[#0a0a0a] p-5 text-left text-white transition-all duration-200',
        selected ? 'border-primary shadow-glow' : 'border-transparent',
        available ? 'hover:-translate-y-0.5' : 'cursor-not-allowed'
      )}
    >
      <span className="pointer-events-none absolute -right-10 -bottom-16 h-40 w-40 rounded-full bg-primary/15 blur-2xl" />
      <span className="flex items-center gap-3">
        <span className="relative h-7 w-10 overflow-hidden rounded-md bg-linear-to-br from-primary-light to-primary">
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-black/25" />
        </span>
        <Wifi size={20} className="rotate-90 text-white/70" />
        {!available && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-ink uppercase">
            <Clock size={11} /> Coming soon
          </span>
        )}
        {available && selected && <Check size={20} className="ml-auto text-primary" />}
      </span>
      <span className="font-mono text-lg tracking-[0.25em] text-white/85">•••• •••• •••• ••••</span>
      <span className="flex items-end justify-between">
        <span>
          <span className="block text-sm font-semibold">Credit / debit card</span>
          <span className="text-xs text-white/55">Visa · Mastercard · Amex</span>
        </span>
        <span className="flex">
          <span className="h-7 w-7 rounded-full bg-primary/90" />
          <span className="-ml-3 h-7 w-7 rounded-full bg-white/35" />
        </span>
      </span>
      {!available && <span className="absolute inset-0 bg-black/25" aria-hidden />}
    </button>
  );
}

function BankTile({ available, selected, onSelect }: TileProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={!available}
      onClick={onSelect}
      className={cn(
        'relative flex aspect-[1.586] flex-col justify-between rounded-2xl border-2 p-5 text-left transition-all duration-200',
        selected ? 'border-primary bg-primary-tint shadow-glow' : 'border-border bg-surface hover:-translate-y-0.5 hover:border-border-strong',
        !available && 'cursor-not-allowed opacity-60'
      )}
    >
      <span className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-primary-light to-primary shadow-glow">
          <Building2 size={22} className="text-ink" />
        </span>
        <span
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-full border-2',
            selected ? 'border-primary bg-primary' : 'border-border-strong'
          )}
        >
          {selected && <Check size={14} strokeWidth={3} className="text-ink" />}
        </span>
      </span>
      <span>
        <span className="flex items-center gap-2">
          <span className="text-base font-semibold text-ink">Bank transfer</span>
          {available && (
            <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
              Available
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-xs text-ink-muted">Transfer from any bank, then upload your slip</span>
        <span className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-ink">
          <ArrowLeftRight size={12} className="text-primary-dark" /> Transfer
          <ChevronRight size={12} className="text-ink-faint" />
          <CloudUpload size={12} className="text-primary-dark" /> Upload slip
        </span>
      </span>
    </button>
  );
}

import { Check, CloudCheck, ExternalLink, FileText, Gem, Hourglass, Receipt, Search, type LucideIcon } from 'lucide-react';

import { Button } from '../../../../../shared/components';
import { cn } from '../../../../../shared/utils/cn';
import { formatMoney, type Payment } from '../../../domain/entities/Payment';

interface ReviewStepProps {
  payment: Payment;
  isRefreshing: boolean;
  onRefresh: () => void;
  onReplaceSlip: () => void;
  onDone: () => void;
}

const TIMELINE: { icon: LucideIcon; label: string; state: 'done' | 'active' | 'todo' }[] = [
  { icon: Receipt, label: 'Order created', state: 'done' },
  { icon: CloudCheck, label: 'Slip uploaded', state: 'done' },
  { icon: Search, label: 'Checking your payment', state: 'active' },
  { icon: Gem, label: 'Gold activated', state: 'todo' },
];

/** "We've got your slip": a pulsing badge and a timeline showing where the payment is. */
export function ReviewStep({ payment, isRefreshing, onRefresh, onReplaceSlip, onDone }: ReviewStepProps) {
  const isImage = payment.slipContentType?.startsWith('image/') ?? false;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <span className="relative flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary shadow-glow">
            <Hourglass size={32} className="text-ink" />
          </span>
        </span>
        <h3 className="mt-4 font-display text-2xl font-semibold text-ink">Slip received!</h3>
        <p className="mt-1 max-w-md text-sm text-ink-muted">
          Our team is checking your payment. Gold usually activates within a few hours, and we’ll notify you.
        </p>
      </div>

      <ol className="grid gap-3 rounded-2xl bg-surface-sunken p-4 sm:grid-cols-4">
        {TIMELINE.map(({ icon: Icon, label, state }) => (
          <li key={label} className="flex items-center gap-2.5 sm:flex-col sm:text-center">
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                state === 'done' && 'bg-ink text-primary',
                state === 'active' && 'animate-pulse bg-primary text-ink',
                state === 'todo' && 'border border-border-strong bg-surface text-ink-faint'
              )}
            >
              {state === 'done' ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
            </span>
            <span className={cn('text-sm font-semibold', state === 'todo' ? 'text-ink-faint' : 'text-ink')}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="flex items-center gap-4 rounded-2xl border border-border p-3">
        {isImage && payment.slipUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- short-lived signed link, not optimisable
          <img src={payment.slipUrl} alt="Your bank slip" className="h-20 w-16 rounded-lg object-cover" />
        ) : (
          <span className="flex h-20 w-16 items-center justify-center rounded-lg bg-surface-sunken">
            <FileText size={26} className="text-danger" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-muted">Payment reference</p>
          <p className="font-mono text-lg font-bold tracking-wider text-ink">{payment.orderReference}</p>
          <p className="text-xs text-ink-muted">
            {formatMoney(payment.amount, payment.currency)} · Gold {payment.months} {payment.months === 1 ? 'month' : 'months'}
          </p>
        </div>
        {payment.slipUrl && (
          <a
            href={payment.slipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm font-semibold text-primary-dark hover:underline"
          >
            View <ExternalLink size={14} />
          </a>
        )}
      </div>

      <Button size="lg" fullWidth onClick={onDone}>
        <Check size={18} /> Done
      </Button>
      <div className="flex justify-center gap-6 text-sm font-semibold text-primary-dark">
        <button type="button" onClick={onRefresh} disabled={isRefreshing} className="underline disabled:opacity-60">
          {isRefreshing ? 'Checking…' : 'Check status'}
        </button>
        <button type="button" onClick={onReplaceSlip} className="underline">
          Replace slip
        </button>
      </div>
    </div>
  );
}

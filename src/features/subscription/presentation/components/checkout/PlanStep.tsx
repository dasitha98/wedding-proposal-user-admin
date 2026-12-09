import { AlertCircle, ArrowRight, Flame } from 'lucide-react';
import { useState } from 'react';

import { Button, Spinner } from '../../../../../shared/components';
import { cn } from '../../../../../shared/utils/cn';
import { type ClaimablePromotion, formatMoney, type Payment, type SubscriptionPlan } from '../../../domain/entities/Payment';
import { FreeGoldOfferCard } from '../FreeGoldOfferCard';

interface PlanStepProps {
  plans: SubscriptionPlan[];
  isLoading: boolean;
  initialPlanCode: string | null;
  rejection: Payment | null;
  /** The free-Gold offer, shown above the paid plans while the member can claim it. */
  promotion: ClaimablePromotion | null;
  isClaiming: boolean;
  onClaimPromotion: () => void;
  onContinue: (planCode: string) => void;
}

/** Plan picker: per-month price and savings make the longer plans stand out. */
export function PlanStep({
  plans,
  isLoading,
  initialPlanCode,
  rejection,
  promotion,
  isClaiming,
  onClaimPromotion,
  onContinue,
}: PlanStepProps) {
  const defaultCode = (plans.find((p) => p.isMostPopular) ?? plans[plans.length - 1])?.code ?? null;
  const [chosen, setChosen] = useState<string | null>(initialPlanCode);
  const selected = chosen ?? defaultCode;

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const shortest = plans.reduce<SubscriptionPlan | null>((min, p) => (!min || p.months < min.months ? p : min), null);
  const baseMonthly = shortest ? shortest.price / shortest.months : 0;

  return (
    <div className="flex flex-col gap-4">
      {promotion && (
        <>
          <FreeGoldOfferCard endsAt={promotion.endsAt} isClaiming={isClaiming} onClaim={onClaimPromotion} />
          <p className="flex items-center gap-3 text-xs text-ink-muted">
            <span className="h-px flex-1 bg-border" />
            or choose a paid plan
            <span className="h-px flex-1 bg-border" />
          </p>
        </>
      )}

      {rejection && (
        <div role="alert" className="flex gap-3 rounded-2xl border border-danger/25 bg-danger-tint p-4">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-danger" />
          <div>
            <p className="font-semibold text-danger">Your last payment wasn’t approved</p>
            <p className="text-sm text-ink">
              {rejection.rejectionReason ?? 'We couldn’t confirm your slip. Please choose a plan and try again.'}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3" role="radiogroup" aria-label="Plans">
        {plans.map((plan) => {
          const isSelected = plan.code === selected;
          const monthly = plan.price / plan.months;
          const saving = baseMonthly > 0 ? Math.round((1 - monthly / baseMonthly) * 100) : 0;
          return (
            <button
              key={plan.code}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setChosen(plan.code)}
              className={cn(
                'relative flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-all duration-200',
                isSelected
                  ? 'border-primary-dark bg-linear-to-br from-primary-light to-primary shadow-glow'
                  : 'border-border bg-surface hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card'
              )}
            >
              {plan.isMostPopular && (
                <span className="absolute -top-2.5 right-5 flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
                  <Flame size={11} /> Most popular
                </span>
              )}
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                  isSelected ? 'border-ink' : 'border-border-strong'
                )}
              >
                {isSelected && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
              </span>
              <span className="flex-1">
                <span className="block text-base font-semibold text-ink">
                  {plan.months} {plan.months === 1 ? 'Month' : 'Months'}
                </span>
                <span className={cn('text-xs', isSelected ? 'text-ink/70' : 'text-ink-muted')}>
                  {formatMoney(Math.round(monthly * 100) / 100, plan.currency)} / month
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className="text-xl font-extrabold text-ink">{formatMoney(plan.price, plan.currency)}</span>
                {saving > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-bold',
                      isSelected ? 'bg-ink text-primary' : 'bg-primary-tint text-primary-dark'
                    )}
                  >
                    Save {saving}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <Button size="lg" fullWidth disabled={!selected} onClick={() => selected && onContinue(selected)}>
        Continue to payment <ArrowRight size={18} />
      </Button>
    </div>
  );
}

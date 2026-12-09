'use client';

import { ArrowLeft, CloudOff, X } from 'lucide-react';

import { Button, Modal, Spinner } from '../../../../../shared/components';
import { type CheckoutStep, useCheckoutFlow } from '../../hooks/useCheckoutFlow';
import { BankTransferStep } from './BankTransferStep';
import { CheckoutAside } from './CheckoutAside';
import { GoldActiveStep } from './GoldActiveStep';
import { MethodStep } from './MethodStep';
import { PlanStep } from './PlanStep';
import { ReviewStep } from './ReviewStep';

const TITLES: Record<CheckoutStep, { title: string; subtitle: string }> = {
  loading: { title: 'Go Gold', subtitle: 'Loading your membership…' },
  error: { title: 'Go Gold', subtitle: 'Something went wrong.' },
  active: { title: 'Your membership', subtitle: 'Thanks for being a Gold member.' },
  plan: { title: 'Choose your plan', subtitle: 'Upgrade to Gold and get noticed first.' },
  method: { title: 'How would you like to pay?', subtitle: 'Choose a payment method.' },
  bank: { title: 'Bank transfer', subtitle: 'Transfer the amount, then upload your slip.' },
  review: { title: 'Almost there', subtitle: 'We’re checking your payment.' },
  success: { title: 'Welcome to Gold', subtitle: 'Your membership is active.' },
};

interface CheckoutModalProps {
  onClose: () => void;
}

/**
 * The whole Gold checkout in one dialog. One flow for every payment method:
 * plan → method → (bank transfer: transfer + upload slip) → under review → Gold.
 * Reopening it resumes wherever the member's payment is.
 */
export function CheckoutModal({ onClose }: CheckoutModalProps) {
  const flow = useCheckoutFlow();
  const { step } = flow;
  const plan = flow.plans.find((p) => p.code === flow.planCode) ?? null;
  const shown = flow.pending ?? null;
  const summary =
    shown && (step === 'bank' || step === 'review')
      ? { months: shown.months, amount: shown.amount, currency: shown.currency }
      : plan && step === 'method'
        ? { months: plan.months, amount: plan.price, currency: plan.currency }
        : null;
  const heading = TITLES[step];

  return (
    <Modal open onClose={onClose} className="max-h-[92vh] max-w-4xl overflow-hidden p-0">
      {/* Phones: the panel stacks on top and the whole dialog scrolls. Desktop: only the content column scrolls. */}
      <div className="grid max-h-[92vh] overflow-y-auto md:grid-cols-[300px_1fr] md:overflow-hidden">
        <CheckoutAside step={step} summary={summary} />

        <div className="flex min-h-0 flex-col md:max-h-[92vh] md:overflow-y-auto">
          <header className="sticky top-0 z-10 flex items-start gap-3 border-b border-border bg-surface/95 px-6 py-4 backdrop-blur">
            {step === 'method' && (
              <button
                type="button"
                onClick={() => flow.go('plan')}
                className="mt-1 rounded-full p-1.5 text-ink-muted hover:bg-surface-sunken hover:text-ink"
                aria-label="Back to plans"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div className="flex-1">
              <h2 className="font-display text-2xl font-semibold text-ink">{heading.title}</h2>
              <p className="text-sm text-ink-muted">{heading.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-ink-muted hover:bg-surface-sunken hover:text-ink"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </header>

          <div className="flex flex-col gap-4 px-6 py-6">
            {flow.notice && <p className="rounded-xl bg-primary-tint px-4 py-3 text-sm text-ink">{flow.notice}</p>}
            {flow.error && (
              <p role="alert" className="rounded-xl bg-danger-tint px-4 py-3 text-sm text-danger">
                {flow.error}
              </p>
            )}

            {(step === 'loading' || ((step === 'bank' || step === 'review') && !flow.pending)) && (
              <div className="flex justify-center py-16">
                <Spinner size={32} />
              </div>
            )}

            {step === 'error' && (
              <div className="flex flex-col items-center gap-4 py-10 text-center">
                <CloudOff size={40} className="text-ink-faint" />
                <p className="text-sm text-ink-muted">We couldn’t load your membership. Check your connection and try again.</p>
                <Button variant="secondary" onClick={flow.retry}>
                  Try again
                </Button>
              </div>
            )}

            {step === 'plan' && (
              <PlanStep
                plans={flow.plans}
                isLoading={flow.plansLoading}
                initialPlanCode={flow.planCode}
                rejection={flow.lastRejection}
                promotion={flow.promotion}
                isClaiming={flow.isClaiming}
                onClaimPromotion={() => void flow.claimPromotion()}
                onContinue={flow.choosePlan}
              />
            )}

            {step === 'method' && (
              <MethodStep plan={plan} methods={flow.methods} isSubmitting={flow.isCheckingOut} onContinue={flow.chooseMethod} />
            )}

            {step === 'bank' && flow.pending && (
              <BankTransferStep
                payment={flow.pending}
                bankOption={flow.bankOption}
                slip={flow.slip}
                onSlipChange={flow.setSlip}
                isUploading={flow.isUploading}
                isCancelling={flow.isCancelling}
                onSubmit={flow.submitSlip}
                onCancel={flow.cancelPending}
              />
            )}

            {step === 'review' && flow.pending && (
              <ReviewStep
                payment={flow.pending}
                isRefreshing={flow.isRefreshing}
                onRefresh={() => void flow.refresh()}
                onReplaceSlip={() => flow.go('bank')}
                onDone={onClose}
              />
            )}

            {(step === 'success' || step === 'active') && (
              <GoldActiveStep
                variant={step}
                paidUntil={flow.mine?.paidUntil ?? null}
                onExtend={() => flow.go('plan')}
                onDone={onClose}
              />
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

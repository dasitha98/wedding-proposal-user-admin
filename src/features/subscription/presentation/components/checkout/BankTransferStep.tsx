import { Building2, CheckCheck, Send } from 'lucide-react';

import { Button } from '../../../../../shared/components';
import { formatMoney, type Payment, type PaymentMethodOption } from '../../../domain/entities/Payment';
import { CopyField } from './CopyField';
import { SlipDropzone } from './SlipDropzone';

interface BankTransferStepProps {
  payment: Payment;
  bankOption: PaymentMethodOption | null;
  slip: File | null;
  onSlipChange: (file: File | null) => void;
  isUploading: boolean;
  isCancelling: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

/** Step 1: transfer to our account quoting the reference. Step 2: upload the slip. */
export function BankTransferStep({
  payment,
  bankOption,
  slip,
  onSlipChange,
  isUploading,
  isCancelling,
  onSubmit,
  onCancel,
}: BankTransferStepProps) {
  const account = bankOption?.bankAccount;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-linear-to-br from-primary-light to-primary p-5 text-center shadow-glow">
        <p className="text-xs font-semibold tracking-widest text-ink/60 uppercase">Amount to pay</p>
        <p className="font-display text-4xl font-bold text-ink">{formatMoney(payment.amount, payment.currency)}</p>
        <div className="mx-auto mt-3 max-w-sm rounded-xl bg-white/70 px-4 text-left">
          <CopyField label="Payment reference" value={payment.orderReference} emphasize tone="light" />
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <StepHeading number={1} title="Transfer the amount" />
        <p className="text-sm text-ink-muted">
          Send the exact amount to the account below and write <strong className="text-ink">{payment.orderReference}</strong> as
          the reference, so we can match your payment.
        </p>
        <div className="rounded-2xl bg-linear-to-br from-[#1e1e1e] to-black px-5 py-3">
          <p className="flex items-center gap-2 border-b border-white/15 pb-2 text-sm font-semibold text-primary">
            <Building2 size={16} /> {account?.bankName ?? 'Bank transfer'}
          </p>
          {account?.accountNumber ? (
            <div className="grid sm:grid-cols-2 sm:gap-x-6">
              {account.accountName && <CopyField label="Account name" value={account.accountName} />}
              <CopyField label="Account number" value={account.accountNumber} emphasize />
              {account.branch && <CopyField label="Branch" value={account.branch} />}
              {account.swiftCode && <CopyField label="SWIFT code" value={account.swiftCode} />}
            </div>
          ) : (
            <p className="py-3 text-sm text-white/75">
              Bank details are being set up. Please contact support to complete your payment.
            </p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <StepHeading number={2} title="Upload your slip" />
        {payment.slipUploadedAt && !slip && (
          <p className="flex items-center gap-1.5 text-sm text-primary-dark">
            <CheckCheck size={16} /> Slip received. Choose a new file only if you want to replace it.
          </p>
        )}
        <SlipDropzone
          file={slip}
          onChange={onSlipChange}
          maxBytes={bankOption?.maxSlipBytes ?? null}
          acceptedTypes={bankOption?.acceptedSlipTypes ?? null}
          disabled={isUploading}
        />
      </section>

      <Button size="lg" fullWidth loading={isUploading} disabled={!slip || isCancelling} onClick={onSubmit}>
        <Send size={17} /> Submit slip
      </Button>
      <button
        type="button"
        onClick={onCancel}
        disabled={isCancelling || isUploading}
        className="self-center text-sm font-semibold text-ink-muted underline hover:text-ink disabled:opacity-50"
      >
        {isCancelling ? 'Cancelling…' : 'Cancel and choose another plan'}
      </button>
    </div>
  );
}

function StepHeading({ number, title }: { number: number; title: string }) {
  return (
    <h3 className="flex items-center gap-2.5 text-lg font-semibold text-ink">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-sm font-bold text-primary">{number}</span>
      {title}
    </h3>
  );
}

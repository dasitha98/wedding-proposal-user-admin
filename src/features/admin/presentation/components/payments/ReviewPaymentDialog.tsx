'use client';

import { CheckCircle2, Gem, XCircle } from 'lucide-react';
import { useState } from 'react';

import { Badge, Button, Input, Modal, Textarea } from '../../../../../shared/components';
import { cn } from '../../../../../shared/utils/cn';
import { formatMoney } from '../../../../subscription/domain/entities/Payment';
import { useAdminConfirmPaymentMutation, useAdminRejectPaymentMutation, type AdminPayment } from '../../../data/api/adminApi';
import { PaymentStatusBadge } from './PaymentStatusBadge';
import { SlipViewer } from './SlipViewer';

const REJECT_REASONS = [
  'The slip is unclear or unreadable.',
  'The amount doesn’t match the plan price.',
  'The payment reference is missing or wrong.',
  'We haven’t received this payment in our account.',
];

const CHECKS = ['Amount matches', 'Reference matches', 'Money is in our account'];

interface ReviewPaymentDialogProps {
  payment: AdminPayment;
  onClose: () => void;
}

/** Side by side: the slip on the left, the order and the decision on the right. */
export function ReviewPaymentDialog({ payment, onClose }: ReviewPaymentDialogProps) {
  const [confirmPayment, confirmState] = useAdminConfirmPaymentMutation();
  const [rejectPayment, rejectState] = useAdminRejectPaymentMutation();
  const [mode, setMode] = useState<'approve' | 'reject'>('approve');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const isBusy = confirmState.isLoading || rejectState.isLoading;
  const canDecide = payment.status === 'pending';

  const approve = async () => {
    setError(null);
    try {
      await confirmPayment({ id: payment.id, reference: reference.trim() || undefined, note: note.trim() || undefined }).unwrap();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve the payment.');
    }
  };

  const reject = async () => {
    if (!reason.trim()) {
      setError('Tell the member why, so they can fix it and pay again.');
      return;
    }
    setError(null);
    try {
      await rejectPayment({ id: payment.id, note: reason.trim() }).unwrap();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reject the payment.');
    }
  };

  return (
    <Modal open onClose={onClose} title={`Payment ${payment.orderReference}`} className="max-h-[92vh] max-w-5xl overflow-y-auto">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <SlipViewer url={payment.slipUrl} contentType={payment.slipContentType} fileName={payment.slipFileName} />

        <div className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#262626] to-black p-5 text-white">
            <span className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/25 blur-2xl" />
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-primary uppercase">
              <Gem size={13} /> Gold · {payment.months} {payment.months === 1 ? 'month' : 'months'}
            </p>
            <p className="mt-1 font-display text-4xl font-semibold text-primary">{formatMoney(payment.amount, payment.currency)}</p>
            <p className="mt-2 font-mono text-sm tracking-widest text-white/80">{payment.orderReference}</p>
          </div>

          <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-ink-muted">Member</dt>
            <dd className="text-ink">
              <span className="font-semibold">{payment.userName || '—'}</span>
              <span className="block text-xs text-ink-faint">{payment.userEmail ?? 'Account deleted'}</span>
            </dd>
            <dt className="text-ink-muted">Status</dt>
            <dd>
              <PaymentStatusBadge payment={payment} />
            </dd>
            <dt className="text-ink-muted">Ordered</dt>
            <dd className="text-ink">{new Date(payment.createdAt).toLocaleString()}</dd>
            <dt className="text-ink-muted">Slip uploaded</dt>
            <dd className="text-ink">{payment.slipUploadedAt ? new Date(payment.slipUploadedAt).toLocaleString() : '—'}</dd>
            {payment.gatewayReference && (
              <>
                <dt className="text-ink-muted">Bank ref.</dt>
                <dd className="font-mono text-ink">{payment.gatewayReference}</dd>
              </>
            )}
            {payment.rejectionReason && (
              <>
                <dt className="text-ink-muted">Rejected</dt>
                <dd className="text-danger">{payment.rejectionReason}</dd>
              </>
            )}
          </dl>

          {canDecide ? (
            <>
              <div className="grid grid-cols-2 gap-2 rounded-full bg-surface-sunken p-1" role="tablist">
                {(['approve', 'reject'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={mode === value}
                    onClick={() => {
                      setMode(value);
                      setError(null);
                    }}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition-colors',
                      mode === value
                        ? value === 'approve'
                          ? 'bg-linear-to-r from-primary-light to-primary text-ink shadow-glow'
                          : 'bg-danger text-white'
                        : 'text-ink-muted hover:text-ink'
                    )}
                  >
                    {value === 'approve' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    {value === 'approve' ? 'Approve' : 'Reject'}
                  </button>
                ))}
              </div>

              {mode === 'approve' ? (
                <div className="flex flex-col gap-3">
                  <ul className="flex flex-wrap gap-2">
                    {CHECKS.map((check) => (
                      <li key={check} className="flex items-center gap-1 rounded-full bg-primary-tint px-2.5 py-1 text-xs font-medium text-primary-dark">
                        <CheckCircle2 size={12} /> {check}
                      </li>
                    ))}
                  </ul>
                  <Input
                    label="Bank transaction reference (optional)"
                    placeholder="e.g. BOC-123456"
                    value={reference}
                    maxLength={100}
                    onChange={(e) => setReference(e.target.value)}
                  />
                  <Textarea label="Internal note (optional)" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
                  {error && <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}
                  <Button size="lg" fullWidth loading={isBusy} disabled={!payment.slipUrl && payment.method === 'bankTransfer'} onClick={approve}>
                    <Gem size={17} /> Approve &amp; activate Gold
                  </Button>
                  {!payment.slipUrl && payment.method === 'bankTransfer' && (
                    <p className="text-center text-xs text-ink-muted">Waiting for the member to upload a slip.</p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    {REJECT_REASONS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setReason(preset)}
                        className={cn(
                          'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                          reason === preset ? 'border-danger bg-danger-tint text-danger' : 'border-border-strong text-ink-muted hover:text-ink'
                        )}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <Textarea
                    label="Reason (shown to the member)"
                    value={reason}
                    maxLength={500}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  {error && <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}
                  <Button size="lg" variant="danger" fullWidth loading={isBusy} onClick={reject}>
                    <XCircle size={17} /> Reject payment
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Badge tone="neutral" className="self-start">
              This payment has already been decided.
            </Badge>
          )}
        </div>
      </div>
    </Modal>
  );
}

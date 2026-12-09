import { Badge } from '../../../../../shared/components';
import type { AdminPayment } from '../../../data/api/adminApi';

/** One status label, with "awaiting review" split out from plain "pending". */
export function PaymentStatusBadge({ payment }: { payment: AdminPayment }) {
  if (payment.isAwaitingReview) return <Badge tone="gold">Awaiting review</Badge>;
  switch (payment.status) {
    case 'pending':
      return <Badge tone="neutral">Waiting for slip</Badge>;
    case 'paid':
      return <Badge tone="success">Approved</Badge>;
    case 'failed':
      return <Badge tone="danger">Rejected</Badge>;
    case 'cancelled':
      return <Badge tone="neutral">Cancelled</Badge>;
  }
}

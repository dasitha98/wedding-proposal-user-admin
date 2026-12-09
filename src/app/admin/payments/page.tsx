'use client';

import { Building2, CheckCircle2, CreditCard, FileText, Hourglass, Search, Wallet } from 'lucide-react';
import { useState } from 'react';

import {
  useAdminListPaymentsQuery,
  type AdminPayment,
  type AdminPaymentListParams,
} from '../../../features/admin/data/api/adminApi';
import { AdminDataTable, type AdminColumn } from '../../../features/admin/presentation/components/AdminDataTable';
import { AdminPagination } from '../../../features/admin/presentation/components/AdminPagination';
import { PaymentStatusBadge } from '../../../features/admin/presentation/components/payments/PaymentStatusBadge';
import { ReviewPaymentDialog } from '../../../features/admin/presentation/components/payments/ReviewPaymentDialog';
import { StatCard } from '../../../features/admin/presentation/components/StatCard';
import { formatMoney } from '../../../features/subscription/domain/entities/Payment';
import { Button, Input, Tabs } from '../../../shared/components';

const PAGE_SIZE = 12;

type Filter = 'review' | 'waiting' | 'approved' | 'rejected' | 'all';

const FILTERS: Record<Filter, Pick<AdminPaymentListParams, 'status' | 'awaitingReview'>> = {
  review: { awaitingReview: true },
  waiting: { status: 'pending', awaitingReview: false },
  approved: { status: 'paid' },
  rejected: { status: 'failed' },
  all: {},
};

export default function AdminPaymentsPage() {
  const [filter, setFilter] = useState<Filter>('review');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<AdminPayment | null>(null);

  const { data, isLoading } = useAdminListPaymentsQuery(
    { ...FILTERS[filter], search: search || undefined, page, pageSize: PAGE_SIZE },
    { refetchOnMountOrArgChange: true }
  );
  // Counts for the header: a one-row page of each is enough to read totalCount.
  const { data: queue } = useAdminListPaymentsQuery({ awaitingReview: true, pageSize: 1 }, { pollingInterval: 60_000 });
  const { data: waiting } = useAdminListPaymentsQuery({ status: 'pending', awaitingReview: false, pageSize: 1 });
  const { data: approved } = useAdminListPaymentsQuery({ status: 'paid', pageSize: 1 });

  const columns: AdminColumn<AdminPayment>[] = [
    {
      header: 'Member',
      cell: (p) => (
        <div className="min-w-0">
          <p className="font-medium text-ink">{p.userName || '—'}</p>
          <p className="text-xs text-ink-faint">{p.userEmail ?? 'Account deleted'}</p>
        </div>
      ),
    },
    { header: 'Reference', cell: (p) => <span className="font-mono text-sm font-semibold tracking-wider">{p.orderReference}</span> },
    {
      header: 'Amount',
      cell: (p) => (
        <div>
          <p className="font-semibold text-ink">{formatMoney(p.amount, p.currency)}</p>
          <p className="text-xs text-ink-faint">
            Gold · {p.months} {p.months === 1 ? 'month' : 'months'}
          </p>
        </div>
      ),
    },
    {
      header: 'Method',
      cell: (p) => (
        <span className="flex items-center gap-1.5 text-sm text-ink-muted">
          {p.method === 'card' ? <CreditCard size={15} /> : <Building2 size={15} />}
          {p.method === 'card' ? 'Card' : 'Bank transfer'}
        </span>
      ),
    },
    {
      header: 'Slip',
      cell: (p) =>
        p.slipUrl ? (
          <button
            type="button"
            onClick={() => setReviewing(p)}
            className="block overflow-hidden rounded-lg ring-2 ring-transparent transition hover:ring-primary"
            aria-label={`View slip for ${p.orderReference}`}
          >
            {p.slipContentType?.startsWith('image/') ? (
              // eslint-disable-next-line @next/next/no-img-element -- short-lived signed link, not optimisable
              <img src={p.slipUrl} alt="" className="h-12 w-10 object-cover" />
            ) : (
              <span className="flex h-12 w-10 items-center justify-center bg-surface-sunken">
                <FileText size={18} className="text-danger" />
              </span>
            )}
          </button>
        ) : (
          <span className="text-xs text-ink-faint">—</span>
        ),
    },
    { header: 'Status', cell: (p) => <PaymentStatusBadge payment={p} /> },
    {
      header: 'Date',
      cell: (p) => (
        <span className="text-sm text-ink-muted">{new Date(p.slipUploadedAt ?? p.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      header: '',
      cell: (p) => (
        <div className="flex justify-end">
          <Button size="sm" variant={p.isAwaitingReview ? 'primary' : 'secondary'} onClick={() => setReviewing(p)}>
            {p.isAwaitingReview ? 'Review' : 'View'}
          </Button>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Payments</h1>
        <p className="text-sm text-ink-muted">
          Gold membership payments. Check each bank slip against the account, then approve to activate Gold or reject with a reason.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Awaiting review" value={queue?.totalCount ?? '—'} icon={Hourglass} />
        <StatCard label="Waiting for slip" value={waiting?.totalCount ?? '—'} icon={Wallet} tone="ink" />
        <StatCard label="Approved" value={approved?.totalCount ?? '—'} icon={CheckCircle2} tone="ink" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={filter}
          onChange={(v) => {
            setFilter(v as Filter);
            setPage(1);
          }}
          items={[
            { value: 'review', label: 'Awaiting review', badge: queue?.totalCount || undefined },
            { value: 'waiting', label: 'Waiting for slip' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'all', label: 'All' },
          ]}
        />
        <div className="lg:w-72">
          <Input
            icon={<Search size={16} />}
            placeholder="Reference, name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        rows={data?.items ?? []}
        keyFn={(p) => p.id}
        isLoading={isLoading}
        emptyTitle={filter === 'review' ? 'All caught up, no slips to review' : 'No payments'}
      />
      {data && <AdminPagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} onPageChange={setPage} />}

      {reviewing && <ReviewPaymentDialog payment={reviewing} onClose={() => setReviewing(null)} />}
    </div>
  );
}

'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import {
  useAdminListReportsQuery,
  useAdminUpdateReportMutation,
  type AdminReport,
  type AdminReportReason,
  type AdminReportStatus,
} from '../../../features/admin/data/api/adminApi';
import { AdminDataTable, type AdminColumn } from '../../../features/admin/presentation/components/AdminDataTable';
import { AdminPagination } from '../../../features/admin/presentation/components/AdminPagination';
import { Badge, Button, Checkbox, Input, Modal, Tabs, Textarea } from '../../../shared/components';

const PAGE_SIZE = 12;

const REASON_LABELS: Record<AdminReportReason, string> = {
  fakeProfile: 'Fake profile',
  inappropriateContent: 'Inappropriate content',
  harassment: 'Harassment',
  spam: 'Spam',
  scam: 'Scam',
  underage: 'Under 18',
  other: 'Other',
};

const STATUS_TONE = { open: 'gold', resolved: 'success', dismissed: 'neutral' } as const;

type StatusFilter = AdminReportStatus | 'all';

export default function AdminReportsPage() {
  const [status, setStatus] = useState<StatusFilter>('open');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<AdminReport | null>(null);

  const { data, isLoading } = useAdminListReportsQuery(
    { status: status === 'all' ? undefined : status, search: search || undefined, page, pageSize: PAGE_SIZE },
    { refetchOnMountOrArgChange: true }
  );

  const columns: AdminColumn<AdminReport>[] = [
    {
      header: 'Reported',
      cell: (r) => (
        <div className="min-w-0">
          {r.reportedAccountExists ? (
            <Link href={`/admin/profiles/${r.reportedProfileId}`} className="font-medium text-ink hover:underline">
              {r.reportedName}
            </Link>
          ) : (
            <span className="font-medium text-ink">{r.reportedName}</span>
          )}
          <p className="text-xs text-ink-faint">
            {r.reportedEmail ?? 'Account deleted'}
            {r.reportsAgainstUserCount > 1 && ` · ${r.reportsAgainstUserCount} reports`}
          </p>
          {r.reportedIsLockedOut && (
            <Badge tone="danger" className="mt-1">
              Suspended
            </Badge>
          )}
        </div>
      ),
    },
    { header: 'Reason', cell: (r) => REASON_LABELS[r.reason] },
    {
      header: 'Details',
      cell: (r) => (
        <div className="max-w-xs text-sm">
          {r.messageText && <p className="truncate italic text-ink">“{r.messageText}”</p>}
          {r.details && <p className="truncate text-ink-muted">{r.details}</p>}
          {!r.messageText && !r.details && <span className="text-ink-faint">—</span>}
        </div>
      ),
    },
    { header: 'Reporter', cell: (r) => r.reporterName },
    { header: 'Status', cell: (r) => <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge> },
    { header: 'Reported on', cell: (r) => new Date(r.createdAt).toLocaleDateString() },
    {
      header: '',
      cell: (r) => (
        <div className="flex justify-end">
          <Button size="sm" variant="secondary" onClick={() => setReviewing(r)}>
            Review
          </Button>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Reports</h1>
        <p className="text-sm text-ink-muted">Profiles and messages users have reported. Open reports are listed first.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={status}
          onChange={(v) => {
            setStatus(v as StatusFilter);
            setPage(1);
          }}
          items={[
            { value: 'open', label: 'Open' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'dismissed', label: 'Dismissed' },
            { value: 'all', label: 'All' },
          ]}
        />
        <div className="sm:w-72">
          <Input
            icon={<Search size={16} />}
            placeholder="Search name or email..."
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
        keyFn={(r) => r.id}
        isLoading={isLoading}
        emptyTitle={status === 'open' ? 'No open reports' : 'No reports'}
      />
      {data && <AdminPagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} onPageChange={setPage} />}

      {reviewing && <ReviewReportDialog report={reviewing} onClose={() => setReviewing(null)} />}
    </div>
  );
}

function ReviewReportDialog({ report, onClose }: { report: AdminReport; onClose: () => void }) {
  const [updateReport, { isLoading }] = useAdminUpdateReportMutation();
  const [note, setNote] = useState(report.resolutionNote ?? '');
  const [suspend, setSuspend] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (status: AdminReportStatus) => {
    setError(null);
    try {
      await updateReport({ id: report.id, input: { status, note: note.trim() || undefined, suspendUser: suspend } }).unwrap();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the report.');
    }
  };

  return (
    <Modal open onClose={onClose} title={`Report on ${report.reportedName}`} className="max-w-xl">
      <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-ink-muted">Reason</dt>
        <dd className="text-ink">{REASON_LABELS[report.reason]}</dd>
        <dt className="text-ink-muted">Reported by</dt>
        <dd className="text-ink">
          {report.reporterName}
          {report.reporterEmail && <span className="text-ink-faint"> · {report.reporterEmail}</span>}
        </dd>
        <dt className="text-ink-muted">Reported user</dt>
        <dd className="text-ink">
          {report.reportedEmail ?? 'Account deleted'}
          {report.reportsAgainstUserCount > 1 && <span className="text-ink-faint"> · {report.reportsAgainstUserCount} reports in total</span>}
        </dd>
        {report.messageText && (
          <>
            <dt className="text-ink-muted">Message</dt>
            <dd className="whitespace-pre-wrap rounded-lg bg-surface-sunken px-3 py-2 text-ink">{report.messageText}</dd>
          </>
        )}
        {report.details && (
          <>
            <dt className="text-ink-muted">Details</dt>
            <dd className="whitespace-pre-wrap text-ink">{report.details}</dd>
          </>
        )}
        <dt className="text-ink-muted">Status</dt>
        <dd>
          <Badge tone={STATUS_TONE[report.status]}>{report.status}</Badge>
          {report.reviewedByName && report.reviewedAt && (
            <span className="ml-2 text-xs text-ink-faint">
              by {report.reviewedByName} on {new Date(report.reviewedAt).toLocaleDateString()}
            </span>
          )}
        </dd>
      </dl>

      <div className="mt-5 flex flex-col gap-4">
        <Textarea label="Note (optional)" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} />
        {report.reportedAccountExists && !report.reportedIsLockedOut && (
          <Checkbox
            label="Suspend the reported account (signs them out and blocks sign-in)"
            checked={suspend}
            onChange={(e) => setSuspend(e.target.checked)}
          />
        )}
        {error && <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          {report.status !== 'open' && (
            <Button variant="ghost" loading={isLoading} onClick={() => submit('open')}>
              Reopen
            </Button>
          )}
          <Button variant="secondary" loading={isLoading} onClick={() => submit('dismissed')}>
            Dismiss
          </Button>
          <Button loading={isLoading} onClick={() => submit('resolved')}>
            Mark resolved
          </Button>
        </div>
      </div>
    </Modal>
  );
}

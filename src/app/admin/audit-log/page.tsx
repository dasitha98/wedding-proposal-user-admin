'use client';

import { RefreshCw, Search } from 'lucide-react';
import { useState } from 'react';

import { useAdminListAuditLogsQuery, type AdminAuditLog } from '../../../features/admin/data/api/adminApi';
import { AdminDataTable, type AdminColumn } from '../../../features/admin/presentation/components/AdminDataTable';
import { AdminPagination } from '../../../features/admin/presentation/components/AdminPagination';
import { Badge, Button, Input, Modal } from '../../../shared/components';

const PAGE_SIZE = 20;

const METHOD_TONE = { POST: 'success', PUT: 'gold', PATCH: 'gold', DELETE: 'danger' } as const;

/** "AdminUsers.Update" → "Users · Update" */
function formatAction(action: string): string {
  const [controller, name] = action.split('.');
  return `${controller.replace(/^Admin/, '')} · ${name ?? ''}`;
}

function formatDetails(details: string | null): string {
  if (!details) return '';
  try {
    return JSON.stringify(JSON.parse(details), null, 2);
  } catch {
    return details;
  }
}

export default function AdminAuditLogPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<AdminAuditLog | null>(null);
  // Every admin change elsewhere adds entries, so always refetch when the page is opened.
  const { data, isLoading, isFetching, refetch } = useAdminListAuditLogsQuery(
    { search: search || undefined, page, pageSize: PAGE_SIZE },
    { refetchOnMountOrArgChange: true }
  );

  const columns: AdminColumn<AdminAuditLog>[] = [
    {
      header: 'When',
      cell: (l) => <span className="whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</span>,
    },
    { header: 'Admin', cell: (l) => l.actorEmail },
    {
      header: 'Action',
      cell: (l) => (
        <div className="flex items-center gap-2">
          <Badge tone={METHOD_TONE[l.httpMethod as keyof typeof METHOD_TONE] ?? 'neutral'}>{l.httpMethod}</Badge>
          <span>{formatAction(l.action)}</span>
        </div>
      ),
    },
    { header: 'Target', cell: (l) => l.targetLabel ?? <span className="text-ink-faint">{l.entityId ?? '—'}</span> },
    {
      header: '',
      cell: (l) => (
        <div className="flex justify-end">
          <Button size="sm" variant="ghost" onClick={() => setViewing(l)}>
            Details
          </Button>
        </div>
      ),
      className: 'text-right',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Audit Log</h1>
          <p className="text-sm text-ink-muted">Every change made through the admin panel, newest first. Entries can&apos;t be edited or deleted.</p>
        </div>
        <Button variant="secondary" size="sm" loading={isFetching} onClick={() => refetch()}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      <div className="sm:w-80">
        <Input
          icon={<Search size={16} />}
          placeholder="Search admin, action or target..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <AdminDataTable columns={columns} rows={data?.items ?? []} keyFn={(l) => l.id} isLoading={isLoading} emptyTitle="No admin activity yet" />
      {data && <AdminPagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} onPageChange={setPage} />}

      {viewing && (
        <Modal open onClose={() => setViewing(null)} title={formatAction(viewing.action)} className="max-w-2xl">
          <dl className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-ink-muted">When</dt>
            <dd className="text-ink">{new Date(viewing.createdAt).toLocaleString()}</dd>
            <dt className="text-ink-muted">Admin</dt>
            <dd className="text-ink">{viewing.actorEmail}</dd>
            <dt className="text-ink-muted">Request</dt>
            <dd className="break-all font-mono text-xs text-ink">
              {viewing.httpMethod} {viewing.path}
            </dd>
            <dt className="text-ink-muted">Target</dt>
            <dd className="text-ink">
              {viewing.targetLabel ?? '—'}
              {viewing.entityId && <span className="block font-mono text-xs text-ink-faint">{viewing.entityId}</span>}
            </dd>
            <dt className="text-ink-muted">IP address</dt>
            <dd className="text-ink">{viewing.ipAddress ?? '—'}</dd>
          </dl>
          {viewing.details && (
            <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-surface-sunken p-3 text-xs text-ink">{formatDetails(viewing.details)}</pre>
          )}
        </Modal>
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';

import { useDbListTablesQuery, type DbTable } from '../../../features/admin/data/api/databaseApi';
import { AdminDataTable, type AdminColumn } from '../../../features/admin/presentation/components/AdminDataTable';
import { Badge, ErrorState } from '../../../shared/components';

const COLUMNS: AdminColumn<DbTable>[] = [
  {
    header: 'Table',
    cell: (t) => (
      <Link href={`/admin/database/${encodeURIComponent(t.name)}`} className="font-medium text-ink hover:text-primary-dark hover:underline">
        {t.name}
      </Link>
    ),
  },
  { header: 'Rows', cell: (t) => t.rowCount.toLocaleString() },
  { header: 'Columns', cell: (t) => t.columns.length },
  { header: 'Access', cell: (t) => <Badge tone={t.isReadOnly ? 'neutral' : 'success'}>{t.isReadOnly ? 'Read-only' : 'Full access'}</Badge> },
];

export default function AdminDatabasePage() {
  const { data, isLoading, isError, error, refetch } = useDbListTablesQuery(undefined, { refetchOnMountOrArgChange: true });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Database</h1>
        <p className="text-sm text-ink-muted">Every table as it is stored. Changes apply to the live data straight away and are recorded in the audit log.</p>
      </div>

      {isError ? (
        <ErrorState message={(error as Error).message ?? 'Could not load the tables.'} onRetry={refetch} />
      ) : (
        <AdminDataTable columns={COLUMNS} rows={data ?? []} keyFn={(t) => t.name} isLoading={isLoading} />
      )}
    </div>
  );
}

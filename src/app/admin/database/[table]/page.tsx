'use client';

import { ArrowLeft, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import {
  useDbDeleteRowMutation,
  useDbListRowsQuery,
  useDbListTablesQuery,
  type DbRow,
  type DbTable,
} from '../../../../features/admin/data/api/databaseApi';
import { AdminPagination } from '../../../../features/admin/presentation/components/AdminPagination';
import { DeleteConfirmDialog } from '../../../../features/admin/presentation/components/DeleteConfirmDialog';
import { DbRowDialog } from '../../../../features/admin/presentation/components/database/DbRowDialog';
import { DbRowsTable, type DbSort } from '../../../../features/admin/presentation/components/database/DbRowsTable';
import { Button, EmptyState, ErrorState, FullPageSpinner, Input, Select } from '../../../../shared/components';

const PAGE_SIZE = 25;

export default function AdminDatabaseTablePage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <TableLoader />
    </Suspense>
  );
}

function TableLoader() {
  const params = useParams<{ table: string }>();
  const name = decodeURIComponent(params.table);
  const search = useSearchParams().get('search') ?? '';
  const router = useRouter();
  const { data: tables, isLoading, isError, error, refetch } = useDbListTablesQuery();

  if (isLoading) return <FullPageSpinner />;
  if (isError) return <ErrorState message={(error as Error).message ?? 'Could not load this table.'} onRetry={refetch} />;

  const table = tables?.find((t) => t.name === name);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Link href="/admin/database" className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft size={16} />
        All tables
      </Link>
      {table ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-display text-3xl font-semibold text-ink">{table.name}</h1>
            <div className="w-64">
              <Select
                aria-label="Go to table"
                value={table.name}
                onChange={(e) => router.push(`/admin/database/${encodeURIComponent(e.target.value)}`)}
              >
                {tables?.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.rowCount.toLocaleString()})
                  </option>
                ))}
              </Select>
            </div>
          </div>
          {/* Following a link to another table (or another row) starts over with its own search and page. */}
          <TableRows key={`${table.name}:${search}`} table={table} initialSearch={search} />
        </>
      ) : (
        <EmptyState title="There is no such table" description={`The database has no table named ${name}.`} />
      )}
    </div>
  );
}

function TableRows({ table, initialSearch }: { table: DbTable; initialSearch: string }) {
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<DbSort | null>(null);
  const [creating, setCreating] = useState(false);
  const [opened, setOpened] = useState<DbRow | null>(null);
  const [deleting, setDeleting] = useState<DbRow | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useDbListRowsQuery(
    {
      table: table.name,
      page,
      pageSize: PAGE_SIZE,
      ...(search && { search }),
      ...(sort && { sort: sort.column, desc: sort.desc }),
    },
    { refetchOnMountOrArgChange: true }
  );
  const [deleteRow] = useDbDeleteRowMutation();

  // Wait for a pause in typing: each search scans the whole table.
  useEffect(() => {
    const term = searchInput.trim();
    if (term === search) return;
    const timer = setTimeout(() => {
      setSearch(term);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  const onSort = (column: string) => {
    setSort((current) => (current?.column !== column ? { column, desc: false } : current.desc ? null : { column, desc: true }));
    setPage(1);
  };

  const onDelete = async (row: DbRow) => {
    await deleteRow({ table: table.name, key: row.key }).unwrap();
    // Deleting the last row of the last page would otherwise leave an empty page showing.
    if (data?.items.length === 1 && page > 1) setPage(page - 1);
  };

  return (
    <>
      {table.note && <p className="rounded-xl bg-primary-tint px-4 py-3 text-sm text-ink">{table.note}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-4">
          <div className="w-full max-w-sm">
            <Input
              icon={<Search size={16} />}
              aria-label={`Search ${table.name}`}
              placeholder="Search text, option or full id"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          {data && (
            <span className="whitespace-nowrap text-sm text-ink-muted">
              {data.totalCount.toLocaleString()} {data.totalCount === 1 ? 'row' : 'rows'}
            </span>
          )}
        </div>
        {!table.isReadOnly && (
          <Button onClick={() => setCreating(true)}>
            <Plus size={16} />
            New row
          </Button>
        )}
      </div>

      {isError ? (
        <ErrorState message={(error as Error).message ?? 'Could not load these rows.'} onRetry={refetch} />
      ) : isLoading || !data ? (
        <FullPageSpinner />
      ) : data.items.length === 0 ? (
        <EmptyState title={search ? 'No matching rows' : 'This table is empty'} />
      ) : (
        <DbRowsTable table={table} rows={data.items} sort={sort} isStale={isFetching} onSort={onSort} onOpen={setOpened} onDelete={setDeleting} />
      )}
      {data && <AdminPagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} onPageChange={setPage} />}

      {creating && <DbRowDialog table={table} onClose={() => setCreating(false)} />}
      {opened && <DbRowDialog table={table} row={opened} onClose={() => setOpened(null)} />}
      {deleting && (
        <DeleteConfirmDialog
          title={`Delete from ${table.name}`}
          message={`Permanently delete "${deleting.label}"? Rows that depend on it are deleted too. This can't be undone.`}
          onDelete={() => onDelete(deleting)}
          onDone={() => setDeleting(null)}
        />
      )}
    </>
  );
}

import { ArrowDown, ArrowUp, Eye, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';

import { cn } from '../../../../../shared/utils/cn';
import type { DbColumn, DbRow, DbTable, DbValue } from '../../../data/api/databaseApi';

export interface DbSort {
  column: string;
  desc: boolean;
}

interface DbRowsTableProps {
  table: DbTable;
  rows: DbRow[];
  sort: DbSort | null;
  isStale: boolean;
  onSort: (column: string) => void;
  onOpen: (row: DbRow) => void;
  onDelete: (row: DbRow) => void;
}

/** One table's rows with its columns exactly as in the database. The actions stay in view
 * while the columns scroll sideways. */
export function DbRowsTable({ table, rows, sort, isStale, onSort, onOpen, onDelete }: DbRowsTableProps) {
  const OpenIcon = table.isReadOnly ? Eye : Pencil;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div className={cn('overflow-x-auto transition-opacity', isStale && 'opacity-60')}>
        <table className="w-full min-w-max text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-sunken">
              {table.columns.map((column) => {
                const isSorted = sort?.column === column.name;
                const canSort = !column.isSecret && column.kind !== 'list';
                const SortIcon = sort?.desc ? ArrowDown : ArrowUp;
                return (
                  <th
                    key={column.name}
                    aria-sort={isSorted ? (sort.desc ? 'descending' : 'ascending') : undefined}
                    className="whitespace-nowrap px-4 py-2.5 align-top"
                  >
                    <button
                      type="button"
                      disabled={!canSort}
                      onClick={() => onSort(column.name)}
                      className={cn('flex items-center gap-1 text-xs font-semibold text-ink', canSort && 'hover:text-primary-dark')}
                    >
                      {column.name}
                      {isSorted && <SortIcon size={13} />}
                    </button>
                    <span className="block text-[11px] font-normal text-ink-faint">{column.dbType}</span>
                  </th>
                );
              })}
              <th className="sticky right-0 bg-surface-sunken px-4 py-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-border last:border-0 hover:bg-surface-muted">
                {table.columns.map((column) => (
                  <td key={column.name} className="max-w-72 truncate whitespace-nowrap px-4 py-3 text-ink">
                    <DbCell column={column} value={row.values[column.name]} />
                  </td>
                ))}
                <td className="sticky right-0 border-l border-border bg-surface px-2 py-1.5">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onOpen(row)}
                      aria-label={`${table.isReadOnly ? 'View' : 'Edit'} ${row.label}`}
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-ink"
                    >
                      <OpenIcon size={16} />
                    </button>
                    {!table.isReadOnly && (
                      <button
                        type="button"
                        onClick={() => onDelete(row)}
                        aria-label={`Delete ${row.label}`}
                        className="rounded-full p-2 text-danger hover:bg-danger-tint"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DbCell({ column, value }: { column: DbColumn; value: DbValue | undefined }) {
  if (value === null || value === undefined) return <span className="text-xs text-ink-faint">NULL</span>;

  const text = Array.isArray(value)
    ? value.join(', ')
    : column.kind === 'datetime'
      ? new Date(String(value)).toLocaleString()
      : String(value);

  if (column.references) {
    return (
      <Link
        href={`/admin/database/${encodeURIComponent(column.references)}?search=${encodeURIComponent(text)}`}
        title={`Open in ${column.references}`}
        className="font-mono text-xs text-primary-dark hover:underline"
      >
        {text}
      </Link>
    );
  }
  if (column.kind === 'guid') return <span className="font-mono text-xs">{text}</span>;
  return <span title={text}>{text}</span>;
}

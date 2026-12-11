'use client';

import { Search, X } from 'lucide-react';
import { useState } from 'react';

import { Input } from '../../../../../shared/components';
import { useDbGetRowQuery, useDbListRowsQuery } from '../../../data/api/databaseApi';

interface ReferencePickerProps {
  id: string;
  /** The table the id belongs to. */
  table: string;
  value: string;
  disabled?: boolean;
  onChange: (id: string) => void;
}

/** Chooses a row of another table by name, so nobody has to type an id by hand. Pasting an id
 * into the search box works too. */
export function ReferencePicker({ id, table, value, disabled, onChange }: ReferencePickerProps) {
  const [search, setSearch] = useState('');
  const { data: selected, isError: isMissing } = useDbGetRowQuery({ table, key: value }, { skip: !value });
  const { data: results, isFetching } = useDbListRowsQuery(
    { table, search: search.trim(), page: 1, pageSize: 6 },
    { skip: Boolean(value) || disabled || !search.trim() }
  );

  if (value || disabled) {
    return (
      <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface px-3.5 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">
            {!value ? 'NULL' : isMissing ? `No longer in ${table}` : (selected?.label ?? 'Loading…')}
          </p>
          {value && <p className="truncate font-mono text-xs text-ink-muted">{value}</p>}
        </div>
        {!disabled && (
          <button type="button" onClick={() => onChange('')} className="shrink-0 text-ink-faint hover:text-ink" aria-label="Clear selection">
            <X size={16} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Input
        id={id}
        icon={<Search size={16} />}
        placeholder={`Search ${table} by name or id`}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        autoComplete="off"
      />
      {search.trim() && (
        <ul className="max-h-48 overflow-y-auto rounded-xl border border-border">
          {(results?.items ?? []).map((row) => (
            <li key={row.key}>
              <button
                type="button"
                onClick={() => {
                  onChange(row.key);
                  setSearch('');
                }}
                className="block w-full px-3.5 py-2 text-left hover:bg-surface-sunken"
              >
                <span className="block truncate text-sm text-ink">{row.label}</span>
                <span className="block truncate font-mono text-xs text-ink-muted">{row.key}</span>
              </button>
            </li>
          ))}
          {!results?.items.length && (
            <li className="px-3.5 py-2 text-sm text-ink-muted">{isFetching ? 'Searching…' : 'No matches'}</li>
          )}
        </ul>
      )}
    </div>
  );
}

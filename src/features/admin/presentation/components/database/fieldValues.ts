import type { DbColumn, DbValue } from '../../../data/api/databaseApi';

/** What a form field holds: every editor works on text, except list columns. An empty string
 * means "no value" (NULL when editing, the default when creating). */
export type FieldValue = string | string[];

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO instant → the local "YYYY-MM-DDTHH:mm:ss" a datetime-local input needs. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  // A suspended account's LockoutEnd is the last instant of 9999, which local time can push
  // into year 10000. The input can't show that.
  if (d.getFullYear() > 9999) return '9999-12-31T23:59:59';
  return `${String(d.getFullYear()).padStart(4, '0')}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function toFieldValue(column: DbColumn, value: DbValue | undefined): FieldValue {
  if (column.kind === 'list') return Array.isArray(value) ? value : [];
  if (value === null || value === undefined || column.kind === 'password') return '';
  if (column.kind === 'datetime') return toLocalInput(String(value));
  return String(value);
}

/** The JSON value to send for a field. Throws with a message for input that isn't a number. */
export function fromFieldValue(column: DbColumn, value: FieldValue): DbValue {
  if (Array.isArray(value)) return value;
  if (value === '') return column.isNullable ? null : '';
  switch (column.kind) {
    case 'integer':
    case 'decimal': {
      const number = Number(value);
      if (Number.isNaN(number)) throw new Error(`${column.name} must be a number.`);
      return number;
    }
    case 'boolean':
      return value === 'true';
    case 'datetime':
      return new Date(value).toISOString();
    default:
      return value;
  }
}

export function isSameField(a: FieldValue, b: FieldValue): boolean {
  return Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((v, i) => v === b[i]) : a === b;
}

'use client';

import { useState, type FormEvent } from 'react';

import { Button, Modal } from '../../../../../shared/components';
import {
  useDbCreateRowMutation,
  useDbUpdateRowMutation,
  type DbColumn,
  type DbRow,
  type DbTable,
  type DbValue,
} from '../../../data/api/databaseApi';
import { DbFieldInput } from './DbFieldInput';
import { fromFieldValue, isSameField, toFieldValue, type FieldValue } from './fieldValues';

interface DbRowDialogProps {
  table: DbTable;
  /** The row to edit (or just view, for a read-only table); omit to create one. */
  row?: DbRow;
  onClose: () => void;
}

/** Create, edit or view one row. Only the fields that were actually changed are sent, so
 * saving never overwrites what someone else changed in the meantime. */
export function DbRowDialog({ table, row, onClose }: DbRowDialogProps) {
  const isCreate = !row;
  const isEditable = (column: DbColumn) => (isCreate ? column.canCreate : column.canUpdate);
  // When creating, leave out what the server fills in; when editing, show the whole row.
  const columns = isCreate ? table.columns.filter((c) => c.canCreate) : table.columns;

  const [initial] = useState<Record<string, FieldValue>>(() =>
    Object.fromEntries(
      // A secret that can't be edited is shown masked, exactly as the server sent it.
      columns.map((c) => [c.name, toFieldValue(c.isSecret && !isEditable(c) ? { ...c, kind: 'string' } : c, row?.values[c.name])])
    )
  );
  const [fields, setFields] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [createRow, { isLoading: isCreating }] = useDbCreateRowMutation();
  const [updateRow, { isLoading: isUpdating }] = useDbUpdateRowMutation();

  const changed = columns.filter((c) => isEditable(c) && !isSameField(fields[c.name], initial[c.name]));
  const canEdit = isCreate || table.columns.some((c) => c.canUpdate);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const missing = columns.find((c) => isEditable(c) && c.isRequired && c.kind !== 'password' && fields[c.name] === '');
    if (missing) {
      setError(`${missing.name} is required.`);
      return;
    }
    try {
      const values: Record<string, DbValue> = Object.fromEntries(changed.map((c) => [c.name, fromFieldValue(c, fields[c.name])]));
      if (row) await updateRow({ table: table.name, key: row.key, values }).unwrap();
      else await createRow({ table: table.name, values }).unwrap();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this row.');
    }
  };

  return (
    <Modal open onClose={onClose} title={`${isCreate ? 'New row in' : canEdit ? 'Edit row in' : 'Row in'} ${table.name}`} className="max-w-3xl">
      <form onSubmit={onSubmit} noValidate>
        <div className="-mx-2 grid max-h-[62vh] grid-cols-1 gap-4 overflow-y-auto px-2 py-1 sm:grid-cols-2">
          {columns.map((column) => (
            <DbFieldInput
              key={column.name}
              column={column}
              value={fields[column.name]}
              isCreate={isCreate}
              disabled={!isEditable(column)}
              onChange={(value) => setFields((current) => ({ ...current, [column.name]: value }))}
            />
          ))}
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-danger-tint px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            {canEdit ? 'Cancel' : 'Close'}
          </Button>
          {canEdit && (
            <Button type="submit" loading={isCreating || isUpdating} disabled={!isCreate && changed.length === 0}>
              {isCreate ? 'Create row' : 'Save changes'}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}

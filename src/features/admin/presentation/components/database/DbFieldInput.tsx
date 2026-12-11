'use client';

import type { HTMLInputTypeAttribute } from 'react';

import { Input, Select, Textarea } from '../../../../../shared/components';
import { TagPicker } from '../../../../../shared/components/TagPicker';
import type { DbColumn } from '../../../data/api/databaseApi';
import type { FieldValue } from './fieldValues';
import { ReferencePicker } from './ReferencePicker';

const INPUT_TYPES: Partial<Record<DbColumn['kind'], HTMLInputTypeAttribute>> = {
  integer: 'number',
  decimal: 'number',
  date: 'date',
  datetime: 'datetime-local',
  password: 'password',
};

interface DbFieldInputProps {
  column: DbColumn;
  value: FieldValue;
  isCreate: boolean;
  disabled: boolean;
  onChange: (value: FieldValue) => void;
}

/** The right editor for one column, labelled with its database name and type. */
export function DbFieldInput({ column, value, isCreate, disabled, onChange }: DbFieldInputProps) {
  const id = `db-${column.name}`;
  const text = Array.isArray(value) ? '' : value;
  const isPassword = column.kind === 'password' && !disabled;
  const emptyLabel = isCreate ? (column.isNullable ? 'NULL' : 'Default') : column.isNullable ? 'NULL' : '';

  const renderEditor = () => {
    if (column.kind === 'list') {
      if (!Array.isArray(value)) return null;
      return disabled ? (
        <p className="text-sm text-ink-muted">{value.join(', ') || 'Empty'}</p>
      ) : (
        <TagPicker pool={[]} selected={value} onChange={onChange} />
      );
    }
    if (column.references) {
      return <ReferencePicker id={id} table={column.references} value={text} disabled={disabled} onChange={onChange} />;
    }
    if (column.kind === 'enum' || column.kind === 'boolean') {
      const options = column.options ?? ['true', 'false'];
      // Without this, an unset required field would look as if its first option were chosen.
      const showEmpty = isCreate || column.isNullable;
      return (
        <Select id={id} value={text} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          {showEmpty && <option value="">{column.isRequired ? 'Choose…' : emptyLabel}</option>}
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      );
    }
    if (column.kind === 'text') {
      return (
        <Textarea
          id={id}
          value={text}
          disabled={disabled}
          maxLength={column.maxLength ?? undefined}
          placeholder={emptyLabel}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
    return (
      <Input
        id={id}
        type={INPUT_TYPES[column.kind] ?? 'text'}
        step={column.kind === 'datetime' ? 1 : column.kind === 'decimal' ? 'any' : undefined}
        value={text}
        disabled={disabled}
        maxLength={column.maxLength ?? undefined}
        placeholder={isPassword ? (isCreate ? 'At least 8 characters' : 'Leave empty to keep the current password') : emptyLabel}
        autoComplete={isPassword ? 'new-password' : 'off'}
        className={column.kind === 'guid' || column.isKey ? 'font-mono text-xs' : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  };

  return (
    <div className={column.kind === 'text' || column.kind === 'list' ? 'flex flex-col gap-1.5 sm:col-span-2' : 'flex flex-col gap-1.5'}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm font-medium text-ink">
        <span>
          {column.name}
          {column.isRequired && !disabled && <span className="text-danger"> *</span>}
        </span>
        <span className="truncate text-xs font-normal text-ink-faint">{isPassword ? 'new password' : column.dbType}</span>
      </label>
      {renderEditor()}
    </div>
  );
}

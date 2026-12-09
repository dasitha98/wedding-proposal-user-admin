'use client';

import { Phone } from 'lucide-react';

import { Checkbox, Input } from '../../../../../shared/components';
import type { UpdateProfileInput } from '../../../domain/entities/Profile';

type ContactDraft = NonNullable<UpdateProfileInput['contact']>;

/** Mirrors the backend's ProfileValidator: digits, spaces, dashes, brackets and a leading +,
 * 7–15 digits in all. Empty is valid and clears the number. */
export function contactPhoneError(phoneNumber: string | undefined): string | null {
  const value = phoneNumber?.trim() ?? '';
  if (!value) return null;
  const digits = value.replace(/\D/g, '').length;
  if (value.length > 20 || !/^\+?[\d\s\-()]+$/.test(value) || digits < 7 || digits > 15) {
    return 'Please enter a valid contact number (digits, spaces, dashes, brackets and a leading +).';
  }
  return null;
}

export function ContactStep({ value, onChange }: { value: ContactDraft; onChange: (patch: Partial<ContactDraft>) => void }) {
  const error = contactPhoneError(value.phoneNumber);

  return (
    <div className="flex flex-col gap-5">
      <Input
        label="Contact Number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="+94 77 123 4567"
        icon={<Phone size={16} />}
        value={value.phoneNumber ?? ''}
        maxLength={20}
        error={error ?? undefined}
        hint="Used for SMS alerts about your requests, and shared only as you choose below."
        onChange={(e) => onChange({ phoneNumber: e.target.value })}
      />
      <div className="flex flex-col gap-1.5">
        <Checkbox
          label="Show my number to people I connect with"
          checked={value.showToConnections ?? true}
          onChange={(e) => onChange({ showToConnections: e.target.checked })}
        />
        <p className="pl-7 text-xs text-ink-muted">
          Connections who are Gold members can see it. If you send a request as a Gold member, whoever accepts it can see
          it too.
        </p>
      </div>
    </div>
  );
}

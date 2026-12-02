'use client';

import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { Button, Checkbox, Modal, Textarea } from '../../../../shared/components';
import { cn } from '../../../../shared/utils/cn';
import { MAX_REPORT_DETAILS, REPORT_REASONS, useReportMutation, type ReportReason } from '../../data/api/safetyApi';

interface ReportDialogProps {
  profileId: string;
  profileName: string;
  /** Set when reporting a single message from a chat. */
  messageId?: string;
  onClose: () => void;
  onReported?: (blocked: boolean) => void;
}

/** Mount it only while open — each mount starts with an empty form. */
export function ReportDialog({ profileId, profileName, messageId, onClose, onReported }: ReportDialogProps) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [report, { isLoading }] = useReportMutation();

  const handleSubmit = async () => {
    setError(null);
    if (!reason) {
      setError('Choose a reason.');
      return;
    }
    const trimmed = details.trim();
    if (reason === 'other' && !trimmed) {
      setError('Please describe the problem.');
      return;
    }
    try {
      const result = await report({ profileId, reason, details: trimmed || undefined, messageId, block: alsoBlock }).unwrap();
      setIsDone(true);
      onReported?.(result.blocked);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <Modal open onClose={onClose} title={messageId ? 'Report message' : `Report ${profileName}`}>
      {isDone ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <ShieldCheck size={40} className="text-primary-dark" />
          <p className="font-semibold text-ink">Thanks for letting us know</p>
          <p className="text-sm text-ink-muted">
            Our team will review this report.
            {alsoBlock && ` ${profileName} is now blocked and can no longer contact you.`}
          </p>
          <Button className="mt-2" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-muted">Reports are confidential — {profileName} won&apos;t know who reported them.</p>

          <fieldset className="flex flex-col gap-1">
            <legend className="sr-only">Reason</legend>
            {REPORT_REASONS.map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-sunken',
                  reason === option.value && 'bg-primary-tint'
                )}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={option.value}
                  checked={reason === option.value}
                  onChange={() => setReason(option.value)}
                  className="accent-primary-dark"
                />
                {option.label}
              </label>
            ))}
          </fieldset>

          <Textarea
            label={reason === 'other' ? 'What happened? (required)' : 'Details (optional)'}
            value={details}
            maxLength={MAX_REPORT_DETAILS}
            onChange={(e) => setDetails(e.target.value)}
          />

          <Checkbox label={`Also block ${profileName}`} checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} />

          {error && <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button loading={isLoading} disabled={!reason} onClick={handleSubmit}>
              Submit report
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

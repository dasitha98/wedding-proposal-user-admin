'use client';

import { useState } from 'react';

import { Button, Modal } from '../../../../shared/components';
import { useBlockMutation, useUnblockMutation } from '../../data/api/safetyApi';

interface BlockDialogProps {
  profileId: string;
  profileName: string;
  /** true = this dialog unblocks; false = it blocks. */
  isBlocked: boolean;
  onClose: () => void;
  onChanged?: (nowBlocked: boolean) => void;
}

/** Confirm-then-block (or unblock). Mount it only while open. */
export function BlockDialog({ profileId, profileName, isBlocked, onClose, onChanged }: BlockDialogProps) {
  const [block, blockState] = useBlockMutation();
  const [unblock, unblockState] = useUnblockMutation();
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setError(null);
    try {
      if (isBlocked) await unblock(profileId).unwrap();
      else await block(profileId).unwrap();
      onChanged?.(!isBlocked);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <Modal open onClose={onClose} title={isBlocked ? `Unblock ${profileName}?` : `Block ${profileName}?`}>
      <p className="text-sm text-ink-muted">
        {isBlocked
          ? 'They will be able to find your profile and send you requests again. Your previous connection is not restored.'
          : 'They won’t be able to see your profile, send you requests or message you, and you won’t see them. Your connection and conversation with them will be hidden. They aren’t notified.'}
      </p>
      {error && <p className="mt-3 rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={isBlocked ? 'primary' : 'danger'}
          loading={blockState.isLoading || unblockState.isLoading}
          onClick={handleConfirm}
        >
          {isBlocked ? 'Unblock' : 'Block'}
        </Button>
      </div>
    </Modal>
  );
}

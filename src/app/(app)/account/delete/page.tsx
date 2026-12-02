'use client';

import { AlertTriangle, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useAppDispatch } from '../../../../core/store/hooks';
import { signedOut } from '../../../../features/auth/presentation/state/authSlice';
import { useDeleteAccountMutation, useGetCurrentUserQuery } from '../../../../features/users/data/api/usersApi';
import { Button, Checkbox, Input, Modal } from '../../../../shared/components';
import { Card } from '../../../../shared/components/Card';
import { FullPageSpinner } from '../../../../shared/components/Spinner';

export default function DeleteAccountPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: currentUser, isLoading } = useGetCurrentUserQuery();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteAccountMutation();

  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsPassword = currentUser?.hasPassword ?? true;

  const handleContinue = () => {
    setError(null);
    if (!understood) {
      setError('Please confirm that you understand this is permanent.');
      return;
    }
    if (needsPassword && !password) {
      setError('Enter your password.');
      return;
    }
    setConfirming(true);
  };

  const handleDelete = async () => {
    try {
      await deleteAccount({ password: needsPassword ? password : undefined }).unwrap();
      // The account (and its sessions) no longer exist — just clear the local session.
      dispatch(signedOut());
      router.replace('/sign-in');
    } catch (err) {
      setConfirming(false);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  if (isLoading) return <FullPageSpinner />;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Delete Account</h1>
        <p className="mt-1 text-sm text-ink-muted">Permanently remove your account and all of your data.</p>
      </div>

      <Card className="flex flex-col gap-5 p-6">
        <div className="flex gap-3 rounded-xl bg-danger-tint p-4 text-sm text-ink">
          <AlertTriangle size={20} className="shrink-0 text-danger" />
          <p>
            This permanently deletes your account, your profile and photos, your connections, saved profiles and all your
            conversations. This cannot be undone.
          </p>
        </div>

        {needsPassword ? (
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            icon={<Lock size={16} />}
            placeholder="Enter your password to confirm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        ) : (
          <p className="text-sm text-ink-muted">You sign in with Google, so no password is needed.</p>
        )}

        <Checkbox label="I understand this is permanent" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />

        {error && <p className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">{error}</p>}

        <Button variant="danger" onClick={handleContinue}>
          Delete my account
        </Button>
      </Card>

      <Modal open={confirming} onClose={() => setConfirming(false)} title="Delete account permanently?">
        <p className="text-sm text-ink-muted">All of your data will be erased right away and you will be signed out.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="danger" loading={isDeleting} onClick={handleDelete}>
            Delete forever
          </Button>
        </div>
      </Modal>
    </div>
  );
}

'use client';

import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useGetBlockedQuery, type BlockedProfile } from '../../../../features/safety/data/api/safetyApi';
import { BlockDialog } from '../../../../features/safety/presentation/components/BlockDialog';
import { Avatar, Button, EmptyState } from '../../../../shared/components';
import { Card } from '../../../../shared/components/Card';
import { ErrorState } from '../../../../shared/components/EmptyState';
import { FullPageSpinner } from '../../../../shared/components/Spinner';

export default function BlockedProfilesPage() {
  const { data, isLoading, error, refetch } = useGetBlockedQuery();
  const [unblocking, setUnblocking] = useState<BlockedProfile | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Blocked Profiles</h1>
        <p className="mt-1 text-sm text-ink-muted">Blocked people can&apos;t see your profile, send you requests or message you.</p>
      </div>

      {isLoading ? (
        <FullPageSpinner />
      ) : error ? (
        <ErrorState message="We couldn't load your blocked profiles." onRetry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={<ShieldCheck size={24} />} title="No blocked profiles" description="Profiles you block will appear here." />
      ) : (
        <Card className="divide-y divide-border overflow-hidden p-0">
          {data.map((item) => (
            <div key={item.profile.id} className="flex items-center gap-3 px-5 py-4">
              <Avatar src={item.profile.photo} name={item.profile.name} size={44} />
              <div className="min-w-0 flex-1">
                <Link href={`/profiles/${item.profile.id}`} className="truncate text-sm font-semibold text-ink hover:underline">
                  {item.profile.name}
                </Link>
                <p className="text-xs text-ink-faint">Blocked {new Date(item.blockedAt).toLocaleDateString()}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setUnblocking(item)}>
                Unblock
              </Button>
            </div>
          ))}
        </Card>
      )}

      {unblocking && (
        <BlockDialog
          profileId={unblocking.profile.id}
          profileName={unblocking.profile.name}
          isBlocked
          onClose={() => setUnblocking(null)}
        />
      )}
    </div>
  );
}

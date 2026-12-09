'use client';

import { Ban, Flag, MapPin } from 'lucide-react';
import { use, useState } from 'react';

import { useAuth } from '../../../../features/auth/presentation/hooks/useAuth';
import { BlockDialog } from '../../../../features/safety/presentation/components/BlockDialog';
import { ReportDialog } from '../../../../features/safety/presentation/components/ReportDialog';
import { Button } from '../../../../shared/components';
import { useGetProfileQuery } from '../../../../features/profile/data/api/profileApi';
import { getFullName } from '../../../../features/profile/domain/entities/Profile';
import { ProfileActionBar } from '../../../../features/profile/presentation/components/ProfileActionBar';
import { ProfileDetailSections } from '../../../../features/profile/presentation/components/ProfileDetailSections';
import { ProfileGallery } from '../../../../features/profile/presentation/components/ProfileGallery';
import { ErrorState } from '../../../../shared/components/EmptyState';
import { Skeleton } from '../../../../shared/components/Skeleton';

export default function ProfileDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: profile, isLoading, error, refetch } = useGetProfileQuery(id);
  const { isSignedIn } = useAuth();
  const [dialog, setDialog] = useState<'report' | 'block' | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        <Skeleton className="aspect-4/5 w-full rounded-2xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return <ErrorState message="This profile could not be found." onRetry={refetch} />;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
      <div className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start">
        <ProfileGallery
          photos={profile.photos}
          name={getFullName(profile)}
          isVerified={profile.verification.identityVerified}
          privatePhotosAccess={profile.access.privatePhotos}
        />
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            {getFullName(profile)}, {profile.age}
          </h1>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink-muted">
            <MapPin size={14} /> {profile.city} ·{' '}
            {profile.isOnline && <span className="inline-block h-2 w-2 rounded-full bg-primary-dark" aria-hidden />}
            {profile.lastActiveLabel}
          </p>
        </div>
        {profile.isBlocked ? (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-sunken p-4">
            <Ban size={18} className="text-danger" />
            <p className="flex-1 text-sm text-ink">You blocked {getFullName(profile)}.</p>
            <Button size="sm" variant="secondary" onClick={() => setDialog('block')}>
              Unblock
            </Button>
          </div>
        ) : (
          <ProfileActionBar profile={profile} />
        )}
        {isSignedIn && (
          <div className="flex gap-4 text-sm">
            <button onClick={() => setDialog('report')} className="flex items-center gap-1.5 text-ink-muted hover:text-ink">
              <Flag size={14} /> Report
            </button>
            {!profile.isBlocked && (
              <button onClick={() => setDialog('block')} className="flex items-center gap-1.5 text-ink-muted hover:text-danger">
                <Ban size={14} /> Block
              </button>
            )}
          </div>
        )}
      </div>

      {dialog === 'report' && (
        <ReportDialog profileId={profile.id} profileName={getFullName(profile)} onClose={() => setDialog(null)} />
      )}
      {dialog === 'block' && (
        <BlockDialog
          profileId={profile.id}
          profileName={getFullName(profile)}
          isBlocked={profile.isBlocked}
          onClose={() => setDialog(null)}
        />
      )}

      <ProfileDetailSections profile={profile} />
    </div>
  );
}

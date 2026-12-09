'use client';

import { BadgeCheck, EyeOff, Gem, Lock } from 'lucide-react';
import { useState } from 'react';

import { useSubscriptionPrompt } from '../../../subscription/presentation/context/SubscriptionPromptContext';
import { Button } from '../../../../shared/components';
import { cn } from '../../../../shared/utils/cn';
import type { AccessState, ViewedPhoto } from '../../domain/entities/Profile';

interface ProfileGalleryProps {
  photos: ViewedPhoto[];
  name: string;
  isVerified?: boolean;
  /** Why locked private photos are locked, to pick the message and call-to-action. */
  privatePhotosAccess: AccessState;
}

export function ProfileGallery({ photos, name, isVerified, privatePhotosAccess }: ProfileGalleryProps) {
  const [active, setActive] = useState(0);
  const photo = photos[active];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-2xl bg-surface-sunken sm:aspect-square">
        {photo?.uri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.uri} alt={name} className="h-full w-full object-cover" />
        ) : photo ? (
          <LockedPhoto access={privatePhotosAccess} />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-6xl text-ink-faint">
            {name.charAt(0)}
          </div>
        )}
        {isVerified && (
          <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
            <BadgeCheck size={14} className="text-primary-dark" /> Verified
          </div>
        )}
        {/* A private photo the viewer may see (their own, or unlocked): say it's private. */}
        {photo?.uri && photo.isBlurred && (
          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
            <EyeOff size={13} /> Private
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {photos.map((p, i) => (
            <button
              key={(p.uri ?? 'locked') + i}
              onClick={() => setActive(i)}
              aria-label={p.uri ? `Photo ${i + 1}` : `Photo ${i + 1} (locked)`}
              className={cn(
                'h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-colors',
                i === active ? 'border-primary-dark' : 'border-transparent opacity-70 hover:opacity-100'
              )}
            >
              {p.uri ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.uri} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-linear-to-br from-ink/80 to-ink">
                  <Lock size={16} className="text-primary" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LockedPhoto({ access }: { access: AccessState }) {
  const { promptSubscription } = useSubscriptionPrompt();
  const needsSubscription = access === 'subscriptionRequired';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-linear-to-br from-[#2a2a2a] to-black px-8 text-center text-white">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
        <Lock size={24} className="text-primary" />
      </span>
      <p className="font-display text-lg font-semibold">Private photo</p>
      <p className="text-sm text-white/70">
        {needsSubscription
          ? 'Subscribe to Gold to see this member’s private photos.'
          : 'Private photos become visible once you are connected.'}
      </p>
      {needsSubscription && (
        <Button size="sm" onClick={() => promptSubscription('lockedContent')}>
          <Gem size={15} /> Subscribe to unlock
        </Button>
      )}
    </div>
  );
}

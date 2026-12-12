'use client';

import { Megaphone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Skeleton } from '../../../../shared/components';
import { cn } from '../../../../shared/utils/cn';
import { useGetAdvertisementsQuery } from '../../data/api/advertisementsApi';
import { AdCard } from './AdCard';

/** Where the "Your ad here" card leads, e.g. 'mailto:…' or 'https://wa.me/…'. Not a link while null. */
const ADVERTISE_CONTACT_HREF: string | null = null;

/**
 * The ads in the left menu, managed by super admins (Admin → Advertisements). Two cards fit;
 * more scroll within this list only, with a fade at the bottom while there is more to see.
 * With fewer than two ads the free space offers itself to advertisers.
 */
export function SidebarAds() {
  const { data: ads = [], isLoading } = useGetAdvertisementsQuery(undefined, { pollingInterval: 10 * 60_000 });
  const listRef = useRef<HTMLDivElement>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  const updateFade = useCallback(() => {
    const list = listRef.current;
    if (list) setHasMoreBelow(list.scrollTop + list.clientHeight < list.scrollHeight - 4);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(updateFade);
    observer.observe(list);
    return () => observer.disconnect();
  }, [updateFade, ads.length]);

  return (
    <section aria-label="Sponsored" className="flex min-h-0 flex-col px-3 pt-5 pb-3">
      <div className="mb-2 flex items-center gap-2 px-1">
        <span className="text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">Sponsored</span>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>

      <div className="relative flex min-h-0 flex-col">
        <div
          ref={listRef}
          onScroll={updateFade}
          className="ads-scroll flex max-h-[18.5rem] min-h-0 snap-y snap-mandatory flex-col gap-2.5 overflow-y-auto overscroll-contain pr-0.5"
        >
          {isLoading ? (
            <>
              <Skeleton className="h-36 shrink-0 rounded-2xl" />
              <Skeleton className="h-36 shrink-0 rounded-2xl" />
            </>
          ) : (
            <>
              {ads.map((ad) => (
                <AdCard key={ad.id} ad={ad} />
              ))}
              {ads.length < 2 && <AdvertiseHereCard />}
            </>
          )}
        </div>
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-10 rounded-b-2xl bg-linear-to-t from-surface to-transparent transition-opacity',
            hasMoreBelow ? 'opacity-100' : 'opacity-0'
          )}
        />
      </div>
    </section>
  );
}

function AdvertiseHereCard() {
  const className =
    'relative flex h-36 shrink-0 snap-start flex-col items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-dashed border-primary bg-linear-to-br from-surface to-primary-tint p-3 text-center';
  const content = (
    <>
      <span aria-hidden className="offer-shine pointer-events-none absolute inset-y-[-40%] left-0 w-14 rotate-[20deg] bg-primary/15" />
      <span className="offer-float flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary text-ink shadow-glow">
        <Megaphone size={18} />
      </span>
      <span className="relative mt-2 font-display text-base leading-tight font-semibold text-ink">Your ad here</span>
      <span className="relative mt-0.5 text-[11px] leading-snug text-ink-muted">Promote your wedding business to our members</span>
    </>
  );

  if (!ADVERTISE_CONTACT_HREF) return <div className={className}>{content}</div>;
  return (
    <a href={ADVERTISE_CONTACT_HREF} className={cn(className, 'transition-shadow hover:shadow-card')}>
      {content}
    </a>
  );
}

'use client';

import { ArrowUpRight, Megaphone } from 'lucide-react';
import { useEffect, useState } from 'react';

import { cn } from '../../../../shared/utils/cn';
import { ADVERTISE_CONTACT_HREF, SIDEBAR_ADS } from '../../data/sidebarAds';
import type { Advertisement } from '../../domain/entities/Advertisement';

const ROTATE_MS = 7_000;

/**
 * The advertising space in the left menu. It fills the height its flex parent has spare, within
 * limits, so it suits both short and tall screens.
 */
export function SidebarAds() {
  return (
    <section aria-label="Advertisements" className="flex max-h-80 min-h-48 flex-1 flex-col px-3 pt-5 pb-3">
      {SIDEBAR_ADS.length > 0 ? <AdCarousel ads={SIDEBAR_ADS} /> : <EmptyAdSlot />}
    </section>
  );
}

function AdCarousel({ ads }: { ads: Advertisement[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Restarts on every change, so a hand-picked ad also gets its full time.
  useEffect(() => {
    if (ads.length < 2 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setActiveIndex((activeIndex + 1) % ads.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, ads.length, isPaused]);

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="relative min-h-0 flex-1">
        {ads.map((ad, index) => (
          <AdCard key={ad.id} ad={ad} isActive={index === activeIndex} />
        ))}
      </div>

      {ads.length > 1 && (
        <div className="flex shrink-0 justify-center pt-1">
          {ads.map((ad, index) => (
            <button
              key={ad.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show ad ${index + 1} of ${ads.length}: ${ad.advertiser}`}
              aria-current={index === activeIndex}
              className="group/dot px-1 py-2"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all',
                  index === activeIndex ? 'w-5 bg-primary' : 'w-1.5 bg-border-strong group-hover/dot:bg-primary-dark'
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AdCard({ ad, isActive }: { ad: Advertisement; isActive: boolean }) {
  return (
    <a
      href={ad.href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      inert={!isActive}
      className={cn(
        'group absolute inset-0 flex flex-col justify-end overflow-hidden rounded-2xl bg-linear-to-br from-[#2e2e2e] to-[#0b0b0b] p-3.5 text-white shadow-card transition-[opacity,box-shadow] duration-500 hover:shadow-elevated',
        isActive ? 'opacity-100' : 'opacity-0'
      )}
    >
      {ad.imageUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- ads may be hosted on any domain */}
          <img
            src={ad.imageUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/90 via-black/55 to-black/5" />
        </>
      ) : (
        <span aria-hidden className="absolute -top-14 -right-12 h-40 w-40 rounded-full bg-primary/25 blur-2xl" />
      )}

      <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
        Sponsored
      </span>

      <span className="relative truncate text-[11px] font-semibold text-primary-light">{ad.advertiser}</span>
      <span className="relative mt-0.5 line-clamp-2 font-display text-lg leading-tight font-semibold">{ad.headline}</span>
      {ad.description && <span className="relative mt-1 line-clamp-2 text-xs leading-snug text-white/80">{ad.description}</span>}
      <span className="relative mt-2.5 inline-flex max-w-full items-center gap-1 self-start rounded-full bg-linear-to-r from-primary-light to-primary px-3 py-1.5 text-xs font-bold text-ink">
        <span className="truncate">{ad.ctaLabel ?? 'Learn more'}</span>
        <ArrowUpRight
          size={14}
          className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </span>
    </a>
  );
}

function EmptyAdSlot() {
  const className =
    'relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-dashed border-primary bg-linear-to-br from-surface to-primary-tint p-4 text-center';
  const content = (
    <>
      <span aria-hidden className="offer-shine pointer-events-none absolute inset-y-[-40%] left-0 w-14 rotate-[20deg] bg-primary/15" />
      <span className="offer-float flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary-light to-primary text-ink shadow-glow">
        <Megaphone size={20} />
      </span>
      <span className="relative mt-3 font-display text-lg leading-tight font-semibold text-ink">Your ad here</span>
      <span className="relative mt-1 text-xs leading-snug text-ink-muted">Promote your wedding business to our members</span>
    </>
  );

  if (!ADVERTISE_CONTACT_HREF) return <div className={className}>{content}</div>;
  return (
    <a href={ADVERTISE_CONTACT_HREF} className={cn(className, 'transition-shadow hover:shadow-card')}>
      {content}
    </a>
  );
}

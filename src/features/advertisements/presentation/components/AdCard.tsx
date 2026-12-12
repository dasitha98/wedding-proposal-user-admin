import { ArrowUpRight } from 'lucide-react';

import { resolveMediaUrl } from '../../../../core/api/apiClient';
import { cn } from '../../../../shared/utils/cn';
import type { Advertisement } from '../../domain/entities/Advertisement';

type AdCardContent = Pick<Advertisement, 'advertiser' | 'headline' | 'imageUrl' | 'linkUrl' | 'ctaLabel'>;

/**
 * One ad as it appears in the left menu: the picture fills the card and the text sits on a dark
 * fade at the bottom. With `preview` it is not a link (for the admin editor).
 */
export function AdCard({ ad, preview, className }: { ad: AdCardContent; preview?: boolean; className?: string }) {
  const classes = cn(
    'group relative flex h-36 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl bg-linear-to-br from-[#2e2e2e] to-[#0b0b0b] p-3 text-white shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-elevated',
    className
  );

  const content = (
    <>
      {ad.imageUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- ad images come from the CDN */}
          <img
            src={resolveMediaUrl(ad.imageUrl)}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/90 via-black/45 to-black/0" />
        </>
      ) : (
        <span aria-hidden className="absolute -top-12 -right-10 h-32 w-32 rounded-full bg-primary/25 blur-2xl" />
      )}

      <span className="absolute top-2 left-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white/90 uppercase backdrop-blur-sm">
        Ad
      </span>

      <span className="relative truncate text-[11px] font-semibold text-primary-light">{ad.advertiser || 'Advertiser'}</span>
      <span className="relative line-clamp-2 font-display text-[15px] leading-snug font-semibold">{ad.headline || 'Headline'}</span>
      <span className="relative mt-2 inline-flex max-w-full items-center gap-1 self-start rounded-full bg-linear-to-r from-primary-light to-primary px-2.5 py-1 text-[11px] font-bold text-ink">
        <span className="truncate">{ad.ctaLabel || 'Learn more'}</span>
        <ArrowUpRight size={13} className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </>
  );

  if (preview) return <div className={classes}>{content}</div>;
  return (
    <a href={ad.linkUrl} target="_blank" rel="sponsored noopener noreferrer" aria-label={`${ad.advertiser}: ${ad.headline} (ad, opens in a new tab)`} className={classes}>
      {content}
    </a>
  );
}

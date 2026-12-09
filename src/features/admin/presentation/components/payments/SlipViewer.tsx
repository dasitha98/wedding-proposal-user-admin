'use client';

import { ExternalLink, FileText, ImageOff, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';

import { cn } from '../../../../../shared/utils/cn';

interface SlipViewerProps {
  url: string | null;
  contentType: string | null;
  fileName: string | null;
}

/**
 * Shows the bank slip large enough to read: images with click-to-zoom, PDFs inline. The link
 * is signed and short-lived, so reopening the dialog fetches a fresh one.
 */
export function SlipViewer({ url, contentType, fileName }: SlipViewerProps) {
  const [zoomed, setZoomed] = useState(false);

  if (!url) {
    return (
      <div className="flex h-full min-h-72 flex-col items-center justify-center gap-2 rounded-2xl bg-surface-sunken text-ink-faint">
        <ImageOff size={36} />
        <p className="text-sm">No slip uploaded yet</p>
      </div>
    );
  }

  const isPdf = contentType === 'application/pdf';
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="relative min-h-72 flex-1 overflow-auto rounded-2xl bg-[#1a1a1a]">
        {isPdf ? (
          <iframe src={url} title="Bank slip" className="h-[60vh] w-full rounded-2xl bg-white" />
        ) : (
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className={cn('block w-full', zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in')}
            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed link, not optimisable */}
            <img
              src={url}
              alt="Bank slip"
              className={cn('mx-auto transition-all duration-200', zoomed ? 'max-w-none' : 'max-h-[60vh] w-auto object-contain')}
            />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
        <span className="flex min-w-0 items-center gap-1.5">
          <FileText size={14} className="shrink-0" />
          <span className="truncate">{fileName ?? (isPdf ? 'slip.pdf' : 'slip')}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {!isPdf && (
            <button type="button" onClick={() => setZoomed((z) => !z)} className="flex items-center gap-1 font-semibold hover:text-ink">
              {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />} {zoomed ? 'Fit' : 'Zoom'}
            </button>
          )}
          <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 font-semibold hover:text-ink">
            Open <ExternalLink size={13} />
          </a>
        </span>
      </div>
    </div>
  );
}

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '../../../../../shared/utils/cn';

interface CopyFieldProps {
  label: string;
  value: string;
  emphasize?: boolean;
  tone?: 'dark' | 'light';
}

/** A label/value pair with a copy button that confirms with a check mark. */
export function CopyField({ label, value, emphasize = false, tone = 'dark' }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked (permissions/insecure origin); the value stays selectable.
    }
  };

  const dark = tone === 'dark';
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <p className={cn('text-[11px] font-medium tracking-wider uppercase', dark ? 'text-white/50' : 'text-ink-muted')}>{label}</p>
        <p
          className={cn(
            'truncate font-semibold select-all',
            dark ? 'text-white' : 'text-ink',
            emphasize && 'font-mono text-lg font-bold tracking-wider'
          )}
        >
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        className={cn(
          'flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-bold transition-colors',
          copied
            ? 'border-primary bg-primary text-ink'
            : dark
              ? 'border-primary/50 text-primary hover:bg-primary/10'
              : 'border-border-strong text-ink hover:bg-surface-sunken'
        )}
      >
        {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

import { CheckCircle2, CloudUpload, FileText, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from 'react';

import { cn } from '../../../../../shared/utils/cn';

const DEFAULT_ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

interface SlipDropzoneProps {
  file: File | null;
  onChange: (file: File | null) => void;
  maxBytes: number | null;
  acceptedTypes: string[] | null;
  disabled?: boolean;
}

/**
 * Drag-and-drop (or click to browse) for the bank slip, with an instant preview. Type and
 * size are checked here for quick feedback; the server re-checks the real file type.
 */
export function SlipDropzone({ file, onChange, maxBytes, acceptedTypes, disabled = false }: SlipDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const limit = maxBytes ?? DEFAULT_MAX_BYTES;
  const accepted = acceptedTypes ?? DEFAULT_ACCEPTED;
  const megabytes = Math.round(limit / (1024 * 1024));

  const preview = useMemo(() => (file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const accept = (candidate: File | undefined) => {
    if (!candidate) return;
    if (!accepted.includes(candidate.type)) {
      setError('Please choose a JPG, PNG or WebP photo, or a PDF.');
      return;
    }
    if (candidate.size > limit) {
      setError(`That file is too large. Slips must be ${megabytes}MB or smaller.`);
      return;
    }
    setError(null);
    onChange(candidate);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) accept(e.dataTransfer.files[0]);
  };

  const input = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      accept={accepted.join(',')}
      className="sr-only"
      disabled={disabled}
      onChange={(e) => {
        accept(e.target.files?.[0]);
        e.target.value = '';
      }}
    />
  );

  if (file) {
    return (
      <div className="flex gap-4 rounded-2xl border-2 border-primary bg-primary-tint/60 p-3">
        {input}
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local blob preview, not a remote image
          <img src={preview} alt="Selected bank slip" className="h-32 w-24 shrink-0 rounded-lg object-cover shadow-card" />
        ) : (
          <div className="flex h-32 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-border bg-surface">
            <FileText size={34} className="text-danger" />
            <span className="text-[11px] font-bold text-danger">PDF</span>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
          <p className="flex items-center gap-1 text-xs font-bold text-primary-dark">
            <CheckCircle2 size={14} /> Ready to submit
          </p>
          <p className="truncate font-semibold text-ink">{file.name}</p>
          <p className="text-xs text-ink-muted">{(file.size / 1024).toFixed(0)} KB</p>
          <div className="mt-1 flex gap-4 text-sm font-semibold">
            <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="flex items-center gap-1 text-ink hover:underline">
              <RefreshCw size={14} /> Replace
            </button>
            <button type="button" disabled={disabled} onClick={() => onChange(null)} className="flex items-center gap-1 text-danger hover:underline">
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all duration-200',
          isDragging ? 'scale-[1.01] border-primary-dark bg-primary-tint' : 'border-primary bg-primary-tint/40 hover:bg-primary-tint',
          disabled && 'cursor-not-allowed opacity-60'
        )}
      >
        {input}
        <span className={cn('flex h-14 w-14 items-center justify-center rounded-full bg-primary/25 transition-transform', isDragging && '-translate-y-1')}>
          <CloudUpload size={26} className="text-primary-dark" />
        </span>
        <span className="text-base font-semibold text-ink">{isDragging ? 'Drop your slip here' : 'Drag & drop your bank slip'}</span>
        <span className="text-sm text-ink-muted">
          or <span className="font-semibold text-primary-dark underline">browse files</span>
        </span>
        <span className="text-xs text-ink-faint">JPG, PNG, WebP or PDF · up to {megabytes}MB</span>
      </label>
      {error && (
        <p role="alert" className="mt-2 rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

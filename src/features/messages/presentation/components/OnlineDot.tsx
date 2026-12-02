import { cn } from '../../../../shared/utils/cn';

/** Small "online now" marker, laid over an avatar's corner. */
export function OnlineDot({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Online"
      className={cn('block h-3 w-3 rounded-full border-2 border-surface bg-primary-dark', className)}
    />
  );
}

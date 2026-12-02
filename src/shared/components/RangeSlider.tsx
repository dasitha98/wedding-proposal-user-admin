'use client';

interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  ariaLabel?: [string, string];
}

const thumbClasses = [
  'pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent',
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5',
  '[&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
  '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary-dark [&::-webkit-slider-thumb]:bg-white',
  '[&::-webkit-slider-thumb]:shadow',
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5',
  '[&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full',
  '[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary-dark [&::-moz-range-thumb]:bg-white',
  '[&::-moz-range-track]:bg-transparent',
  'focus-visible:outline-none',
].join(' ');

export function RangeSlider({ min, max, step = 1, value, onChange, ariaLabel = ['Minimum', 'Maximum'] }: RangeSliderProps) {
  const [low, high] = value;
  const span = max - min || 1;
  const lowPct = ((low - min) / span) * 100;
  const highPct = ((high - min) / span) * 100;

  return (
    <div className="relative h-5 w-full">
      <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-surface-sunken" />
      <div
        className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary-dark"
        style={{ left: `${lowPct}%`, right: `${100 - highPct}%` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={low}
        aria-label={ariaLabel[0]}
        onChange={(e) => onChange([Math.min(Number(e.target.value), high), high])}
        className={thumbClasses}
        // Keep the low thumb grabbable when both thumbs sit at the max end.
        style={{ zIndex: low >= max - step ? 2 : 1 }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={high}
        aria-label={ariaLabel[1]}
        onChange={(e) => onChange([low, Math.max(Number(e.target.value), low)])}
        className={thumbClasses}
      />
    </div>
  );
}

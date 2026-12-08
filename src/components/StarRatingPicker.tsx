import { useId, useState } from 'react';
import { isEditableRatingText, roundToOneDecimal } from '../lib/reviewValidation';

interface StarRatingPickerProps {
  ratingText: string;
  onRatingTextChange: (nextText: string) => void;
  disabled?: boolean;
}

export function StarRatingPicker({
  ratingText,
  onRatingTextChange,
  disabled = false,
}: StarRatingPickerProps) {
  const baseId = useId();
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const parsedNumeric = ratingText.trim() === '' ? 0 : Number(ratingText);
  const currentNumeric = Number.isFinite(parsedNumeric)
    ? Math.max(0, Math.min(5, parsedNumeric))
    : 0;

  const displayValue = hoverRating !== null ? hoverRating : currentNumeric;

  const selectRating = (val: number) => {
    if (disabled) return;
    const clamped = roundToOneDecimal(Math.max(0, Math.min(5, val)));
    onRatingTextChange(clamped.toFixed(1));
  };

  const handleStarPointerMove = (
    e: React.MouseEvent<HTMLButtonElement>,
    starIndex: number
  ) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    setHoverRating(isLeftHalf ? starIndex - 0.5 : starIndex);
  };

  const handleStarClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    starIndex: number
  ) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    const nextValue = isLeftHalf ? starIndex - 0.5 : starIndex;
    selectRating(nextValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      selectRating(Math.min(5, currentNumeric + 0.5));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      selectRating(Math.max(0, currentNumeric - 0.5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectRating(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectRating(5);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (isEditableRatingText(val)) {
      onRatingTextChange(val);
    }
  };

  const handleTextBlur = () => {
    if (ratingText.trim() === '') return;
    const num = Number(ratingText);
    if (Number.isFinite(num)) {
      const clamped = roundToOneDecimal(Math.max(0, Math.min(5, num)));
      onRatingTextChange(clamped.toFixed(1));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1.5"
          role="slider"
          aria-label="Star rating from 0 to 5"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={currentNumeric}
          tabIndex={disabled ? -1 : 0}
          onKeyDown={handleKeyDown}
          onMouseLeave={() => setHoverRating(null)}
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => selectRating(0)}
            className={`h-11 px-3 rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              ratingText !== '' && currentNumeric === 0
                ? 'bg-amber-500/15 border-amber-400/60 text-amber-300'
                : 'bg-[#0A0E17] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
            title="Set rating to 0.0 stars"
          >
            0.0
          </button>

          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((starIndex) => {
              const fillFraction = Math.max(
                0,
                Math.min(1, displayValue - (starIndex - 1))
              );
              const fillPercent = Math.round(fillFraction * 100);
              const clipId = `${baseId}-picker-star-${starIndex}`;

              return (
                <button
                  key={starIndex}
                  type="button"
                  disabled={disabled}
                  onMouseMove={(e) => handleStarPointerMove(e, starIndex)}
                  onClick={(e) => handleStarClick(e, starIndex)}
                  aria-label={`Rate ${starIndex} stars (click left half for ${starIndex - 0.5})`}
                  className="w-11 h-11 flex items-center justify-center rounded-md transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer disabled:opacity-50"
                >
                  <svg viewBox="0 0 24 24" className="w-8 h-8" aria-hidden="true">
                    <defs>
                      <clipPath id={clipId}>
                        <rect
                          x="0"
                          y="0"
                          width={(24 * fillPercent) / 100}
                          height="24"
                        />
                      </clipPath>
                    </defs>
                    <path
                      d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
                      fill="#131B2B"
                      stroke="#334155"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    />
                    {fillPercent > 0 && (
                      <path
                        d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
                        fill="#F59E0B"
                        stroke="#F59E0B"
                        strokeWidth="1.3"
                        strokeLinejoin="round"
                        clipPath={`url(#${clipId})`}
                      />
                    )}
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exact decimal numeric input (0 to 5, max 1 decimal place) */}
        <div className="flex items-center gap-2">
          <label htmlFor={`${baseId}-exact-rating`} className="text-xs text-slate-400 whitespace-nowrap">
            Exact score
          </label>
          <div className="relative flex items-center">
            <input
              id={`${baseId}-exact-rating`}
              type="text"
              inputMode="decimal"
              value={ratingText}
              onChange={handleTextChange}
              onBlur={handleTextBlur}
              disabled={disabled}
              placeholder="0.0"
              className="w-20 h-11 px-3 bg-[#0A0E17] border border-slate-800 rounded-lg text-center font-mono text-base font-semibold tabular-nums text-amber-400 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
            />
            <span className="ml-2 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
              / 5.0
            </span>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        Click star halves for 0.5 steps (like 1.5), tap 0.0, or enter any score from 0 to 5 with 1 decimal place.
      </p>
    </div>
  );
}

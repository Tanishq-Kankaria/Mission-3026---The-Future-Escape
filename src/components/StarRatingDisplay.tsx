import { useId } from 'react';

interface StarRatingDisplayProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const SIZE_CLASSES = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
} as const;

export function StarRatingDisplay({
  rating,
  size = 'md',
  label,
}: StarRatingDisplayProps) {
  const baseId = useId();
  const clamped = Math.max(0, Math.min(5, rating));
  const sizeClass = SIZE_CLASSES[size];

  return (
    <div
      className="inline-flex items-center gap-1"
      role="img"
      aria-label={label ?? `Rated ${clamped.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const fillFraction = Math.max(0, Math.min(1, clamped - (starIndex - 1)));
        const fillPercent = Math.round(fillFraction * 100);
        const clipId = `${baseId}-star-${starIndex}`;

        return (
          <svg
            key={starIndex}
            viewBox="0 0 24 24"
            className={`${sizeClass} shrink-0`}
            aria-hidden="true"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={(24 * fillPercent) / 100} height="24" />
              </clipPath>
            </defs>
            {/* Empty star track */}
            <path
              d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
              fill="#1E293B"
              stroke="#334155"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Fractional amber fill */}
            {fillPercent > 0 && (
              <path
                d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
                fill="#F59E0B"
                stroke="#F59E0B"
                strokeWidth="1.2"
                strokeLinejoin="round"
                clipPath={`url(#${clipId})`}
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}

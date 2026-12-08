import { Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { formatRating } from '../lib/reviewValidation';
import { StarRatingDisplay } from './StarRatingDisplay';

export interface ReviewItem {
  id: string;
  parentName: string;
  rating: number;
  comment: string;
  createdAt: Date | null;
}

interface ReviewCardProps {
  review: ReviewItem;
  canModerate: boolean;
  isDeleting: boolean;
  onDelete: (reviewId: string) => void;
}

function formatReviewDate(date: Date | null): string {
  if (!date) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function ReviewCard({
  review,
  canModerate,
  isDeleting,
  onDelete,
}: ReviewCardProps) {
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#0F1420] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <StarRatingDisplay rating={review.rating} size="sm" />
            <span className="font-mono text-sm font-semibold tabular-nums text-amber-400">
              {formatRating(review.rating)}
            </span>
          </div>

          {canModerate && (
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(review.id)}
              aria-label={`Delete review by ${review.parentName}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </div>

        <p className="text-[15px] text-slate-200 leading-relaxed whitespace-pre-line break-words">
          {review.comment}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
        <span className="font-medium text-slate-200 truncate">{review.parentName}</span>
        <span aria-hidden="true">·</span>
        <time
          dateTime={review.createdAt ? review.createdAt.toISOString() : undefined}
          className="font-mono tabular-nums text-slate-500 whitespace-nowrap"
        >
          {formatReviewDate(review.createdAt)}
        </time>
      </div>
    </motion.article>
  );
}

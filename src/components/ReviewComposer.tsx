import { useState, type RefObject } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { REVIEW_BOUNDS, validateReviewInput } from '../lib/reviewValidation';
import { StarRatingPicker } from './StarRatingPicker';

interface ReviewComposerProps {
  nameInputRef: RefObject<HTMLInputElement | null>;
}

export function ReviewComposer({ nameInputRef }: ReviewComposerProps) {
  const [parentName, setParentName] = useState('');
  const [ratingText, setRatingText] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const validation = validateReviewInput(parentName, ratingText, comment);
    if (!validation.valid) {
      setErrorMessage(validation.error);
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        parentName: validation.data.parentName,
        rating: validation.data.rating,
        comment: validation.data.comment,
        createdAt: serverTimestamp(),
      });

      setParentName('');
      setRatingText('');
      setComment('');
      setSuccessMessage('Thank you for reviewing MISSION 3026: THE FUTURE ESCAPE.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'reviews');
      } catch (formattedError) {
        setErrorMessage(
          formattedError instanceof Error
            ? 'Could not save your review right now. Please try again.'
            : 'Could not save your review right now.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="leave-review"
      aria-labelledby="leave-review-heading"
      className="bg-[#0F1420] border border-slate-800 rounded-xl p-6 sm:p-8"
    >
      <div className="mb-6">
        <p className="text-xs font-mono text-cyan-400 mb-1.5">
          Zephyr Parent Feedback
        </p>
        <h2
          id="leave-review-heading"
          className="font-display text-2xl font-semibold text-slate-100 tracking-tight"
        >
          Leave a Review
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Share your rating from 0 to 5 and tell us what you thought of the future escape room.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div>
          <label
            htmlFor="parent-name-input"
            className="block text-sm font-medium text-slate-200 mb-2"
          >
            Parent Name
          </label>
          <input
            ref={nameInputRef}
            id="parent-name-input"
            type="text"
            value={parentName}
            onChange={(e) => {
              setParentName(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            maxLength={REVIEW_BOUNDS.maxNameLength}
            disabled={isSubmitting}
            placeholder="e.g. Priya Sharma"
            className="w-full h-11 px-4 bg-[#0A0E17] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
            required
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-200 mb-2">
            Star Rating (0 to 5)
          </span>
          <StarRatingPicker
            ratingText={ratingText}
            onRatingTextChange={(val) => {
              setRatingText(val);
              if (errorMessage) setErrorMessage(null);
            }}
            disabled={isSubmitting}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="review-comment-input"
              className="block text-sm font-medium text-slate-200"
            >
              Written Review
            </label>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {comment.length} / {REVIEW_BOUNDS.maxCommentLength}
            </span>
          </div>
          <textarea
            id="review-comment-input"
            rows={4}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            maxLength={REVIEW_BOUNDS.maxCommentLength}
            disabled={isSubmitting}
            placeholder="How was your journey into the year 3026?"
            className="w-full px-4 py-3 bg-[#0A0E17] border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 leading-relaxed focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors resize-y"
            required
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-600 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            {isSubmitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </section>
  );
}

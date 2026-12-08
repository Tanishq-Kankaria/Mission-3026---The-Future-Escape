// Boundaries synchronized with firebase-blueprint.json & firestore.rules
export const REVIEW_BOUNDS = {
  minNameLength: 1,
  maxNameLength: 80,
  minCommentLength: 1,
  maxCommentLength: 1000,
  minRating: 0,
  maxRating: 5,
  maxDecimals: 1,
} as const;

export function hasAtMostOneDecimal(value: number): boolean {
  if (!Number.isFinite(value)) return false;
  return Math.abs(value * 10 - Math.round(value * 10)) < 0.001;
}

export function isValidRatingValue(value: number): boolean {
  return (
    Number.isFinite(value) &&
    value >= REVIEW_BOUNDS.minRating &&
    value <= REVIEW_BOUNDS.maxRating &&
    hasAtMostOneDecimal(value)
  );
}

/**
 * Normalizes a numeric rating string typed by the user.
 * Allows empty string during typing, or digits with at most 1 decimal place in [0, 5].
 */
export function isEditableRatingText(raw: string): boolean {
  if (raw === '') return true;
  if (!/^\d(\.\d?)?$/.test(raw)) return false;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 && num <= 5;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export interface ValidatedReviewInput {
  parentName: string;
  rating: number;
  comment: string;
}

export function validateReviewInput(
  rawName: string,
  rawRatingText: string,
  rawComment: string
): { valid: true; data: ValidatedReviewInput } | { valid: false; error: string } {
  const parentName = rawName.trim();
  const comment = rawComment.trim();

  if (parentName.length < REVIEW_BOUNDS.minNameLength) {
    return { valid: false, error: 'Please enter your name.' };
  }
  if (parentName.length > REVIEW_BOUNDS.maxNameLength) {
    return {
      valid: false,
      error: `Name must be ${REVIEW_BOUNDS.maxNameLength} characters or fewer.`,
    };
  }

  if (rawRatingText.trim() === '') {
    return { valid: false, error: 'Please select a star rating between 0 and 5.' };
  }

  const parsedRating = Number(rawRatingText);
  if (!isValidRatingValue(parsedRating)) {
    return {
      valid: false,
      error: 'Rating must be between 0 and 5 with at most 1 decimal place (such as 1.5).',
    };
  }

  if (comment.length < REVIEW_BOUNDS.minCommentLength) {
    return { valid: false, error: 'Please write a brief review before submitting.' };
  }
  if (comment.length > REVIEW_BOUNDS.maxCommentLength) {
    return {
      valid: false,
      error: `Review must be ${REVIEW_BOUNDS.maxCommentLength} characters or fewer.`,
    };
  }

  return {
    valid: true,
    data: {
      parentName,
      rating: roundToOneDecimal(parsedRating),
      comment,
    },
  };
}

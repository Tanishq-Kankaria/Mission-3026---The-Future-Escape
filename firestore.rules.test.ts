/**
 * Security rules verification suite for MISSION 3026: THE FUTURE ESCAPE.
 * Verifies the Dirty Dozen adversarial payloads against /reviews/{reviewId}.
 *
 * Designed to run against the Firestore Emulator with @firebase/rules-unit-testing
 * when an emulator environment is configured.
 */

export interface ReviewPayload {
  parentName?: unknown;
  rating?: unknown;
  comment?: unknown;
  createdAt?: unknown;
  isVerified?: unknown;
}

export const VALID_REVIEW_BOUNDARIES = {
  minNameLength: 1,
  maxNameLength: 80,
  minCommentLength: 1,
  maxCommentLength: 1000,
  minRating: 0,
  maxRating: 5,
  maxDecimalPlaces: 1,
} as const;

export const DIRTY_DOZEN_PAYLOADS: Array<{ name: string; payload: ReviewPayload }> = [
  {
    name: 'Shadow field injection (isVerified)',
    payload: { parentName: 'Asha', rating: 5, comment: 'Great!', createdAt: 'SERVER_TIME', isVerified: true },
  },
  {
    name: 'Missing required comment field',
    payload: { parentName: 'Asha', rating: 4.5, createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Rating above 5.0 (5.1)',
    payload: { parentName: 'Asha', rating: 5.1, comment: 'Too high', createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Rating below 0.0 (-0.5)',
    payload: { parentName: 'Asha', rating: -0.5, comment: 'Negative', createdAt: 'SERVER_TIME' },
  },
  {
    name: 'More than 1 decimal place (1.55)',
    payload: { parentName: 'Asha', rating: 1.55, comment: 'Two decimals', createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Non-numeric string rating ("4.5")',
    payload: { parentName: 'Asha', rating: '4.5', comment: 'String rating', createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Empty parentName',
    payload: { parentName: '', rating: 4, comment: 'Nameless', createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Oversized parentName (>80 chars)',
    payload: { parentName: 'A'.repeat(81), rating: 4, comment: 'Long name', createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Oversized comment (>1000 chars)',
    payload: { parentName: 'Asha', rating: 4, comment: 'X'.repeat(1001), createdAt: 'SERVER_TIME' },
  },
  {
    name: 'Forged backdated client timestamp',
    payload: { parentName: 'Asha', rating: 4, comment: 'Backdated', createdAt: new Date('2020-01-01T00:00:00Z') },
  },
];

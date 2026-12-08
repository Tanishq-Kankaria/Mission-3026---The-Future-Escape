# Security Specification — MISSION 3026: THE FUTURE ESCAPE

## 1. Data Invariants
1. Every document in `/reviews/{reviewId}` must have a valid alphanumeric/underscore/hyphen document ID (`<= 128` chars).
2. Every review must contain strictly the four allowed keys: `parentName`, `rating`, `comment`, and `createdAt` (no shadow or arbitrary extra fields).
3. `parentName` must be a non-empty string (`1` to `80` characters).
4. `rating` must be a number (`int` or `float`) between `0` and `5` inclusive with at most `1` decimal place (e.g. `0`, `1.5`, `4.2`, `5`).
5. `comment` must be a non-empty string (`1` to `1000` characters).
6. `createdAt` must strictly equal `request.time` (server-enforced timestamp; client-forged timestamps are rejected).
7. Reviews are immutable once created (`update` is denied for all users).
8. Only the verified event organizer (`request.auth.token.email_verified == true && request.auth.token.email == 'tanishq1718.kankaria@gmail.com'`) can delete a review.
9. No PII (`email`, `phone`, `address`) is stored in `/reviews/{reviewId}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection**: `{ parentName: "Asha", rating: 5, comment: "Great!", createdAt: SERVER_TIME, isVerified: true }` -> `PERMISSION_DENIED`
2. **Missing Required Field**: `{ parentName: "Asha", rating: 4.5, createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
3. **Rating Above Maximum (`5.1`)**: `{ parentName: "Asha", rating: 5.1, comment: "Too high", createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
4. **Rating Below Zero (`-0.5`)**: `{ parentName: "Asha", rating: -0.5, comment: "Negative", createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
5. **More Than One Decimal Place (`1.55`)**: `{ parentName: "Asha", rating: 1.55, comment: "Two decimals", createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
6. **Non-Numeric Rating String (`"4.5"`)**: `{ parentName: "Asha", rating: "4.5", comment: "String rating", createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
7. **Empty Parent Name (`""`)**: `{ parentName: "", rating: 4, comment: "Nameless", createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
8. **Oversized Parent Name (`> 80` chars)**: `{ parentName: "A".repeat(81), rating: 4, comment: "Long name", createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
9. **Oversized Comment (`> 1000` chars)**: `{ parentName: "Asha", rating: 4, comment: "X".repeat(1001), createdAt: SERVER_TIME }` -> `PERMISSION_DENIED`
10. **Forged Client Timestamp**: `{ parentName: "Asha", rating: 4, comment: "Backdated", createdAt: new Date('2020-01-01') }` -> `PERMISSION_DENIED`
11. **Unauthorized Update (Review Tampering)**: Updating an existing review's `rating` or `comment` as any user -> `PERMISSION_DENIED`
12. **Unauthorized Delete (Unverified or Non-Admin User)**: Deleting a review while unauthenticated, signed in as another email, or with `email_verified: false` -> `PERMISSION_DENIED`

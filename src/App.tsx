import { useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { AlertCircle, Compass, LogIn, LogOut, MessageSquare } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  ORGANIZER_EMAIL,
} from './firebase';
import { formatRating } from './lib/reviewValidation';
import { ReviewCard, type ReviewItem } from './components/ReviewCard';
import { ReviewComposer } from './components/ReviewComposer';
import { StarRatingDisplay } from './components/StarRatingDisplay';

const HERO_IMAGE_PATH = '/src/assets/images/hero_command_deck_1796709610141.jpg';

export default function App() {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    const reviewsPath = 'reviews';
    const reviewsQuery = query(
      collection(db, reviewsPath),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const loaded: ReviewItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as {
            parentName?: unknown;
            rating?: unknown;
            comment?: unknown;
            createdAt?: Timestamp | null;
          };
          const createdAtDate =
            data.createdAt && typeof data.createdAt.toDate === 'function'
              ? data.createdAt.toDate()
              : null;

          return {
            id: docSnap.id,
            parentName: typeof data.parentName === 'string' ? data.parentName : 'Parent',
            rating: typeof data.rating === 'number' ? data.rating : 0,
            comment: typeof data.comment === 'string' ? data.comment : '',
            createdAt: createdAtDate,
          };
        });
        setReviews(loaded);
        setLoadingReviews(false);
        setFeedError(null);
      },
      (error) => {
        setLoadingReviews(false);
        try {
          handleFirestoreError(error, OperationType.LIST, reviewsPath);
        } catch {
          setFeedError('Unable to load previous reviews right now. Please refresh to try again.');
        }
      }
    );

    return unsubscribe;
  }, []);

  const { averageRating, totalReviews } = useMemo(() => {
    const count = reviews.length;
    if (count === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    const avg = Math.round((sum / count) * 10) / 10;
    return { averageRating: avg, totalReviews: count };
  }, [reviews]);

  const isOrganizer = Boolean(
    currentUser &&
      currentUser.emailVerified &&
      currentUser.email === ORGANIZER_EMAIL
  );

  const handleJumpToForm = () => {
    const el = document.getElementById('leave-review');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 250);
  };

  const handleOrganizerSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Organizer sign-in failed:', error);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOrganizerSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign-out failed:', error);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setDeletingId(reviewId);
    const path = `reviews/${reviewId}`;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        setFeedError('You do not have permission to delete this review.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 command-grid-bg flex flex-col">
      {/* Top Navigation Bar — 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[#07090E]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-wide text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
          >
            MISSION 3026
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            <a
              href="#overview"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#leave-review"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Leave Review
            </a>
            <a
              href="#reviews"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Previous Reviews
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleJumpToForm}
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Rate Mission
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
        {/* Hero & Live Average Score Deck */}
        <section
          id="overview"
          aria-labelledby="mission-hero-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <span>Zephyr School Annual Function</span>
                <span aria-hidden="true">·</span>
                <span>Parent Escape Room</span>
              </div>

              <h1
                id="mission-hero-heading"
                className="font-display font-bold text-slate-50 tracking-tight leading-[1.08] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)' }}
              >
                MISSION 3026: THE FUTURE ESCAPE
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                Welcome back from the year 3026. Share your star rating and thoughts on the puzzles, story, and future command deck experience at Zephyr.
              </p>
            </div>

            {/* Live Average Review Deck */}
            <div className="bg-[#0F1420] border border-slate-800 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div>
                <p className="text-xs font-mono text-slate-400 mb-2">
                  Average Parent Rating
                </p>
                <div className="flex items-baseline gap-2 mb-2.5">
                  <span className="font-mono text-4xl font-bold tabular-nums text-slate-50">
                    {loadingReviews ? '—' : totalReviews > 0 ? formatRating(averageRating) : '0.0'}
                  </span>
                  <span className="font-mono text-sm tabular-nums text-slate-400">
                    / 5.0
                  </span>
                </div>
                <StarRatingDisplay
                  rating={averageRating}
                  size="md"
                  label={`Average rating ${formatRating(averageRating)} out of 5 stars`}
                />
              </div>

              <div className="sm:border-l sm:border-slate-800 sm:pl-6">
                <p className="text-xs font-mono text-slate-400 mb-2">
                  Total Parent Reviews
                </p>
                <div className="font-mono text-4xl font-bold tabular-nums text-cyan-400 mb-2">
                  {loadingReviews ? '—' : totalReviews}
                </div>
                <p className="text-xs text-slate-400">
                  {totalReviews === 1
                    ? '1 parent response recorded'
                    : `${totalReviews} parent responses recorded`}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] lg:min-h-[360px] bg-[#0F1420] border border-slate-800 rounded-xl overflow-hidden">
              {!heroImageFailed ? (
                <>
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Interior view of the Mission 3026 futuristic command deck escape room"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#07090E]/90 via-[#07090E]/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-0 inset-x-0 p-6 flex items-center justify-between gap-4">
                    <div className="text-xs text-slate-300 flex items-center gap-2">
                      <span>Mission 3026 Command Deck</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">Zephyr Exhibition</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0F1420] to-[#07090E]">
                  <Compass className="w-10 h-10 text-cyan-400 mb-3" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-slate-200">
                    MISSION 3026 Command Deck
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Zephyr School Annual Function
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Review Submission & Previous Reviews Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <ReviewComposer nameInputRef={nameInputRef} />
          </div>

          <section
            id="reviews"
            aria-labelledby="previous-reviews-heading"
            className="lg:col-span-7 space-y-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-slate-800">
              <div>
                <h2
                  id="previous-reviews-heading"
                  className="font-display text-2xl font-semibold text-slate-100 tracking-tight"
                >
                  Previous Reviews
                </h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  Recent ratings and feedback shared by Zephyr parents.
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {loadingReviews ? 'Loading...' : `${totalReviews} ${totalReviews === 1 ? 'review' : 'reviews'}`}
              </span>
            </div>

            {feedError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" aria-hidden="true" />
                <span>{feedError}</span>
              </div>
            )}

            {loadingReviews ? (
              <div className="space-y-4" aria-busy="true" aria-label="Loading reviews">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-[#0F1420] border border-slate-800 rounded-xl p-6 space-y-3 animate-pulse"
                  >
                    <div className="h-4 w-32 bg-slate-800 rounded" />
                    <div className="h-4 w-full bg-slate-800 rounded" />
                    <div className="h-4 w-2/3 bg-slate-800 rounded" />
                    <div className="h-3 w-40 bg-slate-800/70 rounded pt-2" />
                  </div>
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-[#0F1420] border border-slate-800 rounded-xl p-10 text-center">
                <MessageSquare
                  className="w-8 h-8 text-slate-500 mx-auto mb-3"
                  aria-hidden="true"
                />
                <h3 className="font-display text-lg font-semibold text-slate-200 mb-1">
                  No reviews yet
                </h3>
                <p className="text-sm text-slate-400 max-w-sm mx-auto">
                  Be the first parent at Zephyr to rate MISSION 3026: THE FUTURE ESCAPE and share your experience.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    canModerate={isOrganizer}
                    isDeleting={deletingId === review.id}
                    onDelete={handleDeleteReview}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#07090E] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span className="font-display font-semibold text-slate-300">
              MISSION 3026: THE FUTURE ESCAPE
            </span>
            <span aria-hidden="true">·</span>
            <span>Zephyr School Annual Function</span>
          </div>

          <div>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <span className="text-slate-400">
                  {isOrganizer ? 'Organizer signed in' : `Signed in as ${currentUser.email}`}
                </span>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleOrganizerSignOut}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-slate-100 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleOrganizerSignIn}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                Organizer Sign In
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

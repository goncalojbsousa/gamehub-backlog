"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ReviewCard } from "@/src/components/review-card";
import { ReviewForm } from "@/src/components/review-form";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/src/context/languageContext";
import { apiErrorMessage } from "@/src/constants/errorCodes";

import { targetQuery, type GameTarget } from '@/src/lib/gameTarget';

/**
 * `target` names the game in either catalogue. The IGDB page passes
 * `{ source: 'IGDB', gameId }`; the arcade page passes `{ source: 'PLAYCOMBO',
 * playComboId }`. The query string is built from it once, so every request in
 * this component addresses the right game without the caller repeating it.
 */
interface GameReviewsProps {
  target: GameTarget;
  /** B6: bump to open the form (no-op for guests or a player who already reviewed). */
  openSignal?: number;
  /** B6: tells the play screen whether this player has a review, to skip the prompt. */
  onReviewedChange?: (reviewed: boolean) => void;
}

export const GameReviews: React.FC<GameReviewsProps> = ({ target, openSignal = 0, onReviewedChange }) => {
  const targetQueryString = targetQuery(target);
  const { data: session, status } = useSession();
  const { t } = useLanguage();
  const pathname = usePathname() ?? '/';
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The list could not be loaded: "0 reviews" would be untrue, so the block is left out.
  const [unavailable, setUnavailable] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  const isAuthenticated = status === "authenticated";

  const fetchReviews = useCallback(async () => {
    try {
      const response = await fetch(`/api/review/getGameReviews?${targetQueryString}`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
      setUnavailable(!response.ok);
    } catch (error) {
      console.error("Erro ao buscar reviews:", error);
      setUnavailable(true);
    }
  }, [targetQueryString]);

  const fetchUserReview = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await fetch(`/api/review/getUserReview?${targetQueryString}`);
      if (response.ok) {
        const data = await response.json();
        setUserReview(data);
      }
    } catch (error) {
      console.error("Erro ao buscar review do utilizador:", error);
    }
  }, [targetQueryString, isAuthenticated]);

  const fetchUserRole = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await fetch("/api/user/getUserRole");
      if (response.ok) {
        const data = await response.json();
        setUserRole(data.role);
      }
    } catch (error) {
      console.error("Erro ao buscar role do utilizador:", error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchReviews(),
        fetchUserReview(),
        fetchUserRole()
      ]);
      setIsLoading(false);
    };

    loadData();
  }, [targetQueryString, isAuthenticated, fetchReviews, fetchUserReview, fetchUserRole]);

  const handleCreateReview = async (rating: number, content: string) => {
    try {
      const response = await fetch("/api/review/createReview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...target,
          rating,
          content: content.trim() || undefined,
        }),
      });

      if (response.ok) {
        const newReview = await response.json();
        setUserReview(newReview);
        setReviews(prev => [...prev, newReview]);
        setShowForm(false);
        setError(null);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('game9k:xp-awarded'));
        }
      } else {
        const errorData = await response.json();
        setError(apiErrorMessage(errorData, t, 'reviews.errorCreating'));
      }
    } catch (error) {
      setError(t('reviews.errorCreating'));
    }
  };

  const handleUpdateReview = async (rating: number, content: string) => {
    try {
      const response = await fetch("/api/review/updateReview", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...target,
          rating,
          content: content.trim() || undefined,
        }),
      });

      if (response.ok) {
        const updatedReview = await response.json();
        setUserReview(updatedReview);
        setReviews(prev => 
          prev.map(review => 
            review.id === updatedReview.id ? updatedReview : review
          )
        );
        setShowForm(false);
        setIsEditing(false);
        setError(null);
      } else {
        const errorData = await response.json();
        setError(apiErrorMessage(errorData, t, 'reviews.errorUpdating'));
      }
    } catch (error) {
      setError(t('reviews.errorUpdating'));
    }
  };

  const handleDeleteReview = async (reviewId?: number) => {
    try {
      let response;
      
      if (userRole === 'ADMIN' && reviewId) {
        // Admin needs to pass reviewId in body
        response = await fetch(`/api/review/deleteReview?${targetQueryString}`, {
          method: "DELETE",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ reviewId })
        });
      } else {
        // Regular user doesn't need body
        response = await fetch(`/api/review/deleteReview?${targetQueryString}`, {
          method: "DELETE",
        });
      }

      if (response.ok) {
        setUserReview(null);
        setReviews(prev => prev.filter(review => review.userId !== userReview?.userId));
        setError(null);
        // Close the edit form if it's open
        setShowForm(false);
        setIsEditing(false);
      } else {
        const errorData = await response.json();
        setError(apiErrorMessage(errorData, t, 'reviews.errorDeleting'));
      }
    } catch (error) {
      setError(t('reviews.errorDeleting'));
    }
  };

  useEffect(() => {
    onReviewedChange?.(Boolean(userReview));
  }, [userReview, onReviewedChange]);

  useEffect(() => {
    if (!openSignal || !isAuthenticated || userReview) return;
    setShowForm(true);
    document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [openSignal, isAuthenticated, userReview]);

  const handleEditReview = () => {
    setIsEditing(true);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setIsEditing(false);
    setError(null);
  };

  // Function to check if user can delete a review
  const canDeleteReview = (reviewUserId: string) => {
    if (!isAuthenticated) return false;
    
    // Admin can delete any review
    if (userRole === 'ADMIN') return true;
    
    // Regular user can only delete their own review
    return reviewUserId === userReview?.userId;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-color_hover rounded-lg w-1/3 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-color_sec rounded-xl p-6 border border-border_detail shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-color_hover rounded-full flex-shrink-0"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-color_hover rounded w-1/4"></div>
                    <div className="h-4 bg-color_hover rounded w-1/3"></div>
                    <div className="h-4 bg-color_hover rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (unavailable && reviews.length === 0) return null;

  const allReviews = userReview 
    ? [userReview, ...reviews.filter(review => review.userId !== userReview?.userId)]
    : reviews;

  // No separate CTA block needed; header button handles auth vs login when there are zero reviews

  return (
    <div id="reviews-section" className="mt-12 space-y-8">
      {/* Header Section */}
      <div className="bg-color_sec rounded-xl p-6 border border-border_detail shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-color_text mb-2">
              {t('reviews.title')}
            </h2>
            <p className="text-color_text_sec">
              {t('reviews.count', { count: allReviews.length })}
            </p>
          </div>
          {!showForm && !userReview && (
            isAuthenticated ? (
              <button
                onClick={() => setShowForm(true)}
                className="bg-color_reverse_sec text-color_main font-semibold py-3 px-6 rounded-xl hover:bg-color_reverse transition duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {t('reviews.write')}
              </button>
            ) : (
              allReviews.length === 0 ? (
                <Link
                  href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`${pathname}#reviews-section`)}`}
                  className="bg-color_reverse_sec text-color_main font-semibold py-3 px-6 rounded-xl hover:bg-color_reverse transition duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  {t('reviews.loginToWrite')}
                </Link>
              ) : null
            )
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        </div>
      )}

      {/* Review Form */}
      {/* B6: on phones the form is a bottom sheet over a dimmed page; from
          the sm breakpoint up it sits in the flow as before. */}
      {showForm && (
        <div
          className="fixed inset-0 z-40 bg-black/40 sm:hidden"
          aria-hidden="true"
          onClick={handleCancelForm}
        />
      )}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEditing ? t('reviews.title') : t('reviews.write')}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl border border-border_detail bg-gradient-to-br from-color_sec to-color_main shadow-2xl sm:static sm:z-auto sm:max-h-none sm:overflow-hidden sm:rounded-xl sm:shadow-lg"
        >
          <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-color_hover sm:hidden" aria-hidden="true" />
          <ReviewForm
            gameId={target.source === 'IGDB' ? target.gameId : 0}
            initialRating={userReview?.rating || 0}
            initialContent={userReview?.content || ""}
            onSubmit={isEditing ? handleUpdateReview : handleCreateReview}
            onCancel={handleCancelForm}
            isEditing={isEditing}
          />
        </div>
      )}

      {/* Reviews List */}
      {allReviews.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-color_sec rounded-xl border border-border_detail p-8 shadow-sm">
            <div className="w-16 h-16 bg-color_hover rounded-full mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-color_text_sec" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-color_text mb-2">{t('reviews.emptyTitle')}</h3>
            <p className="text-color_text_sec">{t('reviews.emptyText')}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {allReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              target={target}
              isOwnReview={review.userId === userReview?.userId}
              onEdit={review.userId === userReview?.userId ? handleEditReview : undefined}
              onDelete={canDeleteReview(review.userId) ? handleDeleteReview : undefined}
              isAdmin={userRole === 'ADMIN'}
            />
          ))}
        </div>
      )}
    </div>
  );
}; 
import { ThumbsUp, User } from 'lucide-react';
import { Review } from '@/types/bathroom';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';

interface ReviewsListProps {
  bathroomId: string;
  reviews: Review[];
}

export function ReviewsList({ bathroomId, reviews }: ReviewsListProps) {
  const { volumeOn } = useAppState();
  const dispatch = useAppDispatch();

  const handleHelpful = (reviewId: string) => {
    playFartSound(`helpful-${reviewId}`, volumeOn);
    dispatch({ type: 'INCREMENT_REVIEW_HELPFUL', payload: { bathroomId, reviewId } });
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const getRatingEmoji = (rating: number) => {
    return '🧻'.repeat(rating);
  };

  if (reviews.length === 0) {
    return (
      <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6 text-center">
        <p className="text-amber-700 font-medium">No reviews yet! Be the first to share your experience! 🚽</p>
      </div>
    );
  }

  // Sort by most recent first
  const sortedReviews = [...reviews].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-amber-900 mb-3">
        💬 Reviews ({reviews.length})
      </h3>
      
      {sortedReviews.map((review) => (
        <div
          key={review.id}
          className="bg-white border-2 border-amber-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="bg-amber-200 rounded-full p-2">
                <User size={20} className="text-amber-800" />
              </div>
              <div>
                <p className="font-bold text-amber-900">{review.userName}</p>
                <p className="text-xs text-amber-600">{formatTime(review.timestamp)}</p>
              </div>
            </div>
            
            {/* Rating */}
            <div className="text-right">
              <div className="text-2xl mb-1">{getRatingEmoji(review.rating)}</div>
              <p className="text-xs text-amber-700 font-medium">{review.rating}/5</p>
            </div>
          </div>

          {/* Comment */}
          <p className="text-amber-900 mb-3 leading-relaxed">{review.comment}</p>

          {/* Helpful Button */}
          <button
            onClick={() => handleHelpful(review.id)}
            onPointerDown={() => playFartSound(`helpful-${review.id}`, volumeOn)}
            className="flex items-center gap-2 text-sm text-amber-700 hover:text-amber-900 transition-colors"
          >
            <ThumbsUp size={16} />
            <span>Helpful ({review.helpful})</span>
          </button>
        </div>
      ))}
    </div>
  );
}
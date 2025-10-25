import { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';
import { Review } from '@/types/bathroom';

interface ReviewFormProps {
  bathroomId: string;
  bathroomName: string;
}

export function ReviewForm({ bathroomId, bathroomName }: ReviewFormProps) {
  const { volumeOn } = useAppState();
  const dispatch = useAppDispatch();
  const [userName, setUserName] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userName.trim() || !comment.trim()) {
      alert('Please fill in your name and review!');
      return;
    }

    playFartSound('submit-review', volumeOn);

    const review: Review = {
      id: `review-${Date.now()}-${Math.random()}`,
      bathroomId,
      userName: userName.trim(),
      rating,
      comment: comment.trim(),
      timestamp: new Date().toISOString(),
      helpful: 0,
    };

    dispatch({ type: 'ADD_REVIEW', payload: { bathroomId, review } });

    // Reset form
    setUserName('');
    setRating(3);
    setComment('');
  };

  const getRatingLabel = (r: number) => {
    const labels = {
      1: 'Terrible 😱',
      2: 'Poor 😞',
      3: 'Okay 😐',
      4: 'Good 😊',
      5: 'Excellent 🤩',
    };
    return labels[r as keyof typeof labels];
  };

  return (
    <div className="bg-amber-50 border-4 border-amber-800 rounded-2xl p-6 shadow-lg">
      <h3 className="text-2xl font-bold text-amber-900 mb-4 flex items-center gap-2">
        ✍️ Leave a Review
      </h3>
      <p className="text-sm text-amber-700 mb-4">
        Share your experience at <strong>{bathroomName}</strong>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Input */}
        <div>
          <label className="block text-sm font-bold text-amber-900 mb-2">
            Your Name
          </label>
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your name"
            className="w-full p-3 bg-white border-2 border-amber-700 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-500 text-amber-900"
            maxLength={50}
          />
        </div>

        {/* Rating Selection */}
        <div>
          <label className="block text-sm font-bold text-amber-900 mb-2">
            Rating: {getRatingLabel(hoveredRating || rating)}
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  playFartSound(`rating-${r}`, volumeOn);
                  setRating(r as 1 | 2 | 3 | 4 | 5);
                }}
                onMouseEnter={() => setHoveredRating(r)}
                onMouseLeave={() => setHoveredRating(null)}
                className="text-4xl transition-transform hover:scale-110 active:scale-95"
              >
                {r <= (hoveredRating || rating) ? '🧻' : '🚽'}
              </button>
            ))}
          </div>
        </div>

        {/* Comment Textarea */}
        <div>
          <label className="block text-sm font-bold text-amber-900 mb-2">
            Your Review
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about your experience... Was it clean? Easy to find? Any tips for others?"
            className="w-full p-3 bg-white border-2 border-amber-700 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-500 text-amber-900 min-h-[120px] resize-y"
            maxLength={500}
          />
          <p className="text-xs text-amber-600 mt-1">
            {comment.length}/500 characters
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          onPointerDown={() => playFartSound('submit-review', volumeOn)}
          className="w-full bg-amber-700 hover:bg-amber-800 text-white font-bold py-3 rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <Send size={20} />
          Submit Review
        </button>
      </form>
    </div>
  );
}
import { X, MapPin, Accessibility, Baby, DollarSign, Calendar, Star } from 'lucide-react';
import { Bathroom } from '@/types/bathroom';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';
import { calculateDistance } from '@/data/mockBathrooms';
import { ReviewsList } from './ReviewsList';
import { ReviewForm } from './ReviewForm';

interface BathroomDetailProps {
  bathroom: Bathroom;
  onClose: () => void;
}

export function BathroomDetail({ bathroom, onClose }: BathroomDetailProps) {
  const { volumeOn, userLocation } = useAppState();
  const dispatch = useAppDispatch();

  const distance = userLocation
    ? calculateDistance(userLocation.lat, userLocation.lng, bathroom.lat, bathroom.lng)
    : null;

  const typeColors: Record<string, string> = {
    public: 'bg-blue-600',
    restaurant: 'bg-red-600',
    cafe: 'bg-purple-600',
    'gas-station': 'bg-gray-600',
    mall: 'bg-pink-600',
    park: 'bg-green-600',
  };

  const handleBookClick = () => {
    playFartSound(`book-${bathroom.id}`, volumeOn);
    dispatch({ type: 'SELECT_BATHROOM', payload: bathroom });
    dispatch({ type: 'TOGGLE_BOOKING_MODAL' });
    onClose();
  };

  const averageRating = bathroom.reviews && bathroom.reviews.length > 0
    ? (bathroom.reviews.reduce((sum, r) => sum + r.rating, 0) / bathroom.reviews.length).toFixed(1)
    : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-amber-50 border-4 border-amber-900 rounded-2xl p-6 max-w-4xl w-full shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold text-amber-900">{bathroom.name}</h2>
              <span className={`${typeColors[bathroom.type]} text-white text-xs px-3 py-1 rounded-full font-bold`}>
                {bathroom.type.replace('-', ' ').toUpperCase()}
              </span>
            </div>
            <p className="text-amber-700 flex items-center gap-2">
              <MapPin size={16} />
              {bathroom.address}
            </p>
            {distance !== null && (
              <p className="text-amber-800 font-bold mt-1">
                📍 {distance.toFixed(2)} miles away
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            onPointerDown={() => playFartSound('close-detail', volumeOn)}
            className="text-amber-900 hover:bg-amber-200 rounded p-2"
            aria-label="Close details"
          >
            <X size={28} />
          </button>
        </div>

        {/* Ratings Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Cleanliness */}
          <div className="bg-white border-2 border-amber-300 rounded-xl p-4">
            <p className="text-sm font-bold text-amber-900 mb-2">Official Cleanliness</p>
            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-3xl">
                  {i < bathroom.cleanliness ? '💩' : '🚽'}
                </span>
              ))}
              <span className="text-lg text-amber-700 font-bold ml-2">
                {bathroom.cleanliness}/5
              </span>
            </div>
          </div>

          {/* User Reviews Average */}
          <div className="bg-white border-2 border-amber-300 rounded-xl p-4">
            <p className="text-sm font-bold text-amber-900 mb-2">User Reviews</p>
            {averageRating ? (
              <div className="flex items-center gap-2">
                <Star size={32} className="text-yellow-500 fill-yellow-500" />
                <span className="text-3xl font-bold text-amber-900">{averageRating}</span>
                <span className="text-amber-700">/ 5</span>
                <span className="text-sm text-amber-600 ml-2">
                  ({bathroom.reviews?.length} {bathroom.reviews?.length === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            ) : (
              <p className="text-amber-600 italic">No reviews yet</p>
            )}
          </div>
        </div>

        {/* Features */}
        <div className="flex flex-wrap gap-2 mb-6">
          {bathroom.accessibility && (
            <span className="flex items-center gap-1 bg-blue-100 text-blue-800 text-sm px-3 py-2 rounded-full font-medium">
              <Accessibility size={16} />
              Accessible
            </span>
          )}
          {bathroom.babyChanging && (
            <span className="flex items-center gap-1 bg-pink-100 text-pink-800 text-sm px-3 py-2 rounded-full font-medium">
              <Baby size={16} />
              Baby Changing
            </span>
          )}
          {bathroom.requiresPurchase && (
            <span className="flex items-center gap-1 bg-yellow-100 text-yellow-800 text-sm px-3 py-2 rounded-full font-medium">
              <DollarSign size={16} />
              Purchase Required
            </span>
          )}
        </div>

        {/* Notes */}
        {bathroom.notes && (
          <div className="bg-amber-100 border-2 border-amber-300 rounded-xl p-4 mb-6">
            <p className="text-sm font-bold text-amber-900 mb-1">📝 Notes:</p>
            <p className="text-amber-800 italic">"{bathroom.notes}"</p>
          </div>
        )}

        {/* Book Button */}
        <button
          onClick={handleBookClick}
          onPointerDown={() => playFartSound(`book-${bathroom.id}`, volumeOn)}
          className="w-full bg-amber-700 hover:bg-amber-800 text-white font-bold py-4 rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 mb-6"
        >
          <Calendar size={24} />
          Book Appointment
        </button>

        {/* Reviews Section */}
        <div className="border-t-4 border-amber-300 pt-6 space-y-6">
          <ReviewForm bathroomId={bathroom.id} bathroomName={bathroom.name} />
          <ReviewsList bathroomId={bathroom.id} reviews={bathroom.reviews || []} />
        </div>
      </div>
    </div>
  );
}
import { MapPin, Accessibility, Baby, DollarSign, Calendar, Star } from 'lucide-react';
import { Bathroom } from '@/types/bathroom';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';
import { calculateDistance } from '@/data/mockBathrooms';

interface BathroomCardProps {
  bathroom: Bathroom;
  onViewDetails: (bathroom: Bathroom) => void;
}

export function BathroomCard({ bathroom, onViewDetails }: BathroomCardProps) {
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

  const handleBookClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playFartSound(`book-${bathroom.id}`, volumeOn);
    dispatch({ type: 'SELECT_BATHROOM', payload: bathroom });
    dispatch({ type: 'TOGGLE_BOOKING_MODAL' });
  };

  const handleCardClick = () => {
    playFartSound(`view-${bathroom.id}`, volumeOn);
    onViewDetails(bathroom);
  };

  const averageRating = bathroom.reviews && bathroom.reviews.length > 0
    ? (bathroom.reviews.reduce((sum, r) => sum + r.rating, 0) / bathroom.reviews.length).toFixed(1)
    : null;

  return (
    <div 
      onClick={handleCardClick}
      className="bg-amber-50 border-4 border-amber-800 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all cursor-pointer hover:scale-102"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-amber-900 mb-1">{bathroom.name}</h3>
          <p className="text-sm text-amber-700 flex items-center gap-1">
            <MapPin size={14} />
            {bathroom.address}
          </p>
        </div>
        <span className={`${typeColors[bathroom.type]} text-white text-xs px-3 py-1 rounded-full font-bold`}>
          {bathroom.type.replace('-', ' ').toUpperCase()}
        </span>
      </div>

      {/* Distance */}
      {distance !== null && (
        <p className="text-amber-800 font-bold mb-2">
          📍 {distance.toFixed(2)} miles away
        </p>
      )}

      {/* Cleanliness Rating */}
      <div className="flex items-center gap-1 mb-3">
        {[...Array(5)].map((_, i) => (
          <span key={i} className="text-2xl">
            {i < bathroom.cleanliness ? '💩' : '🚽'}
          </span>
        ))}
        <span className="ml-2 text-sm text-amber-700 font-medium">
          ({bathroom.cleanliness}/5 cleanliness)
        </span>
      </div>

      {/* User Reviews Summary */}
      {averageRating && (
        <div className="flex items-center gap-2 mb-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg p-2">
          <Star size={20} className="text-yellow-500 fill-yellow-500" />
          <span className="font-bold text-amber-900">{averageRating}</span>
          <span className="text-sm text-amber-700">
            ({bathroom.reviews?.length} {bathroom.reviews?.length === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      )}

      {/* Features */}
      <div className="flex flex-wrap gap-2 mb-3">
        {bathroom.accessibility && (
          <span className="flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            <Accessibility size={14} />
            Accessible
          </span>
        )}
        {bathroom.babyChanging && (
          <span className="flex items-center gap-1 bg-pink-100 text-pink-800 text-xs px-2 py-1 rounded-full">
            <Baby size={14} />
            Baby Changing
          </span>
        )}
        {bathroom.requiresPurchase && (
          <span className="flex items-center gap-1 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
            <DollarSign size={14} />
            Purchase Required
          </span>
        )}
      </div>

      {/* Notes */}
      {bathroom.notes && (
        <p className="text-sm text-amber-700 italic border-t-2 border-amber-300 pt-2 mb-3">
          "{bathroom.notes}"
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCardClick}
          onPointerDown={() => playFartSound(`view-${bathroom.id}`, volumeOn)}
          className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 rounded-xl transition-all hover:scale-105 active:scale-95"
        >
          View Details
        </button>
        <button
          onClick={handleBookClick}
          onPointerDown={() => playFartSound(`book-${bathroom.id}`, volumeOn)}
          className="flex-1 bg-amber-700 hover:bg-amber-800 text-white font-bold py-2 rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <Calendar size={18} />
          Book
        </button>
      </div>
    </div>
  );
}
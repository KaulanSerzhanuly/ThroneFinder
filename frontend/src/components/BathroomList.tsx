import { useState, useEffect } from 'react';
import { BathroomCard } from './BathroomCard';
import { BathroomDetail } from './BathroomDetail';
import { useAppState, useAppDispatch } from '@/state/store';
import { mockBathrooms, calculateDistance } from '@/data/mockBathrooms';
import { Bathroom } from '@/types/bathroom';

export function BathroomList() {
  const { bathrooms, filteredBathrooms, userLocation, searchCity, filterType, filterMinCleanliness, sortBy } = useAppState();
  const dispatch = useAppDispatch();
  const [selectedBathroom, setSelectedBathroom] = useState<Bathroom | null>(null);

  // Load bathrooms on mount
  useEffect(() => {
    dispatch({ type: 'SET_BATHROOMS', payload: mockBathrooms });
  }, [dispatch]);

  // Filter and sort bathrooms
  useEffect(() => {
    let filtered = [...bathrooms];

    // Filter by city search
    if (searchCity.trim()) {
      filtered = filtered.filter((b) =>
        b.address.toLowerCase().includes(searchCity.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter((b) => b.type === filterType);
    }

    // Filter by cleanliness
    filtered = filtered.filter((b) => b.cleanliness >= filterMinCleanliness);

    // Sort
    if (sortBy === 'distance' && userLocation) {
      filtered.sort((a, b) => {
        const distA = calculateDistance(userLocation.lat, userLocation.lng, a.lat, a.lng);
        const distB = calculateDistance(userLocation.lat, userLocation.lng, b.lat, b.lng);
        return distA - distB;
      });
    } else if (sortBy === 'cleanliness') {
      filtered.sort((a, b) => b.cleanliness - a.cleanliness);
    } else if (sortBy === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    dispatch({ type: 'SET_FILTERED_BATHROOMS', payload: filtered });
  }, [bathrooms, searchCity, filterType, filterMinCleanliness, sortBy, userLocation, dispatch]);

  if (filteredBathrooms.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🚽</div>
        <p className="text-xl text-amber-800 font-bold">No bathrooms found!</p>
        <p className="text-amber-700 mt-2">Try adjusting your filters or search in a different city.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBathrooms.map((bathroom) => (
          <BathroomCard 
            key={bathroom.id} 
            bathroom={bathroom}
            onViewDetails={setSelectedBathroom}
          />
        ))}
      </div>

      {selectedBathroom && (
        <BathroomDetail
          bathroom={selectedBathroom}
          onClose={() => setSelectedBathroom(null)}
        />
      )}
    </>
  );
}
import { Search, SlidersHorizontal } from 'lucide-react';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';
import { useState } from 'react';

export function SearchBar() {
  const { searchCity, filterType, filterMinCleanliness, sortBy, volumeOn } = useAppState();
  const dispatch = useAppDispatch();
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="bg-amber-100 border-4 border-amber-900 rounded-2xl p-4 shadow-lg">
      {/* Search Input */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-700" size={20} />
          <input
            type="text"
            placeholder="Search by city (e.g., San Francisco, New York)..."
            value={searchCity}
            onChange={(e) => dispatch({ type: 'SET_SEARCH_CITY', payload: e.target.value })}
            className="w-full pl-10 pr-4 py-3 bg-white border-2 border-amber-700 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-500 text-amber-900"
          />
        </div>
        <button
          onClick={() => {
            playFartSound('filter-toggle', volumeOn);
            setShowFilters(!showFilters);
          }}
          onPointerDown={() => playFartSound('filter-toggle', volumeOn)}
          className="bg-amber-700 hover:bg-amber-800 text-white p-3 rounded-xl transition-all hover:scale-105 active:scale-95"
          aria-label="Toggle filters"
        >
          <SlidersHorizontal size={24} />
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t-2 border-amber-700">
          {/* Type Filter */}
          <div>
            <label className="block text-sm font-bold text-amber-900 mb-2">Type</label>
            <select
              value={filterType}
              onChange={(e) => {
                playFartSound('filter-type', volumeOn);
                dispatch({ type: 'SET_FILTER_TYPE', payload: e.target.value });
              }}
              className="w-full p-2 bg-white border-2 border-amber-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-amber-900"
            >
              <option value="all">All Types</option>
              <option value="public">Public</option>
              <option value="restaurant">Restaurant</option>
              <option value="cafe">Cafe</option>
              <option value="gas-station">Gas Station</option>
              <option value="mall">Mall</option>
              <option value="park">Park</option>
            </select>
          </div>

          {/* Cleanliness Filter */}
          <div>
            <label className="block text-sm font-bold text-amber-900 mb-2">
              Min Cleanliness: {filterMinCleanliness}💩
            </label>
            <input
              type="range"
              min="1"
              max="5"
              value={filterMinCleanliness}
              onChange={(e) => {
                playFartSound('filter-clean', volumeOn);
                dispatch({ type: 'SET_FILTER_MIN_CLEANLINESS', payload: parseInt(e.target.value) });
              }}
              className="w-full"
            />
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-bold text-amber-900 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => {
                playFartSound('filter-sort', volumeOn);
                dispatch({ type: 'SET_SORT_BY', payload: e.target.value as any });
              }}
              className="w-full p-2 bg-white border-2 border-amber-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-amber-900"
            >
              <option value="distance">Distance</option>
              <option value="cleanliness">Cleanliness</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
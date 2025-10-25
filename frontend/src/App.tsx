import React, { useState } from 'react';
import { Volume2, VolumeX, Calendar, Map, MessageSquare } from 'lucide-react';
import { LocationPrompt } from './components/LocationPrompt';
import { SearchBar } from './components/SearchBar';
import { BathroomList } from './components/BathroomList';
import { BathroomMap } from './components/BathroomMap';
import { BookingModal } from './components/BookingModal';
import { AppointmentsList } from './components/AppointmentsList';
import { MessagesList } from './components/MessagesList';
import { AppStateProvider, useAppState, useAppDispatch } from './state/store';
import { playFartSound } from './lib/sounds';
import { getCityFromCoords } from './data/mockBathrooms';

function AppContent() {
  const { userLocation, volumeOn, filteredBathrooms, notifications } = useAppState();
  const dispatch = useAppDispatch();
  const [showLocationPrompt, setShowLocationPrompt] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'appointments' | 'messages'>('list');

  const handleLocationGranted = (lat: number, lng: number) => {
    const city = getCityFromCoords(lat, lng);
    dispatch({
      type: 'SET_USER_LOCATION',
      payload: { lat, lng, city },
    });
    setShowLocationPrompt(false);
  };

  const handleSkipLocation = () => {
    playFartSound('skip-location', volumeOn);
    setShowLocationPrompt(false);
  };

  const handleViewChange = (mode: 'list' | 'map' | 'appointments' | 'messages') => {
    playFartSound(`view-${mode}`, volumeOn);
    setViewMode(mode);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400">
      {/* Header */}
      <header className="bg-amber-900 text-white shadow-2xl border-b-8 border-amber-950">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-5xl">🚽</div>
              <div>
                <h1 className="text-4xl font-black">Throne Finder</h1>
                <p className="text-amber-200 text-sm">Find your royal seat nearby 💩</p>
              </div>
            </div>
            
            {/* Volume Toggle */}
            <button
              onClick={() => {
                playFartSound('volume-toggle', volumeOn);
                dispatch({ type: 'TOGGLE_VOLUME' });
              }}
              onPointerDown={() => playFartSound('volume-toggle', volumeOn)}
              className="bg-amber-800 hover:bg-amber-700 p-3 rounded-xl transition-all hover:scale-105 active:scale-95"
              aria-label={volumeOn ? 'Mute fart sounds' : 'Unmute fart sounds'}
            >
              {volumeOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {showLocationPrompt ? (
          <div>
            <LocationPrompt onLocationGranted={handleLocationGranted} />
            <div className="text-center mt-6">
              <button
                onClick={handleSkipLocation}
                onPointerDown={() => playFartSound('skip-location', volumeOn)}
                className="text-amber-800 underline hover:no-underline font-medium"
              >
                Skip and search by city instead
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {userLocation && (
              <div className="bg-amber-100 border-4 border-amber-900 rounded-2xl p-4 text-center">
                <p className="text-amber-900 font-bold">
                  📍 Showing bathrooms near: <span className="text-amber-700">{userLocation.city || 'Your Location'}</span>
                </p>
              </div>
            )}

            {/* View Mode Tabs */}
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => handleViewChange('list')}
                onPointerDown={() => playFartSound('view-list', volumeOn)}
                className={`px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 ${
                  viewMode === 'list'
                    ? 'bg-amber-700 text-white'
                    : 'bg-amber-100 text-amber-900 border-2 border-amber-700'
                }`}
              >
                📋 List View
              </button>
              <button
                onClick={() => handleViewChange('map')}
                onPointerDown={() => playFartSound('view-map', volumeOn)}
                className={`px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-2 ${
                  viewMode === 'map'
                    ? 'bg-amber-700 text-white'
                    : 'bg-amber-100 text-amber-900 border-2 border-amber-700'
                }`}
              >
                <Map size={20} />
                Map View
              </button>
              <button
                onClick={() => handleViewChange('appointments')}
                onPointerDown={() => playFartSound('view-appointments', volumeOn)}
                className={`px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-2 ${
                  viewMode === 'appointments'
                    ? 'bg-amber-700 text-white'
                    : 'bg-amber-100 text-amber-900 border-2 border-amber-700'
                }`}
              >
                <Calendar size={20} />
                My Appointments
              </button>
              <button
                onClick={() => handleViewChange('messages')}
                onPointerDown={() => playFartSound('view-messages', volumeOn)}
                className={`px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-2 relative ${
                  viewMode === 'messages'
                    ? 'bg-amber-700 text-white'
                    : 'bg-amber-100 text-amber-900 border-2 border-amber-700'
                }`}
              >
                <MessageSquare size={20} />
                Messages
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
            
            {viewMode !== 'appointments' && viewMode !== 'messages' && <SearchBar />}
            
            {viewMode === 'list' && <BathroomList />}
            {viewMode === 'map' && <BathroomMap bathrooms={filteredBathrooms} userLocation={userLocation} />}
            {viewMode === 'appointments' && <AppointmentsList />}
            {viewMode === 'messages' && <MessagesList />}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-amber-900 text-white text-center py-6 mt-12 border-t-8 border-amber-950">
        <p className="text-lg font-bold">Made with 💩 and questionable humor</p>
        <p className="text-amber-200 text-sm mt-2">When you gotta go, you gotta know!</p>
      </footer>

      {/* Booking Modal */}
      <BookingModal />
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
}
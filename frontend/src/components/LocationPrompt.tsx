import { MapPin } from 'lucide-react';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';

interface LocationPromptProps {
  onLocationGranted: (lat: number, lng: number) => void;
}

export function LocationPrompt({ onLocationGranted }: LocationPromptProps) {
  const { volumeOn, locationPermissionDenied } = useAppState();
  const dispatch = useAppDispatch();

  const requestLocation = () => {
    playFartSound('location-btn', volumeOn);
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onLocationGranted(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Location error:', error);
          dispatch({ type: 'SET_LOCATION_PERMISSION_DENIED', payload: true });
        }
      );
    } else {
      dispatch({ type: 'SET_LOCATION_PERMISSION_DENIED', payload: true });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="text-9xl mb-6">💩</div>
      <h2 className="text-3xl font-bold text-amber-900 mb-4 text-center">
        Need to Find a Throne?
      </h2>
      <p className="text-lg text-amber-800 mb-8 text-center max-w-md">
        Let us help you locate the nearest bathroom. We need your location to show you what's nearby!
      </p>
      
      <button
        onClick={requestLocation}
        onPointerDown={() => playFartSound('location-btn', volumeOn)}
        className="bg-amber-700 hover:bg-amber-800 text-white font-bold py-4 px-8 rounded-2xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-3"
      >
        <MapPin size={24} />
        Share My Location
      </button>

      {locationPermissionDenied && (
        <div className="mt-6 p-4 bg-red-100 border-2 border-red-400 rounded-xl max-w-md">
          <p className="text-red-800 text-sm text-center">
            Location access denied. You can still search by city name below!
          </p>
        </div>
      )}
    </div>
  );
}
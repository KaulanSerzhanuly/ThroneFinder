import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Bathroom, UserLocation } from '@/types/bathroom';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom icons for different bathroom types
const bathroomIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1zaXplPSIyNCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+8J+aujwvdGV4dD48L3N2Zz4=',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const userIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMiIgZmlsbD0iIzM0ODlkYSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIi8+PC9zdmc+',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

interface MapUpdaterProps {
  center: [number, number];
}

function MapUpdater({ center }: MapUpdaterProps) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

interface BathroomMapProps {
  bathrooms: Bathroom[];
  userLocation: UserLocation | null;
}

export function BathroomMap({ bathrooms, userLocation }: BathroomMapProps) {
  const { volumeOn } = useAppState();
  const dispatch = useAppDispatch();

  const center: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lng]
    : [37.7749, -122.4194]; // Default to San Francisco

  const handleMarkerClick = (bathroom: Bathroom) => {
    playFartSound(`map-marker-${bathroom.id}`, volumeOn);
    dispatch({ type: 'SELECT_BATHROOM', payload: bathroom });
    dispatch({ type: 'TOGGLE_BOOKING_MODAL' });
  };

  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden border-4 border-amber-900 shadow-lg">
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapUpdater center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User location marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup>
              <div className="text-center">
                <p className="font-bold text-blue-600">📍 You are here!</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Bathroom markers */}
        {bathrooms.map((bathroom) => (
          <Marker
            key={bathroom.id}
            position={[bathroom.lat, bathroom.lng]}
            icon={bathroomIcon}
            eventHandlers={{
              click: () => handleMarkerClick(bathroom),
            }}
          >
            <Popup>
              <div className="text-center">
                <h3 className="font-bold text-amber-900 mb-1">{bathroom.name}</h3>
                <p className="text-sm text-amber-700 mb-2">{bathroom.address}</p>
                <div className="flex justify-center gap-1 mb-2">
                  {[...Array(bathroom.cleanliness)].map((_, i) => (
                    <span key={i}>💩</span>
                  ))}
                </div>
                <button
                  onClick={() => handleMarkerClick(bathroom)}
                  className="bg-amber-700 hover:bg-amber-800 text-white text-sm px-3 py-1 rounded-lg"
                >
                  Book Appointment
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
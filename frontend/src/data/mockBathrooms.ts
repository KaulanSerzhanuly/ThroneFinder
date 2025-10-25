import { Bathroom } from '@/types/bathroom';

// Mock bathroom data for demonstration
export const mockBathrooms: Bathroom[] = [
  // San Francisco
  {
    id: '1',
    name: 'Union Square Public Restroom',
    address: '333 Post St, San Francisco, CA',
    lat: 37.7879,
    lng: -122.4074,
    type: 'public',
    cleanliness: 3,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Clean and well-maintained. Can get busy during peak hours.',
  },
  {
    id: '2',
    name: 'Starbucks - Market St',
    address: '1 Market St, San Francisco, CA',
    lat: 37.7939,
    lng: -122.3959,
    type: 'cafe',
    cleanliness: 4,
    accessibility: true,
    babyChanging: false,
    requiresPurchase: true,
    notes: 'Need to ask for code. Usually clean.',
  },
  {
    id: '3',
    name: 'Golden Gate Park Restroom',
    address: 'Golden Gate Park, San Francisco, CA',
    lat: 37.7694,
    lng: -122.4862,
    type: 'park',
    cleanliness: 2,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Basic facilities. Can be crowded on weekends.',
  },
  {
    id: '4',
    name: 'Westfield Mall - Level 2',
    address: '865 Market St, San Francisco, CA',
    lat: 37.7847,
    lng: -122.4056,
    type: 'mall',
    cleanliness: 5,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Very clean! Regularly maintained.',
  },
  {
    id: '5',
    name: 'Shell Gas Station',
    address: '2298 Lombard St, San Francisco, CA',
    lat: 37.7989,
    lng: -122.4402,
    type: 'gas-station',
    cleanliness: 2,
    accessibility: false,
    babyChanging: false,
    requiresPurchase: true,
    notes: 'Key required. Basic facilities.',
  },
  
  // New York
  {
    id: '6',
    name: 'Bryant Park Restroom',
    address: 'Bryant Park, New York, NY',
    lat: 40.7536,
    lng: -73.9832,
    type: 'park',
    cleanliness: 5,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Famous for being super clean! Attendant on duty.',
  },
  {
    id: '7',
    name: 'Grand Central Terminal',
    address: '89 E 42nd St, New York, NY',
    lat: 40.7527,
    lng: -73.9772,
    type: 'public',
    cleanliness: 4,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Large facility. Well maintained.',
  },
  {
    id: '8',
    name: "McDonald's - Times Square",
    address: '1528 Broadway, New York, NY',
    lat: 40.7580,
    lng: -73.9855,
    type: 'restaurant',
    cleanliness: 3,
    accessibility: true,
    babyChanging: false,
    requiresPurchase: true,
    notes: 'Can be very busy. Purchase required.',
  },
  
  // Los Angeles
  {
    id: '9',
    name: 'The Grove - Public Restroom',
    address: '189 The Grove Dr, Los Angeles, CA',
    lat: 34.0719,
    lng: -118.3560,
    type: 'mall',
    cleanliness: 5,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Luxury mall bathrooms. Very clean!',
  },
  {
    id: '10',
    name: 'Venice Beach Public Restroom',
    address: 'Ocean Front Walk, Venice, CA',
    lat: 33.9850,
    lng: -118.4695,
    type: 'public',
    cleanliness: 2,
    accessibility: true,
    babyChanging: false,
    requiresPurchase: false,
    notes: 'Beach bathroom. Basic but functional.',
  },
  {
    id: '11',
    name: 'Whole Foods - 3rd St',
    address: '239 S La Brea Ave, Los Angeles, CA',
    lat: 34.0722,
    lng: -118.3444,
    type: 'restaurant',
    cleanliness: 4,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Clean and spacious. Open to public.',
  },
  
  // Chicago
  {
    id: '12',
    name: 'Millennium Park Restroom',
    address: '201 E Randolph St, Chicago, IL',
    lat: 41.8826,
    lng: -87.6226,
    type: 'park',
    cleanliness: 4,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Well-maintained park facilities.',
  },
  {
    id: '13',
    name: "Navy Pier - Children's Museum",
    address: '600 E Grand Ave, Chicago, IL',
    lat: 41.8917,
    lng: -87.6086,
    type: 'public',
    cleanliness: 4,
    accessibility: true,
    babyChanging: true,
    requiresPurchase: false,
    notes: 'Family-friendly. Very clean.',
  },
  {
    id: '14',
    name: 'Starbucks - Michigan Ave',
    address: '605 N Michigan Ave, Chicago, IL',
    lat: 41.8930,
    lng: -87.6244,
    type: 'cafe',
    cleanliness: 3,
    accessibility: true,
    babyChanging: false,
    requiresPurchase: true,
    notes: 'Code required. Usually available.',
  },
];

// Helper to get city from coordinates (simplified)
export function getCityFromCoords(lat: number, lng: number): string {
  // San Francisco area
  if (lat > 37.7 && lat < 37.8 && lng > -122.5 && lng < -122.3) {
    return 'San Francisco';
  }
  // New York area
  if (lat > 40.7 && lat < 40.8 && lng > -74.0 && lng < -73.9) {
    return 'New York';
  }
  // Los Angeles area
  if (lat > 33.9 && lat < 34.1 && lng > -118.5 && lng < -118.2) {
    return 'Los Angeles';
  }
  // Chicago area
  if (lat > 41.8 && lat < 41.9 && lng > -87.7 && lng < -87.6) {
    return 'Chicago';
  }
  return 'Unknown';
}

// Calculate distance between two coordinates (Haversine formula)
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
export interface Bathroom {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  type: 'public' | 'restaurant' | 'gas-station' | 'mall' | 'park' | 'cafe';
  cleanliness: 1 | 2 | 3 | 4 | 5;
  accessibility: boolean;
  babyChanging: boolean;
  requiresPurchase: boolean;
  notes?: string;
  reviews?: Review[];
}

export interface Review {
  id: string;
  bathroomId: string;
  userName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  timestamp: string;
  helpful: number;
}

export interface UserLocation {
  lat: number;
  lng: number;
  city?: string;
}

export interface Appointment {
  id: string;
  bathroomId: string;
  bathroomName: string;
  scheduledTime: string; // ISO string
  duration: number; // minutes
  status: 'upcoming' | 'active' | 'late' | 'completed' | 'missed';
  phoneNumber?: string;
  notifyBefore?: number; // minutes before to send reminder
}

export interface NotificationMessage {
  id: string;
  appointmentId: string;
  phoneNumber: string;
  message: string;
  timestamp: string;
  type: 'reminder' | 'starting' | 'late' | 'ending' | 'finished';
  read: boolean;
}
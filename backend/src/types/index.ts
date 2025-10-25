import { Request } from 'express';

export interface AuthRequest extends Request {
  userId?: string;
}

export interface BathroomQuery {
  lat?: string;
  lng?: string;
  radius?: string;
  type?: string;
  minCleanliness?: string;
  accessibility?: string;
  babyChanging?: string;
  requiresPurchase?: string;
}

export interface AppointmentCreateData {
  bathroomId: string;
  scheduledTime: string;
  duration?: number;
  phoneNumber?: string;
  notifyBefore?: number;
}

export interface NotificationData {
  appointmentId: string;
  phoneNumber: string;
  message: string;
  type: 'reminder' | 'starting' | 'late' | 'ending' | 'finished';
}
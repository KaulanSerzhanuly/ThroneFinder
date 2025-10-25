import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Bathroom, UserLocation, Appointment, NotificationMessage, Review } from '@/types/bathroom';

interface AppState {
  userLocation: UserLocation | null;
  bathrooms: Bathroom[];
  filteredBathrooms: Bathroom[];
  selectedBathroom: Bathroom | null;
  searchCity: string;
  filterType: string;
  filterMinCleanliness: number;
  sortBy: 'distance' | 'cleanliness' | 'name';
  volumeOn: boolean;
  locationPermissionDenied: boolean;
  appointments: Appointment[];
  showBookingModal: boolean;
  notifications: NotificationMessage[];
  notificationsEnabled: boolean;
}

type Action =
  | { type: 'SET_USER_LOCATION'; payload: UserLocation }
  | { type: 'SET_BATHROOMS'; payload: Bathroom[] }
  | { type: 'SET_FILTERED_BATHROOMS'; payload: Bathroom[] }
  | { type: 'SELECT_BATHROOM'; payload: Bathroom | null }
  | { type: 'SET_SEARCH_CITY'; payload: string }
  | { type: 'SET_FILTER_TYPE'; payload: string }
  | { type: 'SET_FILTER_MIN_CLEANLINESS'; payload: number }
  | { type: 'SET_SORT_BY'; payload: 'distance' | 'cleanliness' | 'name' }
  | { type: 'TOGGLE_VOLUME' }
  | { type: 'SET_LOCATION_PERMISSION_DENIED'; payload: boolean }
  | { type: 'ADD_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT'; payload: { id: string; updates: Partial<Appointment> } }
  | { type: 'DELETE_APPOINTMENT'; payload: string }
  | { type: 'SET_APPOINTMENTS'; payload: Appointment[] }
  | { type: 'TOGGLE_BOOKING_MODAL' }
  | { type: 'ADD_NOTIFICATION'; payload: NotificationMessage }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'SET_NOTIFICATIONS'; payload: NotificationMessage[] }
  | { type: 'SET_NOTIFICATIONS_ENABLED'; payload: boolean }
  | { type: 'ADD_REVIEW'; payload: { bathroomId: string; review: Review } }
  | { type: 'INCREMENT_REVIEW_HELPFUL'; payload: { bathroomId: string; reviewId: string } };

const initialState: AppState = {
  userLocation: null,
  bathrooms: [],
  filteredBathrooms: [],
  selectedBathroom: null,
  searchCity: '',
  filterType: 'all',
  filterMinCleanliness: 1,
  sortBy: 'distance',
  volumeOn: true,
  locationPermissionDenied: false,
  appointments: [],
  showBookingModal: false,
  notifications: [],
  notificationsEnabled: false,
};

const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<React.Dispatch<Action> | undefined>(undefined);

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USER_LOCATION':
      return { ...state, userLocation: action.payload, locationPermissionDenied: false };
    case 'SET_BATHROOMS':
      return { ...state, bathrooms: action.payload };
    case 'SET_FILTERED_BATHROOMS':
      return { ...state, filteredBathrooms: action.payload };
    case 'SELECT_BATHROOM':
      return { ...state, selectedBathroom: action.payload };
    case 'SET_SEARCH_CITY':
      return { ...state, searchCity: action.payload };
    case 'SET_FILTER_TYPE':
      return { ...state, filterType: action.payload };
    case 'SET_FILTER_MIN_CLEANLINESS':
      return { ...state, filterMinCleanliness: action.payload };
    case 'SET_SORT_BY':
      return { ...state, sortBy: action.payload };
    case 'TOGGLE_VOLUME':
      return { ...state, volumeOn: !state.volumeOn };
    case 'SET_LOCATION_PERMISSION_DENIED':
      return { ...state, locationPermissionDenied: action.payload };
    case 'ADD_APPOINTMENT':
      return { ...state, appointments: [...state.appointments, action.payload] };
    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map((apt) =>
          apt.id === action.payload.id ? { ...apt, ...action.payload.updates } : apt
        ),
      };
    case 'DELETE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.filter((apt) => apt.id !== action.payload),
      };
    case 'SET_APPOINTMENTS':
      return { ...state, appointments: action.payload };
    case 'TOGGLE_BOOKING_MODAL':
      return { ...state, showBookingModal: !state.showBookingModal };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    case 'SET_NOTIFICATIONS':
      return { ...state, notifications: action.payload };
    case 'SET_NOTIFICATIONS_ENABLED':
      return { ...state, notificationsEnabled: action.payload };
    case 'ADD_REVIEW':
      return {
        ...state,
        bathrooms: state.bathrooms.map((b) =>
          b.id === action.payload.bathroomId
            ? { ...b, reviews: [...(b.reviews || []), action.payload.review] }
            : b
        ),
      };
    case 'INCREMENT_REVIEW_HELPFUL':
      return {
        ...state,
        bathrooms: state.bathrooms.map((b) =>
          b.id === action.payload.bathroomId
            ? {
                ...b,
                reviews: (b.reviews || []).map((r) =>
                  r.id === action.payload.reviewId ? { ...r, helpful: r.helpful + 1 } : r
                ),
              }
            : b
        ),
      };
    default:
      return state;
  }
}

// Helper to send notification
function sendNotification(
  appointment: Appointment,
  message: string,
  type: NotificationMessage['type'],
  dispatch: React.Dispatch<Action>,
  notificationsEnabled: boolean
) {
  const notification: NotificationMessage = {
    id: `notif-${Date.now()}-${Math.random()}`,
    appointmentId: appointment.id,
    phoneNumber: appointment.phoneNumber || 'No phone',
    message,
    timestamp: new Date().toISOString(),
    type,
    read: false,
  };

  dispatch({ type: 'ADD_NOTIFICATION', payload: notification });

  // Browser notification if enabled
  if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
    new Notification('🚽 Throne Finder Alert', {
      body: message,
      icon: '🚽',
    });
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load appointments from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('bathroomAppointments');
    if (stored) {
      try {
        const appointments = JSON.parse(stored);
        dispatch({ type: 'SET_APPOINTMENTS', payload: appointments });
      } catch (e) {
        console.error('Failed to load appointments:', e);
      }
    }

    const storedNotifications = localStorage.getItem('bathroomNotifications');
    if (storedNotifications) {
      try {
        const notifications = JSON.parse(storedNotifications);
        dispatch({ type: 'SET_NOTIFICATIONS', payload: notifications });
      } catch (e) {
        console.error('Failed to load notifications:', e);
      }
    }

    // Load reviews from localStorage
    const storedReviews = localStorage.getItem('bathroomReviews');
    if (storedReviews) {
      try {
        const reviews = JSON.parse(storedReviews);
        // Reviews are stored as { bathroomId: Review[] }
        Object.keys(reviews).forEach((bathroomId) => {
          reviews[bathroomId].forEach((review: Review) => {
            dispatch({ type: 'ADD_REVIEW', payload: { bathroomId, review } });
          });
        });
      } catch (e) {
        console.error('Failed to load reviews:', e);
      }
    }
  }, []);

  // Save appointments to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('bathroomAppointments', JSON.stringify(state.appointments));
  }, [state.appointments]);

  // Save notifications to localStorage
  useEffect(() => {
    localStorage.setItem('bathroomNotifications', JSON.stringify(state.notifications));
  }, [state.notifications]);

  // Save reviews to localStorage
  useEffect(() => {
    const reviewsByBathroom: Record<string, Review[]> = {};
    state.bathrooms.forEach((b) => {
      if (b.reviews && b.reviews.length > 0) {
        reviewsByBathroom[b.id] = b.reviews;
      }
    });
    localStorage.setItem('bathroomReviews', JSON.stringify(reviewsByBathroom));
  }, [state.bathrooms]);

  // Check appointment statuses and send notifications every 30 seconds
  useEffect(() => {
    const checkStatuses = () => {
      const now = new Date();
      
      state.appointments.forEach((apt) => {
        const scheduledTime = new Date(apt.scheduledTime);
        const endTime = new Date(scheduledTime.getTime() + apt.duration * 60000);
        const lateThreshold = new Date(scheduledTime.getTime() + 5 * 60000); // 5 min grace period
        const fiveMinBefore = new Date(scheduledTime.getTime() - 5 * 60000);
        const fiveMinBeforeEnd = new Date(endTime.getTime() - 5 * 60000);

        // Check if we should send reminder notification
        if (apt.notifyBefore && apt.status === 'upcoming') {
          const reminderTime = new Date(scheduledTime.getTime() - apt.notifyBefore * 60000);
          const alreadySentReminder = state.notifications.some(
            n => n.appointmentId === apt.id && n.type === 'reminder'
          );
          
          if (now >= reminderTime && now < scheduledTime && !alreadySentReminder) {
            sendNotification(
              apt,
              `⏰ Reminder: Your throne time at ${apt.bathroomName} starts in ${apt.notifyBefore} minutes! Get ready! 🚽`,
              'reminder',
              dispatch,
              state.notificationsEnabled
            );
          }
        }

        // Starting notification (at scheduled time)
        const alreadySentStarting = state.notifications.some(
          n => n.appointmentId === apt.id && n.type === 'starting'
        );
        if (now >= scheduledTime && now < lateThreshold && !alreadySentStarting) {
          sendNotification(
            apt,
            `🚨 TIME TO GO! Your appointment at ${apt.bathroomName} is NOW! Don't hold it in! 💩`,
            'starting',
            dispatch,
            state.notificationsEnabled
          );
        }

        // Late notification
        const alreadySentLate = state.notifications.some(
          n => n.appointmentId === apt.id && n.type === 'late'
        );
        if (now >= lateThreshold && now < endTime && !alreadySentLate) {
          sendNotification(
            apt,
            `💣 OH NO! You're late to ${apt.bathroomName}! Someone else might have BOMBED it by now! 🤢`,
            'late',
            dispatch,
            state.notificationsEnabled
          );
        }

        // Ending soon notification (5 min before end)
        const alreadySentEnding = state.notifications.some(
          n => n.appointmentId === apt.id && n.type === 'ending'
        );
        if (now >= fiveMinBeforeEnd && now < endTime && !alreadySentEnding) {
          sendNotification(
            apt,
            `⏳ Heads up! Your throne time at ${apt.bathroomName} ends in 5 minutes! Wrap it up! 🧻`,
            'ending',
            dispatch,
            state.notificationsEnabled
          );
        }

        // Finished notification
        const alreadySentFinished = state.notifications.some(
          n => n.appointmentId === apt.id && n.type === 'finished'
        );
        if (now >= endTime && !alreadySentFinished) {
          sendNotification(
            apt,
            `✅ Time's up at ${apt.bathroomName}! Hope it was a successful mission! 🏆`,
            'finished',
            dispatch,
            state.notificationsEnabled
          );
        }

        // Update appointment status
        let newStatus = apt.status;
        if (now < scheduledTime) {
          newStatus = 'upcoming';
        } else if (now >= scheduledTime && now < lateThreshold) {
          newStatus = 'active';
        } else if (now >= lateThreshold && now < endTime) {
          newStatus = 'late';
        } else if (now >= endTime) {
          newStatus = apt.status === 'late' ? 'missed' : 'completed';
        }

        if (newStatus !== apt.status) {
          dispatch({
            type: 'UPDATE_APPOINTMENT',
            payload: { id: apt.id, updates: { status: newStatus } },
          });
        }
      });
    };

    checkStatuses();
    const interval = setInterval(checkStatuses, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [state.appointments, state.notifications, state.notificationsEnabled]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
}

export function useAppDispatch() {
  const context = useContext(AppDispatchContext);
  if (context === undefined) {
    throw new Error('useAppDispatch must be used within AppStateProvider');
  }
  return context;
}
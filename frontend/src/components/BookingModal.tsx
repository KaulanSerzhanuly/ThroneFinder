import { useState } from 'react';
import { X, Calendar, Clock, Phone, Bell } from 'lucide-react';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';
import { Appointment } from '@/types/bathroom';

export function BookingModal() {
  const { selectedBathroom, showBookingModal, volumeOn } = useAppState();
  const dispatch = useAppDispatch();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(15);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [notifyBefore, setNotifyBefore] = useState(10);

  if (!showBookingModal || !selectedBathroom) return null;

  const handleClose = () => {
    playFartSound('modal-close', volumeOn);
    dispatch({ type: 'TOGGLE_BOOKING_MODAL' });
  };

  const handleBooking = () => {
    if (!selectedDate || !selectedTime) {
      alert('Please select both date and time!');
      return;
    }

    if (phoneNumber && !/^\d{10}$/.test(phoneNumber.replace(/\D/g, ''))) {
      alert('Please enter a valid 10-digit phone number!');
      return;
    }

    playFartSound('booking-confirm', volumeOn);

    const scheduledTime = new Date(`${selectedDate}T${selectedTime}`);
    const appointment: Appointment = {
      id: `apt-${Date.now()}`,
      bathroomId: selectedBathroom.id,
      bathroomName: selectedBathroom.name,
      scheduledTime: scheduledTime.toISOString(),
      duration,
      status: 'upcoming',
      phoneNumber: phoneNumber || undefined,
      notifyBefore: phoneNumber ? notifyBefore : undefined,
    };

    dispatch({ type: 'ADD_APPOINTMENT', payload: appointment });
    dispatch({ type: 'TOGGLE_BOOKING_MODAL' });

    // Reset form
    setSelectedDate('');
    setSelectedTime('');
    setDuration(15);
    setPhoneNumber('');
    setNotifyBefore(10);
  };

  // Get today's date in YYYY-MM-DD format for min date
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-amber-50 border-4 border-amber-900 rounded-2xl p-6 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-amber-900 mb-1">
              Book Your Throne Time 🚽
            </h2>
            <p className="text-sm text-amber-700">{selectedBathroom.name}</p>
          </div>
          <button
            onClick={handleClose}
            onPointerDown={() => playFartSound('modal-close', volumeOn)}
            className="text-amber-900 hover:bg-amber-200 rounded p-1"
            aria-label="Close booking modal"
          >
            <X size={24} />
          </button>
        </div>

        {/* Booking Form */}
        <div className="space-y-4">
          {/* Date Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-amber-900 mb-2">
              <Calendar size={16} />
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              min={today}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full p-3 bg-white border-2 border-amber-700 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-500 text-amber-900"
            />
          </div>

          {/* Time Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-amber-900 mb-2">
              <Clock size={16} />
              Select Time
            </label>
            <input
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full p-3 bg-white border-2 border-amber-700 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-500 text-amber-900"
            />
          </div>

          {/* Duration Selection */}
          <div>
            <label className="block text-sm font-bold text-amber-900 mb-2">
              Duration: {duration} minutes
            </label>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-amber-700 mt-1">
              <span>5 min</span>
              <span>30 min</span>
              <span>60 min</span>
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-amber-900 mb-2">
              <Phone size={16} />
              Phone Number (Optional - for SMS alerts)
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="(555) 123-4567"
              className="w-full p-3 bg-white border-2 border-amber-700 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-500 text-amber-900"
            />
            <p className="text-xs text-amber-600 mt-1">
              📱 Get text reminders before your appointment!
            </p>
          </div>

          {/* Notification Timing */}
          {phoneNumber && (
            <div className="bg-blue-50 border-2 border-blue-400 rounded-xl p-3">
              <label className="flex items-center gap-2 text-sm font-bold text-blue-900 mb-2">
                <Bell size={16} />
                Send reminder before:
              </label>
              <select
                value={notifyBefore}
                onChange={(e) => setNotifyBefore(parseInt(e.target.value))}
                className="w-full p-2 bg-white border-2 border-blue-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-blue-900"
              >
                <option value={5}>5 minutes before</option>
                <option value={10}>10 minutes before</option>
                <option value={15}>15 minutes before</option>
                <option value={30}>30 minutes before</option>
              </select>
              <p className="text-xs text-blue-700 mt-2">
                ⏰ You'll also get alerts when it's time to go, if you're late, and when time is ending!
              </p>
            </div>
          )}

          {/* Cleanliness Info */}
          <div className="bg-amber-100 border-2 border-amber-700 rounded-xl p-3">
            <p className="text-sm text-amber-900 mb-1">
              <strong>Cleanliness Rating:</strong>
            </p>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-xl">
                  {i < selectedBathroom.cleanliness ? '💩' : '🚽'}
                </span>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleClose}
              onPointerDown={() => playFartSound('modal-cancel', volumeOn)}
              className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              Cancel
            </button>
            <button
              onClick={handleBooking}
              onPointerDown={() => playFartSound('booking-confirm', volumeOn)}
              className="flex-1 bg-amber-700 hover:bg-amber-800 text-white font-bold py-3 rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              Book It! 💩
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
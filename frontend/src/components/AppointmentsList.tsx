import { Calendar, Clock, Trash2, MapPin } from 'lucide-react';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';

const sillyMessages = {
  upcoming: [
    "Your throne awaits! Don't be late! 🚽",
    "Reserved and ready for your royal visit! 👑",
    "The porcelain palace is expecting you! 🏰",
  ],
  active: [
    "Time to go! Your appointment is NOW! 🏃‍♂️💨",
    "The throne is calling your name! 📞",
    "It's go time! Don't hold it in! 💩",
  ],
  late: [
    "Uh oh! Previous person BOMBED the bathroom! 💣💩",
    "You're late! Someone else destroyed it before you! 🤢",
    "YIKES! The last visitor left a war zone! ⚠️",
    "Too late! It's a biohazard in there now! ☢️",
  ],
  completed: [
    "Mission accomplished! Hope it was a good one! ✅",
    "Successfully completed! You're a bathroom champion! 🏆",
    "Done and dusted! (hopefully just dusted) 🧻",
  ],
  missed: [
    "You missed it! Someone else claimed your throne! 😢",
    "Appointment missed! The bathroom moved on without you! 👻",
    "Too late! Your royal seat was given to another! 👑❌",
  ],
};

export function AppointmentsList() {
  const { appointments, volumeOn } = useAppState();
  const dispatch = useAppDispatch();

  const handleDelete = (id: string) => {
    playFartSound('delete-appointment', volumeOn);
    dispatch({ type: 'DELETE_APPOINTMENT', payload: id });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 border-blue-400 text-blue-800';
      case 'active':
        return 'bg-green-100 border-green-400 text-green-800';
      case 'late':
        return 'bg-red-100 border-red-400 text-red-800';
      case 'completed':
        return 'bg-gray-100 border-gray-400 text-gray-800';
      case 'missed':
        return 'bg-orange-100 border-orange-400 text-orange-800';
      default:
        return 'bg-gray-100 border-gray-400 text-gray-800';
    }
  };

  const getSillyMessage = (status: string) => {
    const messages = sillyMessages[status as keyof typeof sillyMessages] || [];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
  };

  if (appointments.length === 0) {
    return (
      <div className="bg-amber-100 border-4 border-amber-900 rounded-2xl p-8 text-center">
        <div className="text-6xl mb-4">📅</div>
        <p className="text-xl text-amber-900 font-bold mb-2">No Appointments Yet!</p>
        <p className="text-amber-700">Book a bathroom to get started! 🚽</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-amber-900 mb-4">Your Throne Appointments 👑</h2>
      {appointments.map((apt) => {
        const { date, time } = formatDateTime(apt.scheduledTime);
        const statusColor = getStatusColor(apt.status);
        const sillyMessage = getSillyMessage(apt.status);

        return (
          <div
            key={apt.id}
            className={`${statusColor} border-4 rounded-2xl p-4 shadow-lg transition-all hover:scale-102`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-bold mb-1">{apt.bathroomName}</h3>
                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {time} ({apt.duration} min)
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(apt.id)}
                onPointerDown={() => playFartSound('delete-appointment', volumeOn)}
                className="hover:bg-black/10 rounded p-2 transition-colors"
                aria-label="Delete appointment"
              >
                <Trash2 size={20} />
              </button>
            </div>

            {/* Status Badge */}
            <div className="inline-block px-3 py-1 rounded-full bg-black/10 text-xs font-bold uppercase mb-2">
              {apt.status}
            </div>

            {/* Silly Message */}
            <p className="text-sm font-medium italic">{sillyMessage}</p>
          </div>
        );
      })}
    </div>
  );
}
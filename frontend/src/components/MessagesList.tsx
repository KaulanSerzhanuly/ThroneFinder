import { MessageSquare, Check, CheckCheck } from 'lucide-react';
import { playFartSound } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';
import { useEffect } from 'react';

export function MessagesList() {
  const { notifications, volumeOn, notificationsEnabled } = useAppState();
  const dispatch = useAppDispatch();

  const requestNotificationPermission = async () => {
    playFartSound('enable-notifications', volumeOn);
    
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        dispatch({ type: 'SET_NOTIFICATIONS_ENABLED', payload: true });
      }
    }
  };

  const handleMarkRead = (id: string) => {
    playFartSound('mark-read', volumeOn);
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'reminder':
        return '⏰';
      case 'starting':
        return '🚨';
      case 'late':
        return '💣';
      case 'ending':
        return '⏳';
      case 'finished':
        return '✅';
      default:
        return '📱';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'reminder':
        return 'bg-blue-100 border-blue-400';
      case 'starting':
        return 'bg-green-100 border-green-400';
      case 'late':
        return 'bg-red-100 border-red-400';
      case 'ending':
        return 'bg-yellow-100 border-yellow-400';
      case 'finished':
        return 'bg-gray-100 border-gray-400';
      default:
        return 'bg-amber-100 border-amber-400';
    }
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-amber-900 flex items-center gap-2">
            <MessageSquare size={28} />
            SMS Notifications 📱
          </h2>
          {unreadCount > 0 && (
            <p className="text-sm text-amber-700 mt-1">
              {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Enable Notifications Button */}
        {!notificationsEnabled && 'Notification' in window && (
          <button
            onClick={requestNotificationPermission}
            onPointerDown={() => playFartSound('enable-notifications', volumeOn)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl transition-all hover:scale-105 active:scale-95 text-sm"
          >
            🔔 Enable Browser Alerts
          </button>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border-4 border-blue-400 rounded-2xl p-4">
        <p className="text-blue-900 font-bold mb-2">📱 How SMS Alerts Work:</p>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Add your phone number when booking</li>
          <li>• Get reminders 5-30 minutes before your appointment</li>
          <li>• Receive alerts when it's time to go</li>
          <li>• Get notified if you're running late</li>
          <li>• Know when your time is about to end</li>
        </ul>
        {notificationsEnabled && (
          <p className="text-green-700 font-bold mt-2">✅ Browser notifications enabled!</p>
        )}
      </div>

      {/* Messages List */}
      {notifications.length === 0 ? (
        <div className="bg-amber-100 border-4 border-amber-900 rounded-2xl p-8 text-center">
          <div className="text-6xl mb-4">📱</div>
          <p className="text-xl text-amber-900 font-bold mb-2">No Messages Yet!</p>
          <p className="text-amber-700">Book an appointment with a phone number to receive SMS alerts! 🚽</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`${getTypeColor(notif.type)} border-4 rounded-2xl p-4 shadow-lg transition-all hover:scale-102 ${
                !notif.read ? 'ring-4 ring-amber-500' : ''
              }`}
              onClick={() => !notif.read && handleMarkRead(notif.id)}
            >
              {/* Message Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getTypeIcon(notif.type)}</span>
                  <div>
                    <p className="font-bold text-sm">To: {notif.phoneNumber}</p>
                    <p className="text-xs opacity-70">{formatTime(notif.timestamp)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {notif.read ? (
                    <CheckCheck size={16} className="text-blue-600" />
                  ) : (
                    <Check size={16} className="text-gray-400" />
                  )}
                </div>
              </div>

              {/* Message Content */}
              <div className="bg-white/50 rounded-xl p-3 border-2 border-black/10">
                <p className="text-sm font-medium">{notif.message}</p>
              </div>

              {/* Type Badge */}
              <div className="mt-2">
                <span className="inline-block px-2 py-1 rounded-full bg-black/10 text-xs font-bold uppercase">
                  {notif.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
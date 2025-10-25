import { useAppState } from '@/state/store';
import { useEffect, useState } from 'react';

export function StatusCard() {
  const { isBusy, message, checkedAt, reducedSilliness } = useAppState();
  const [shouldAnimate, setShouldAnimate] = useState(false);

  // Trigger animation when status changes
  useEffect(() => {
    if (!reducedSilliness) {
      setShouldAnimate(true);
      const timer = setTimeout(() => setShouldAnimate(false), 600);
      return () => clearTimeout(timer);
    }
  }, [isBusy, reducedSilliness]);

  const emoji = isBusy ? '🔥👀' : '🧘‍♂️✨';
  const bgColor = isBusy ? 'bg-pink-500' : 'bg-lime-500';
  const pulseClass = isBusy && shouldAnimate && !reducedSilliness ? 'animate-pulse' : '';
  const wiggleClass = isBusy && shouldAnimate && !reducedSilliness ? 'animate-wiggle' : '';

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div
      className={`${bgColor} ${pulseClass} rounded-3xl shadow-2xl p-8 max-w-2xl w-full transition-all duration-300`}
    >
      <div className={`${wiggleClass} text-center`}>
        <div className="text-8xl mb-4" role="img" aria-label={isBusy ? 'Busy status' : 'Available status'}>
          {emoji}
        </div>
        <h2
          role="status"
          aria-live="polite"
          className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight"
        >
          {message}
        </h2>
        <p className="text-white/80 text-sm">
          Last checked: {formatTime(checkedAt)}
        </p>
      </div>
    </div>
  );
}
import { X } from 'lucide-react';
import { playSfx } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';

interface ToasterProps {
  onRetry: () => void;
}

export function Toaster({ onRetry }: ToasterProps) {
  const { error, volumeOn, reducedSilliness } = useAppState();
  const dispatch = useAppDispatch();

  if (!error) return null;

  const handleClose = () => {
    playSfx('toast-close', volumeOn, reducedSilliness);
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const handleRetry = () => {
    playSfx('toast-retry', volumeOn, reducedSilliness);
    dispatch({ type: 'SET_ERROR', payload: null });
    onRetry();
  };

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md animate-in slide-in-from-top-2">
      <div className="bg-red-500 text-white rounded-2xl shadow-lg p-4 flex items-start gap-3">
        <div className="flex-1">
          <p className="font-medium mb-1">Network Hiccup! 💨</p>
          <p className="text-sm opacity-90">{error}</p>
          <button
            onClick={handleRetry}
            onPointerDown={() => playSfx('toast-retry', volumeOn, reducedSilliness)}
            aria-label="Retry checking status"
            className="mt-2 text-sm font-medium underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-red-500 rounded"
          >
            Try again?
          </button>
        </div>
        <button
          onClick={handleClose}
          onPointerDown={() => playSfx('toast-close', volumeOn, reducedSilliness)}
          aria-label="Close error message"
          className="text-white hover:bg-red-600 rounded p-1 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
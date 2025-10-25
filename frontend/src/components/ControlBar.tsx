import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Toggle } from './Toggle';
import { playSfx } from '@/lib/sounds';
import { useAppState, useAppDispatch } from '@/state/store';

interface ControlBarProps {
  onCheckNow: () => void;
}

export function ControlBar({ onCheckNow }: ControlBarProps) {
  const { autoPollOn, volumeOn, reducedSilliness, checkCount } = useAppState();
  const dispatch = useAppDispatch();
  const [challengeMode, setChallengeMode] = useState(false);
  const [checkNowLabel, setCheckNowLabel] = useState('Check Now');
  const [showTaco, setShowTaco] = useState(false);

  // Challenge mode: randomly swap button labels
  useEffect(() => {
    if (challengeMode && !reducedSilliness) {
      const labels = ['Check Now', 'Sniff Status', 'Poke Warp', 'Investigate', 'Query Vibes'];
      const randomLabel = labels[Math.floor(Math.random() * labels.length)];
      setCheckNowLabel(randomLabel);
      
      const timer = setTimeout(() => {
        setCheckNowLabel('Check Now');
      }, 1000);
      
      return () => clearTimeout(timer);
    } else {
      setCheckNowLabel('Check Now');
    }
  }, [challengeMode, reducedSilliness]);

  // Easter egg: 7 rapid clicks shows dancing taco
  useEffect(() => {
    if (checkCount >= 7) {
      setShowTaco(true);
      const timer = setTimeout(() => {
        setShowTaco(false);
        dispatch({ type: 'RESET_CHECK_COUNT' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [checkCount, dispatch]);

  const handleCheckNow = () => {
    playSfx('check-now', volumeOn, reducedSilliness);
    dispatch({ type: 'INCREMENT_CHECK_COUNT' });
    onCheckNow();
  };

  return (
    <div className="space-y-6">
      {/* Main Check Now Button */}
      <div className="flex justify-center">
        <button
          onClick={handleCheckNow}
          onPointerDown={() => playSfx('check-now', volumeOn, reducedSilliness)}
          aria-label="Check Warp status now"
          title="Manually check if Warp is busy"
          className="bg-gradient-to-r from-lime-400 to-lime-500 hover:from-lime-500 hover:to-lime-600 text-gray-900 font-bold py-4 px-8 rounded-2xl shadow-lg transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-lime-300 flex items-center gap-2"
        >
          <RefreshCw size={20} />
          {checkNowLabel}
        </button>
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap justify-center gap-6 text-white">
        <Toggle
          id="auto-poll"
          label="Auto-Poll"
          checked={autoPollOn}
          onChange={() => dispatch({ type: 'TOGGLE_AUTO_POLL' })}
          ariaLabel="Toggle automatic status polling every 10 seconds"
        />
        <Toggle
          id="volume"
          label="Volume"
          checked={volumeOn}
          onChange={() => dispatch({ type: 'TOGGLE_VOLUME' })}
          ariaLabel="Toggle sound effects on button clicks"
        />
        <Toggle
          id="reduced-silliness"
          label="Reduce Silliness"
          checked={reducedSilliness}
          onChange={() => dispatch({ type: 'TOGGLE_REDUCED_SILLINESS' })}
          ariaLabel="Disable animations and confetti for a calmer experience"
        />
        <Toggle
          id="challenge-mode"
          label="Challenge Mode"
          checked={challengeMode}
          onChange={() => setChallengeMode(!challengeMode)}
          ariaLabel="Enable challenge mode with random button label changes"
        />
      </div>

      {/* Easter Egg: Dancing Taco */}
      {showTaco && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
          <div className="text-9xl animate-bounce">
            🌮
          </div>
        </div>
      )}
    </div>
  );
}
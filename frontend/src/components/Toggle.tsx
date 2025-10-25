import { playSfx } from '@/lib/sounds';
import { useAppState } from '@/state/store';

interface ToggleProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
}

export function Toggle({ id, label, checked, onChange, ariaLabel }: ToggleProps) {
  const { volumeOn, reducedSilliness } = useAppState();

  const handlePointerDown = () => {
    playSfx(`toggle-${id}`, volumeOn, reducedSilliness);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel || label}
        onClick={onChange}
        onPointerDown={handlePointerDown}
        className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-lime-400 focus:ring-offset-2 hover:scale-105 active:scale-95"
        style={{
          backgroundColor: checked ? '#84cc16' : '#d1d5db',
        }}
      >
        <span
          className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
          style={{
            transform: checked ? 'translateX(1.5rem)' : 'translateX(0.25rem)',
          }}
        />
      </button>
      <label htmlFor={id} className="text-sm font-medium cursor-pointer">
        {label}
      </label>
    </div>
  );
}
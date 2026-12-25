import { useState, type ReactNode } from 'react';
import { FiPause, FiPlay } from 'react-icons/fi';

/**
 * An animation that plays on its own, with a pause button that appears on hover or keyboard focus
 * (and always on touch screens). Scripted animations get `paused` to hold where they are; CSS ones
 * freeze through the wrapper's data-paused attribute.
 */
export function Pausable({ className = '', children }: { className?: string; children: (paused: boolean) => ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={`pausable ${className}`} data-paused={paused || undefined}>
      {children(paused)}
      <button type="button" className="pause-toggle" aria-pressed={paused}
        aria-label={paused ? 'Play the animation' : 'Pause the animation'} onClick={() => setPaused((p) => !p)}>
        {paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
        <span>{paused ? 'Play' : 'Pause'}</span>
      </button>
    </div>
  );
}

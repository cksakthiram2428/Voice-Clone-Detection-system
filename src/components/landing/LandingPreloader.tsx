import React, { useEffect, useState } from 'react';
import { VoxShieldMark } from './VoxShieldMark';

interface LandingPreloaderProps {
  onRevealStart: () => void;
}

/**
 * Short Mineral Chalk preloader curtain (~760ms).
 * Skips immediately when prefers-reduced-motion is active.
 */
export const LandingPreloader: React.FC<LandingPreloaderProps> = ({ onRevealStart }) => {
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onRevealStart();
      setPhase('done');
      return;
    }

    const exitTimer = window.setTimeout(() => {
      onRevealStart();
      setPhase('exiting');
    }, 680);

    const unmountTimer = window.setTimeout(() => {
      setPhase('done');
    }, 1260);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [onRevealStart]);

  if (phase === 'done') return null;

  return (
    <div
      className={`preloader-curtain fixed inset-0 z-50 flex flex-col items-center justify-center editorial-paper ${
        phase === 'exiting' ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      aria-hidden={phase === 'exiting'}
      role="status"
      aria-label="Loading VoxShield"
    >
      <div className="flex flex-col items-center gap-6 px-6">
        <div className="flex items-center gap-3.5">
          <VoxShieldMark className="w-9 h-9" />
          <span
            className="text-3xl tracking-tight text-[#0D211F]"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 500 }}
          >
            VoxShield
          </span>
        </div>

        <div className="w-44 h-[1.5px] bg-[#0D211F]/14 overflow-hidden">
          <div className="h-full w-full bg-[#0B7A6B] preloader-line" />
        </div>
      </div>
    </div>
  );
};

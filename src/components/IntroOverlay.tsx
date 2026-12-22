import { useEffect, useState } from 'react';
import { PROFILE } from '../data.js';

interface IntroOverlayProps {
  onComplete: () => void;
}

export function IntroOverlay({ onComplete }: IntroOverlayProps) {
  const [stage, setStage] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage(1), 220);
    const t2 = window.setTimeout(() => setStage(2), 680);
    const t3 = window.setTimeout(() => setStage(3), 1260);
    const t4 = window.setTimeout(() => setExiting(true), 1780);
    const t5 = window.setTimeout(() => onComplete(), 2280);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(onComplete, 180);
  };

  return (
    <div
      role="status"
      aria-label="Loading portfolio intro"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#030611] transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient blue & orange light flare */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute h-[420px] w-[420px] rounded-full transition-all duration-700 ${
          stage >= 1 ? 'scale-100 opacity-70' : 'scale-50 opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(249,115,22,0.16) 42%, transparent 72%)',
        }}
      />

      {/* Igniting neon ring */}
      <div className="relative flex h-44 w-44 items-center justify-center">
        <svg
          viewBox="0 0 180 180"
          className={`h-full w-full transition-all duration-700 ${
            stage >= 1 ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="introRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <circle
            cx="90"
            cy="90"
            r="76"
            fill="none"
            stroke="rgba(148,184,255,0.14)"
            strokeWidth="2"
          />
          <circle
            cx="90"
            cy="90"
            r="76"
            fill="none"
            stroke="url(#introRingGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="477.5"
            strokeDashoffset={stage >= 2 ? 0 : 477.5}
            style={{
              transition: 'stroke-dashoffset 750ms cubic-bezier(0.16, 1, 0.3, 1)',
              transformOrigin: 'center',
              transform: 'rotate(-90deg)',
            }}
          />
        </svg>

        <span
          className={`absolute font-display text-4xl font-bold tracking-tight text-gradient-shimmer transition-all duration-500 ${
            stage >= 1 ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
          }`}
        >
          {PROFILE.brandMonogram}
        </span>
      </div>

      {/* Name reveal */}
      <div
        className={`mt-6 text-center transition-all duration-500 ${
          stage >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        <p className="font-display text-2xl font-semibold tracking-wide text-slate-100">
          {PROFILE.name}
        </p>
        <p
          className={`mt-1.5 text-xs tracking-[0.22em] text-sky-300/80 transition-opacity duration-500 ${
            stage >= 3 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {PROFILE.headlineRoleBottom}
        </p>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="mt-10 rounded-full border border-slate-700/80 bg-slate-900/60 px-5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/60 hover:text-white cursor-pointer"
      >
        Skip Intro
      </button>
    </div>
  );
}

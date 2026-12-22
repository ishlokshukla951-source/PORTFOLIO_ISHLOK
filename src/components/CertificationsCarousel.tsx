import { useRef, useState } from 'react';
import { Award, ChevronLeft, ChevronRight } from 'lucide-react';
import { CERTIFICATIONS } from '../data.js';
import { circularOffset, wrapIndex } from '../utils/portfolioLogic';

export function CertificationsCarousel() {
  const [active, setActive] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const total = CERTIFICATIONS.length;

  const prev = () => setActive((i) => wrapIndex(i - 1, total));
  const next = () => setActive((i) => wrapIndex(i + 1, total));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    if (dx < -45) next();
    else if (dx > 45) prev();
    dragStartRef.current = null;
  };

  return (
    <section
      id="certifications"
      className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 scroll-mt-24 overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl">
        <div className="reveal-heading text-center mb-12 space-y-2.5">
          <p className="font-mono-code text-xs uppercase tracking-[0.26em] text-sky-300/85">
            06 &mdash; Credentials
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
            <span className="text-gradient-blue">Certifications</span>
          </h2>
        </div>

        {/* Rotating Draggable 3D Stage */}
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerLeave={() => {
            dragStartRef.current = null;
          }}
          className="relative mx-auto flex h-[300px] sm:h-[325px] items-center justify-center perspective-1200 select-none cursor-grab active:cursor-grabbing"
          role="region"
          aria-roledescription="carousel"
          aria-label="Certifications carousel"
        >
          {CERTIFICATIONS.map((cert, idx) => {
            const offset = circularOffset(idx, active, total);
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const translateX = offset * 285;
            const translateZ = -absOffset * 140;
            const rotateY = offset * -24;
            const scale = isActive ? 1 : absOffset === 1 ? 0.84 : 0.7;
            const opacity = absOffset > 2 ? 0 : isActive ? 1 : absOffset === 1 ? 0.68 : 0.28;

            const accentBorder =
              cert.accent === 'orange'
                ? 'border-orange-400/55 shadow-[0_0_44px_-12px_rgba(249,115,22,0.58)]'
                : cert.accent === 'amber'
                  ? 'border-amber-400/55 shadow-[0_0_44px_-12px_rgba(251,191,36,0.52)]'
                  : cert.accent === 'violet'
                    ? 'border-violet-400/55 shadow-[0_0_44px_-12px_rgba(139,92,246,0.58)]'
                    : 'border-sky-400/55 shadow-[0_0_44px_-12px_rgba(56,189,248,0.58)]';

            return (
              <button
                key={cert.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`${cert.title} – ${cert.issuer}, ${cert.date}`}
                aria-pressed={isActive}
                className={`absolute left-1/2 top-1/2 w-[280px] sm:w-[345px] glass-panel rounded-3xl p-7 text-left transition-all duration-500 ease-out cursor-pointer preserve-3d overflow-hidden ${
                  isActive ? `${accentBorder} !bg-[#0a122a]` : 'border-white/12 hover:border-white/30'
                }`}
                style={{
                  position: 'absolute',
                  background: isActive ? 'linear-gradient(155deg, rgba(16, 28, 60, 0.98) 0%, rgba(8, 13, 30, 0.99) 100%)' : undefined,
                  transform: `translate(-50%, -50%) translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 10 - absOffset,
                  pointerEvents: absOffset > 2 ? 'none' : 'auto',
                }}
              >
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-orange-500/20 border border-white/15 text-amber-300">
                    <Award className="h-5.5 w-5.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium text-slate-300 tabular-nums">
                    {cert.date}
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                  {cert.title}
                </h3>

                <p className="mt-4 text-sm font-semibold text-sky-300">
                  {cert.issuer}
                </p>
              </button>
            );
          })}
        </div>

        {/* Carousel controls */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous certification"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            {CERTIFICATIONS.map((cert, idx) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show ${cert.title}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === active ? 'w-7 bg-sky-400' : 'w-2 bg-slate-600 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next certification"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-slate-200 transition-colors hover:border-orange-400/60 hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Accessible index strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {CERTIFICATIONS.map((cert, idx) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => setActive(idx)}
              className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                idx === active
                  ? 'border-sky-400/55 bg-sky-500/10'
                  : 'border-white/10 bg-[#080f24]/70 hover:border-white/25'
              }`}
            >
              <p className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                {cert.title}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {cert.issuer} · {cert.date}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

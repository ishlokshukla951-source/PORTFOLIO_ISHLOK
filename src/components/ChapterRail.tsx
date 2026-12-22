import { useEffect, useState } from 'react';
import { resolveActiveSection } from '../utils/portfolioLogic';

const CHAPTERS = [
  { id: 'home', label: 'Nexus' },
  { id: 'about', label: 'Workspace' },
  { id: 'skills', label: 'Tech Galaxy' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'objective', label: 'Objective' },
  { id: 'contact', label: 'Contact' },
];

export function ChapterRail() {
  const [scrollPct, setScrollPct] = useState(0);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const update = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
      const positions = CHAPTERS.map((ch) => {
        const el = document.getElementById(ch.id);
        return {
          id: ch.id,
          top: el ? el.getBoundingClientRect().top + window.scrollY : 99999,
        };
      });
      setActiveId(resolveActiveSection(positions, window.scrollY, 260));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Minimal top viewport reading progress indicator */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none bg-white/[0.04]"
      >
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-violet-400 to-orange-400 transition-[width] duration-100 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Desktop right-edge vertical chapter indicator */}
      <nav
        aria-label="Chapter navigation"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
      >
        {CHAPTERS.map((ch) => {
          const isActive = activeId === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpTo(ch.id)}
              aria-label={`Jump to ${ch.label}`}
              aria-current={isActive ? 'true' : undefined}
              className="group flex items-center gap-2.5 cursor-pointer py-0.5"
            >
              <span
                className={`text-[10px] font-medium uppercase tracking-[0.18em] transition-all duration-200 ${
                  isActive
                    ? 'opacity-100 translate-x-0 text-sky-300'
                    : 'opacity-0 translate-x-1 text-slate-400 group-hover:opacity-100 group-hover:translate-x-0'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-2.5 w-2.5 bg-gradient-to-br from-sky-400 to-orange-400 shadow-[0_0_12px_rgba(56,189,248,0.85)]'
                    : 'h-1.5 w-1.5 bg-slate-500/70 group-hover:bg-slate-200 group-hover:scale-125'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}

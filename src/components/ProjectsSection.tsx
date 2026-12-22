import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { PROJECTS } from '../data.js';
import { wrapIndex } from '../utils/portfolioLogic';
import { MagneticButton } from './MagneticButton';
import { TiltCard } from './TiltCard';

export function ProjectsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = PROJECTS[activeIndex];

  return (
    <section
      id="projects"
      className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="reveal-heading flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Featured <span className="text-gradient-orange">Projects</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {PROJECTS.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    idx === activeIndex
                      ? 'bg-orange-500/20 text-orange-200 border border-orange-400/60'
                      : 'bg-white/[0.04] text-slate-300 border border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  {project.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveIndex((i) => wrapIndex(i - 1, PROJECTS.length))}
                aria-label="Previous project"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((i) => wrapIndex(i + 1, PROJECTS.length))}
                aria-label="Next project"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Active 3D Project Stage */}
        <div className="perspective-1200">
          {active.id === 'inkloom-ai' ? (
            <TiltCard
              glowColor="orange"
              maxTilt={5}
              className="reveal-card glass-panel rounded-[2rem] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[420px] bg-[#060c1f] overflow-hidden">
                {active.image && (
                  <img
                    src={active.image}
                    alt={`${active.name} – ${active.subtitle}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060c1f]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#080e22]/85"
                />
              </div>

              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {active.name}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base font-medium text-sky-300">
                    {active.subtitle}
                  </p>
                  <p className="mt-3 text-sm sm:text-base italic text-amber-200/95">
                    &ldquo;{active.tagline}&rdquo;
                  </p>

                  <ul className="mt-6 space-y-3">
                    {active.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm text-slate-200/90 leading-relaxed"
                      >
                        <Check
                          className="h-4 w-4 text-orange-400 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <MagneticButton
                    href={active.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-orange-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    <span>Open Website</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </MagneticButton>
                </div>
              </div>
            </TiltCard>
          ) : (
            /* Campus Connect: strictly ONLY name and link, NO description */
            <TiltCard
              glowColor="blue"
              maxTilt={6}
              className="reveal-card glass-panel rounded-[2rem] px-8 py-20 sm:py-28 flex flex-col items-center justify-center text-center"
            >
              <h3 className="font-display text-3xl sm:text-5xl font-bold text-gradient-blue tracking-tight">
                {active.name}
              </h3>
              <MagneticButton
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-sky-400/60 bg-sky-500/15 px-7 py-3 text-sm sm:text-base font-semibold text-sky-100 transition-all hover:bg-sky-500/25 hover:border-sky-300 hover:shadow-[0_0_28px_-6px_rgba(56,189,248,0.65)]"
              >
                <span>Open Project</span>
                <ExternalLink className="h-4.5 w-4.5" aria-hidden="true" />
              </MagneticButton>
            </TiltCard>
          )}
        </div>

        {/* Side-by-side quick switcher cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROJECTS.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`glass-panel rounded-2xl p-5 text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                idx === activeIndex
                  ? 'border-orange-400/60 shadow-[0_0_30px_-12px_rgba(249,115,22,0.5)]'
                  : 'hover:border-sky-400/40'
              }`}
            >
              <div className="min-w-0">
                <p className="font-display text-lg font-semibold text-white truncate">
                  {project.name}
                </p>
                {project.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-300 truncate">{project.subtitle}</p>
                )}
              </div>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Open ${project.name}`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:border-orange-400/60 hover:text-orange-300 transition-colors"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

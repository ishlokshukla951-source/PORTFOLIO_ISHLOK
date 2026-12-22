import { useEffect, useRef, useState } from 'react';
import { Briefcase, Check, GraduationCap } from 'lucide-react';
import { EDUCATION, EXPERIENCE } from '../data.js';
import { TiltCard } from './TiltCard';

export function ExperienceEducation() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [lineProgress, setLineProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.72;
      const raw = (viewportMid - rect.top) / Math.max(rect.height, 1);
      setLineProgress(Math.min(1, Math.max(0.1, raw)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <>
      {/* 04 — Experience Timeline with scroll-linked glowing progress spine */}
      <section
        id="experience"
        className="relative z-10 py-24 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="reveal-heading text-center mb-14 space-y-2.5">
            <p className="font-mono-code text-xs uppercase tracking-[0.26em] text-sky-300/85">
              04 &mdash; Journey
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              <span className="text-gradient-blue">Experience</span>
            </h2>
          </div>

          <div ref={timelineRef} className="relative pl-6 sm:pl-10">
            {/* Dim structural track */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3.5 top-3 bottom-3 w-[2px] rounded-full bg-white/10"
            />
            {/* Glowing animated progress fill */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3.5 top-3 w-[2px] rounded-full bg-gradient-to-b from-sky-400 via-violet-400 to-orange-400 shadow-[0_0_16px_rgba(56,189,248,0.65)] transition-[height] duration-150 ease-out"
              style={{ height: `calc((100% - 1.5rem) * ${lineProgress})` }}
            />

            {EXPERIENCE.map((exp) => (
              <div key={exp.id} className="relative mb-8 last:mb-0">
                {/* Timeline milestone node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[34px] top-7 flex h-4 w-4 items-center justify-center rounded-full bg-[#060c1f] border-2 border-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.9)]"
                />

                <TiltCard
                  glowColor="blue"
                  maxTilt={4}
                  className="reveal-slide-left glass-panel hover-sheen rounded-3xl p-7 sm:p-9"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 border border-sky-400/35 text-sky-300">
                        <Briefcase className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                          {exp.role}
                        </h3>
                        <p className="mt-0.5 text-sm sm:text-base font-medium text-orange-300">
                          {exp.organization}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm text-slate-300 sm:text-right shrink-0">
                      <p className="font-medium text-slate-100">{exp.period}</p>
                      <p className="text-slate-400 mt-0.5">{exp.duration}</p>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    {exp.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm sm:text-base text-slate-200/90 leading-relaxed"
                      >
                        <Check
                          className="h-4 w-4 text-sky-400 shrink-0 mt-1.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — Education: Alternating 3D Milestone Path */}
      <section
        id="education"
        className="relative z-10 py-24 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="reveal-heading text-center mb-14 space-y-2.5">
            <p className="font-mono-code text-xs uppercase tracking-[0.26em] text-orange-300/85">
              05 &mdash; Academic Path
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              <span className="text-gradient-orange">Education</span>
            </h2>
          </div>

          <div className="relative perspective-1200 space-y-6">
            {/* Subtle centered vertical spine on desktop */}
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute left-1/2 -translate-x-1/2 top-4 bottom-4 w-px bg-gradient-to-b from-orange-400/50 via-sky-400/45 to-violet-400/40"
            />

            {EDUCATION.map((edu, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={edu.id}
                  className={`relative md:w-[calc(50%-1.75rem)] ${
                    isLeft ? 'md:mr-auto' : 'md:ml-auto'
                  }`}
                >
                  {/* Milestone connector dot */}
                  <span
                    aria-hidden="true"
                    className={`hidden md:block absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 bg-[#060c1f] ${
                      isLeft ? '-right-[2.15rem]' : '-left-[2.15rem]'
                    } ${
                      idx === 0
                        ? 'border-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.85)]'
                        : idx === 1
                          ? 'border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.85)]'
                          : 'border-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.85)]'
                    }`}
                  />

                  <TiltCard
                    glowColor={idx === 0 ? 'orange' : idx === 1 ? 'blue' : 'violet'}
                    maxTilt={5}
                    className={`${isLeft ? 'reveal-slide-left' : 'reveal-slide-right'} glass-panel glass-panel-hover hover-sheen rounded-3xl p-6 sm:p-7`}
                  >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                          idx === 0
                            ? 'bg-orange-500/15 border-orange-400/35 text-orange-300'
                            : idx === 1
                              ? 'bg-sky-500/15 border-sky-400/35 text-sky-300'
                              : 'bg-violet-500/15 border-violet-400/35 text-violet-300'
                        }`}
                      >
                        <GraduationCap className="h-5.5 w-5.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                          {edu.degree}
                        </h3>
                        <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                          {edu.institution}
                        </p>
                      </div>
                    </div>

                    <div className="text-sm font-medium text-amber-200/95 sm:text-right shrink-0">
                      {edu.status}
                    </div>
                  </div>
                </TiltCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

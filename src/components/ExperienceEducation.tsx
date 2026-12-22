import { Briefcase, Check, GraduationCap } from 'lucide-react';
import { EDUCATION, EXPERIENCE } from '../data.js';
import { TiltCard } from './TiltCard';

export function ExperienceEducation() {
  return (
    <>
      {/* Experience Timeline */}
      <section
        id="experience"
        className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="reveal-heading text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              <span className="text-gradient-blue">Experience</span>
            </h2>
          </div>

          <div className="relative pl-6 sm:pl-10">
            {/* Vertical glowing timeline spine */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3.5 top-3 bottom-3 w-[2px] rounded-full bg-gradient-to-b from-sky-400 via-violet-400 to-orange-400"
            />

            {EXPERIENCE.map((exp) => (
              <div key={exp.id} className="relative mb-8 last:mb-0">
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[34px] top-7 flex h-4 w-4 items-center justify-center rounded-full bg-[#060c1f] border-2 border-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.85)]"
                />

                <TiltCard
                  glowColor="blue"
                  maxTilt={4}
                  className="reveal-card glass-panel rounded-3xl p-7 sm:p-9"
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

      {/* Education: 3 stacked 3D cards */}
      <section
        id="education"
        className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="reveal-heading text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              <span className="text-gradient-orange">Education</span>
            </h2>
          </div>

          <div className="perspective-1200 space-y-5">
            {EDUCATION.map((edu, idx) => {
              const offsetClass =
                idx === 1 ? 'sm:mx-4' : idx === 2 ? 'sm:mx-8' : '';
              return (
                <TiltCard
                  key={edu.id}
                  glowColor={idx === 0 ? 'orange' : idx === 1 ? 'blue' : 'violet'}
                  maxTilt={5}
                  className={`reveal-card glass-panel glass-panel-hover rounded-3xl p-6 sm:p-8 ${offsetClass}`}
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
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

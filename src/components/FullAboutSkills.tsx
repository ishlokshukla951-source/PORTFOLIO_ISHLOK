import { PROFILE, SKILL_CATEGORIES } from '../data.js';
import { SkillIcon } from './SkillIcon';
import { TiltCard } from './TiltCard';

export function FullAboutSkills() {
  return (
    <>
      {/* Full Professional Summary */}
      <section
        id="about"
        className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="reveal-heading text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Professional <span className="text-gradient-orange">Summary</span>
            </h2>
          </div>

          <TiltCard
            glowColor="blue"
            maxTilt={4}
            className="reveal-card glass-panel rounded-3xl p-7 sm:p-10"
          >
            <p className="text-base sm:text-lg text-slate-200/95 leading-[1.85] text-pretty">
              {PROFILE.summaryFull}
            </p>
          </TiltCard>
        </div>
      </section>

      {/* Interactive 3D Technology Showcase */}
      <section
        id="skills"
        className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="reveal-heading text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Technical <span className="text-gradient-blue">Skills</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SKILL_CATEGORIES.map((group) => (
              <TiltCard
                key={group.id}
                glowColor={
                  group.id === 'languages' || group.id === 'tools'
                    ? 'orange'
                    : group.id === 'ai'
                      ? 'violet'
                      : 'blue'
                }
                maxTilt={6}
                className="reveal-card glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-white pb-4 border-b border-white/10">
                    {group.title}
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {group.items.map((skill) => {
                      const glowRing =
                        skill.accent === 'orange'
                          ? 'group-hover:border-orange-400/55 group-hover:shadow-[0_0_20px_-6px_rgba(249,115,22,0.55)]'
                          : skill.accent === 'violet'
                            ? 'group-hover:border-violet-400/55 group-hover:shadow-[0_0_20px_-6px_rgba(139,92,246,0.55)]'
                            : skill.accent === 'amber'
                              ? 'group-hover:border-amber-400/55 group-hover:shadow-[0_0_20px_-6px_rgba(251,191,36,0.5)]'
                              : 'group-hover:border-sky-400/55 group-hover:shadow-[0_0_20px_-6px_rgba(56,189,248,0.55)]';

                      return (
                        <li
                          key={skill.id}
                          className={`group flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 transition-all duration-200 hover:-translate-y-1 hover:bg-white/[0.05] ${glowRing}`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#070e24] border border-white/10 transition-transform duration-300 group-hover:rotate-[10deg] group-hover:scale-110">
                            <SkillIcon skillId={skill.id} className="h-6 w-6" />
                          </span>
                          <span className="text-sm font-medium text-slate-100 leading-snug">
                            {skill.name}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { ALL_SKILLS, PORTFOLIO_ASSETS, PROFILE, PROJECTS } from '../data.js';
import { createTransparentCutout } from '../utils/cutoutImage';
import { wrapIndex } from '../utils/portfolioLogic';
import { SkillIcon } from './SkillIcon';
import { TiltCard } from './TiltCard';

export function BentoShowcase() {
  const [laptopSrc, setLaptopSrc] = useState(PORTFOLIO_ASSETS.aboutLaptop);
  const [projectIdx, setProjectIdx] = useState(0);

  useEffect(() => {
    let active = true;
    createTransparentCutout(PORTFOLIO_ASSETS.aboutLaptop, {
      maxDimension: 620,
      colorTolerance: 18,
      maxChannel: 28,
      feather: 1,
      protectEllipse: { cx: 0.5, cy: 0.52, rx: 0.34, ry: 0.3 },
    }).then((url) => {
      if (active) setLaptopSrc(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentProject = PROJECTS[projectIdx];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Portfolio overview highlights"
      className="relative z-10 py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Card 1: About Me */}
        <TiltCard
          glowColor="blue"
          className="reveal-card glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between"
        >
          <div>
            <h2 className="font-display text-xl font-semibold text-white">About Me</h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              {PROFILE.summaryShort}
            </p>
          </div>

          <div className="my-5 flex items-center justify-center">
            <div className="animate-laptop-float w-48 sm:w-56">
              <img
                src={laptopSrc}
                alt="Floating 3D laptop with abstract AI glyph"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(56,189,248,0.22)]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-sky-200 transition-colors hover:bg-sky-500/20 hover:border-sky-400/70 cursor-pointer"
          >
            <span>Know More</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </TiltCard>

        {/* Card 2: My Skills */}
        <TiltCard
          glowColor="violet"
          className="reveal-card glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-white">My Skills</h2>
              <button
                type="button"
                onClick={() => scrollTo('skills')}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore →
              </button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {ALL_SKILLS.map((skill) => (
                <div
                  key={skill.id}
                  className="group inline-flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/[0.08] px-3 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/40 hover:bg-sky-500/[0.07]"
                >
                  <div className="shrink-0 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110">
                    <SkillIcon skillId={skill.id} className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-medium text-slate-200 whitespace-nowrap">
                    {'shortName' in skill && typeof skill.shortName === 'string'
                      ? skill.shortName
                      : skill.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TiltCard>

        {/* Card 3: My Projects Carousel */}
        <TiltCard
          glowColor="orange"
          className="reveal-card glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-white">My Projects</h2>
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-1 text-xs font-medium text-orange-300 hover:text-orange-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl overflow-hidden border border-white/10 bg-[#070d20]">
              {currentProject.image ? (
                <img
                  src={currentProject.image}
                  alt={currentProject.name}
                  referrerPolicy="no-referrer"
                  className="h-40 w-full object-cover"
                />
              ) : (
                <div className="h-40 w-full flex flex-col items-center justify-center bg-gradient-to-br from-sky-950/80 via-[#070d20] to-violet-950/70 p-4 text-center">
                  <span className="font-display text-2xl font-bold text-gradient-blue">
                    {currentProject.name}
                  </span>
                </div>
              )}

              <div className="p-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  {currentProject.name}
                </h3>
                {currentProject.tagline && (
                  <p className="mt-1 text-xs text-slate-300">{currentProject.tagline}</p>
                )}
                <a
                  href={currentProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-400/45 px-4 py-1.5 text-xs font-semibold text-orange-200 transition-colors hover:bg-orange-500/25 hover:border-orange-300"
                >
                  <span>Visit Project</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {PROJECTS.map((proj, i) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setProjectIdx(i)}
                  aria-label={`Preview ${proj.name}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === projectIdx ? 'w-6 bg-orange-400' : 'w-2 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setProjectIdx((i) => wrapIndex(i - 1, PROJECTS.length))}
                aria-label="Previous project preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:border-sky-400/50 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setProjectIdx((i) => wrapIndex(i + 1, PROJECTS.length))}
                aria-label="Next project preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:border-sky-400/50 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}

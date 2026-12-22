import { useRef, useState } from 'react';
import { ALL_SKILLS, PORTFOLIO_ASSETS, PROFILE, SKILL_CATEGORIES } from '../data.js';
import { computeCardTilt } from '../utils/portfolioLogic';
import { SkillIcon } from './SkillIcon';
import { TiltCard } from './TiltCard';

// Carefully art-directed asymmetric orbital tilt offsets for desktop Technology Galaxy
const GALAXY_OFFSETS = [
  'lg:-translate-y-3',
  'lg:translate-y-4',
  'lg:-translate-y-1',
  'lg:translate-y-5',
  'lg:-translate-y-4',
  'lg:translate-y-2',
  'lg:-translate-y-2',
  'lg:translate-y-4',
  'lg:-translate-y-3',
  'lg:translate-y-1',
];

export function FullAboutSkills() {
  const laptopStageRef = useRef<HTMLDivElement>(null);
  const [laptopTilt, setLaptopTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const onLaptopMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !laptopStageRef.current) return;
    const rect = laptopStageRef.current.getBoundingClientRect();
    setLaptopTilt(
      computeCardTilt(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height, 14)
    );
  };

  const onLaptopLeave = () => {
    setLaptopTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  return (
    <>
      {/* 01 — Asymmetric Editorial Digital Workspace (no flat rectangle box) */}
      <section
        id="about"
        className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
            {/* LEFT: Open editorial typography */}
            <div className="lg:col-span-6 space-y-6 reveal-heading">
              <p className="font-mono-code text-xs uppercase tracking-[0.26em] text-sky-300/85">
                01 &mdash; Digital Workspace
              </p>

              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.12]">
                Professional <span className="text-gradient-orange">Summary</span>
              </h2>

              <div
                aria-hidden="true"
                className="h-[2px] w-20 rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-orange-400"
              />

              <p className="text-base sm:text-lg text-slate-200/92 leading-[1.88] max-w-xl text-pretty">
                {PROFILE.summaryFull}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-slate-400 font-mono-code">
                <span className="text-sky-300/90">B.Tech CSE &middot; Invertis University</span>
                <span className="text-orange-300/90">{PROFILE.location}</span>
              </div>
            </div>

            {/* RIGHT: Floating 3D Holographic Laptop Composition */}
            <div
              ref={laptopStageRef}
              onPointerMove={onLaptopMove}
              onPointerLeave={onLaptopLeave}
              className="lg:col-span-6 relative flex items-center justify-center min-h-[300px] sm:min-h-[360px] perspective-1200 reveal-workspace"
            >
              {/* Concentric ambient depth rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[270px] w-[270px] sm:h-[340px] sm:w-[340px] rounded-full border border-sky-400/18 animate-ring-spin"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[210px] w-[210px] sm:h-[268px] sm:w-[268px] rounded-full border border-dashed border-orange-400/20 animate-ring-spin-reverse"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-64 w-64 rounded-full opacity-60"
                style={{
                  background:
                    'radial-gradient(circle, rgba(56,189,248,0.24) 0%, rgba(139,92,246,0.12) 45%, rgba(249,115,22,0.1) 65%, transparent 78%)',
                }}
              />

              {/* Subtle floating glass accents in workspace depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:flex absolute left-4 lg:left-6 top-8 rounded-xl border border-sky-400/25 bg-[#09122a]/75 px-3.5 py-2 font-mono-code text-xs text-sky-300/90 shadow-[0_12px_28px_-10px_rgba(56,189,248,0.45)] animate-holo-drift"
              >
                &lt;/&gt;
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:flex absolute right-4 lg:right-8 bottom-10 rounded-xl border border-orange-400/25 bg-[#09122a]/75 px-3.5 py-2 font-mono-code text-xs text-orange-300/90 shadow-[0_12px_28px_-10px_rgba(249,115,22,0.45)] animate-holo-drift-alt"
              >
                {'{ }'}
              </div>

              {/* Tilting 3D laptop stage (seamless feathered radial mask, zero rectangular border) */}
              <div
                className="relative z-10 w-[290px] sm:w-[370px] lg:w-[410px] transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${laptopTilt.rotateX}deg) rotateY(${laptopTilt.rotateY}deg) translateZ(18px)`,
                }}
              >
                <div className="animate-laptop-float">
                  <img
                    src={PORTFOLIO_ASSETS.aboutLaptop}
                    alt="Interactive 3D laptop displaying an abstract AI glyph"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 49% 49% at 50% 50%, #000 50%, rgba(0,0,0,0.5) 74%, transparent 98%)',
                      maskImage:
                        'radial-gradient(ellipse 49% 49% at 50% 50%, #000 50%, rgba(0,0,0,0.5) 74%, transparent 98%)',
                    }}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full opacity-45"
                  style={{
                    background: `radial-gradient(240px circle at ${laptopTilt.glareX}% ${laptopTilt.glareY}%, rgba(56,189,248,0.22), transparent 65%)`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Interactive 3D Technology Galaxy */}
      <section
        id="skills"
        className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-24 overflow-x-clip"
      >
        <div className="mx-auto max-w-6xl">
          <div className="reveal-heading text-center mb-10 space-y-3">
            <p className="font-mono-code text-xs uppercase tracking-[0.26em] text-orange-300/85">
              02 &mdash; Technology Galaxy
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Technical <span className="text-gradient-blue">Skills</span>
            </h2>
          </div>

          {/* Orbit Category Filter */}
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="mb-12 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-sky-500/20 text-sky-100 border border-sky-400/65 shadow-[0_0_22px_-6px_rgba(56,189,248,0.65)]'
                  : 'bg-white/[0.03] text-slate-300 border border-white/10 hover:text-white hover:border-white/25'
              }`}
            >
              All ({ALL_SKILLS.length})
            </button>
            {SKILL_CATEGORIES.map((group) => {
              const active = selectedCategory === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(group.id)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-orange-500/20 text-orange-100 border border-orange-400/65 shadow-[0_0_22px_-6px_rgba(249,115,22,0.65)]'
                      : 'bg-white/[0.03] text-slate-300 border border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  {group.title}
                </button>
              );
            })}
          </div>

          {/* 3D Floating Technology Constellation (zero percentages or levels) */}
          <div className="relative perspective-1200">
            {/* Subtle orbital ellipse backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute inset-x-10 top-1/2 -translate-y-1/2 h-[260px] rounded-[100%] border border-sky-400/12"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(56,189,248,0.06) 0%, rgba(139,92,246,0.04) 45%, transparent 72%)',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
              {ALL_SKILLS.map((skill, idx) => {
                const group = SKILL_CATEGORIES.find((g) => g.title === skill.category);
                const matches = selectedCategory === 'all' || group?.id === selectedCategory;
                const glowColor =
                  skill.accent === 'orange'
                    ? 'orange'
                    : skill.accent === 'violet'
                      ? 'violet'
                      : 'blue';

                const accentRing =
                  skill.accent === 'orange'
                    ? 'border-orange-400/35 hover:border-orange-400/75 hover:shadow-[0_12px_34px_-12px_rgba(249,115,22,0.55)]'
                    : skill.accent === 'violet'
                      ? 'border-violet-400/35 hover:border-violet-400/75 hover:shadow-[0_12px_34px_-12px_rgba(139,92,246,0.55)]'
                      : skill.accent === 'amber'
                        ? 'border-amber-400/35 hover:border-amber-400/75 hover:shadow-[0_12px_34px_-12px_rgba(251,191,36,0.52)]'
                        : 'border-sky-400/35 hover:border-sky-400/75 hover:shadow-[0_12px_34px_-12px_rgba(56,189,248,0.55)]';

                return (
                  <div
                    key={skill.id}
                    className={`transition-all duration-400 ease-out ${GALAXY_OFFSETS[idx % GALAXY_OFFSETS.length]} ${
                      matches
                        ? 'opacity-100 scale-100'
                        : 'opacity-25 scale-95 pointer-events-none'
                    }`}
                  >
                    <TiltCard
                      glowColor={glowColor}
                      maxTilt={11}
                      className={`reveal-card group h-full glass-panel hover-sheen rounded-3xl p-5 flex flex-col items-start justify-between gap-4 border transition-all duration-300 hover:-translate-y-1.5 ${accentRing}`}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#070e24] border border-white/12 transition-transform duration-300 group-hover:rotate-[10deg] group-hover:scale-110">
                        <SkillIcon skillId={skill.id} className="h-7 w-7" />
                      </div>

                      <div>
                        <h3 className="font-display text-sm sm:text-base font-semibold text-white leading-snug">
                          {skill.name}
                        </h3>
                        <p className="mt-1 text-[11px] font-mono-code text-slate-400 leading-snug">
                          {skill.category}
                        </p>
                      </div>
                    </TiltCard>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

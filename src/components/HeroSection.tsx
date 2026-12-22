import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, MapPin } from 'lucide-react';
import { PORTFOLIO_ASSETS, PROFILE, STATS_BAR } from '../data.js';
import { createTransparentCutout } from '../utils/cutoutImage';
import { prefersReducedMotion } from '../utils/isSoftwareGl';
import { easeOutCubic } from '../utils/portfolioLogic';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  ready: boolean;
}

function AnimatedStatValue({
  target,
  suffix,
  fallback,
  start,
}: {
  target: number | null;
  suffix: string;
  fallback: string;
  start: boolean;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (target === null || !start) return;
    if (prefersReducedMotion()) {
      setVal(target);
      return;
    }
    let rafId = 0;
    const duration = 1100;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      setVal(Math.round(easeOutCubic(progress) * target));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, start]);

  if (target === null) {
    return <span>{fallback}</span>;
  }

  const label =
    suffix === '-Day'
      ? `${val}-Day Python Internship`
      : target === 2
        ? `${val} Projects`
        : `${val} Certifications`;

  return <span className="tabular-nums">{label}</span>;
}

export function HeroSection({ ready }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [robotSrc, setRobotSrc] = useState(PORTFOLIO_ASSETS.heroRobot);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [statsStarted, setStatsStarted] = useState(false);

  // Create clean transparent cutout of the bright white companion robot (keeps dark hero character crisp without flood-fill speckles)
  useEffect(() => {
    let active = true;
    createTransparentCutout(PORTFOLIO_ASSETS.heroRobot, {
      maxDimension: 520,
      colorTolerance: 28,
      maxChannel: 44,
      feather: 1,
    }).then((url) => {
      if (active) setRobotSrc(url);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (ready) {
      const t = window.setTimeout(() => setStatsStarted(true), 220);
      return () => window.clearTimeout(t);
    }
  }, [ready]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const scrollToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const nameWords = PROFILE.name.split(' ');
  const roleBottomWords = PROFILE.headlineRoleBottom.split(' ');

  return (
    <section
      id="home"
      className="relative z-10 min-h-screen flex flex-col justify-between pt-28 pb-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto w-full max-w-6xl flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-6">
        {/* LEFT: Editorial Word-by-Word Reveal Typography & CTAs */}
        <div
          className={`lg:col-span-6 space-y-6 transition-opacity duration-500 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Location */}
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-[#0a132c]/82 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-sky-200/95">
            <MapPin className="h-3.5 w-3.5 text-orange-400 shrink-0" aria-hidden="true" />
            <span>{PROFILE.location}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.55rem] font-bold leading-[1.1] tracking-tight text-balance">
            <span className="block overflow-hidden pb-0.5">
              <span
                className={ready ? 'word-reveal text-slate-100' : 'inline-block opacity-0'}
                style={{ animationDelay: '60ms' }}
              >
                {PROFILE.headlinePrefix}
              </span>
            </span>

            <span className="block overflow-hidden pb-1 mt-0.5">
              {nameWords.map((word, idx) => (
                <span
                  key={word}
                  className={ready ? 'word-reveal text-gradient-shimmer mr-3 last:mr-0' : 'inline-block opacity-0 mr-3'}
                  style={{ animationDelay: `${150 + idx * 90}ms` }}
                >
                  {word}
                </span>
              ))}
            </span>

            <span className="block overflow-hidden pb-0.5 mt-3">
              <span
                className={ready ? 'word-reveal text-slate-100 text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold' : 'inline-block opacity-0'}
                style={{ animationDelay: '340ms' }}
              >
                {PROFILE.headlineRoleTop}
              </span>
            </span>

            <span className="block overflow-hidden pb-1 mt-0.5">
              {roleBottomWords.map((word, idx) => (
                <span
                  key={word}
                  className={ready ? 'word-reveal text-gradient-blue text-3xl sm:text-4xl lg:text-[2.75rem] font-bold mr-2.5 last:mr-0' : 'inline-block opacity-0 mr-2.5'}
                  style={{ animationDelay: `${430 + idx * 95}ms` }}
                >
                  {word}
                </span>
              ))}
            </span>
          </h1>

          <p
            className={`text-sm sm:text-base text-slate-300 tracking-wide max-w-xl leading-relaxed transition-all duration-700 delay-300 ${
              ready ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            {PROFILE.titleLine}
          </p>

          <div
            className={`flex flex-wrap items-center gap-4 pt-2 transition-all duration-700 delay-[420ms] ${
              ready ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            <MagneticButton
              href="#projects"
              onClick={scrollToProjects}
              className="btn-orange-glow hover-sheen inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0"
            >
              <span>View My Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <MagneticButton
              href={PROFILE.resumePath}
              download={PROFILE.resumeFileName}
              className="hover-sheen inline-flex items-center gap-2 rounded-full border border-slate-400/35 bg-[#0a1228]/82 px-6 py-3 text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-all duration-200 hover:border-sky-400/65 hover:text-sky-200 hover:shadow-[0_0_24px_-8px_rgba(56,189,248,0.65)]"
            >
              <Download className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>Download Resume</span>
            </MagneticButton>
          </div>
        </div>

        {/* RIGHT: Layered 3D Cinematic Character Stage */}
        <div
          ref={stageRef}
          className={`lg:col-span-6 relative flex items-center justify-center min-h-[410px] sm:min-h-[490px] lg:min-h-[545px] transition-all duration-1000 ${
            ready ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-10 scale-95 opacity-0'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {/* Seamless atmospheric inner-portal backdrop (eliminates hard cutout edges) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{
              transform: `translate3d(${parallax.x * -10}px, ${parallax.y * -8}px, 0)`,
              transition: 'transform 160ms linear',
            }}
          >
            <div className="relative h-[320px] w-[320px] sm:h-[410px] sm:w-[410px] rounded-full animate-ring-pulse">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(6,11,26,0.92) 32%, rgba(56,189,248,0.16) 56%, rgba(139,92,246,0.12) 67%, rgba(249,115,22,0.06) 76%, transparent 82%)',
                }}
              />
              <div
                className="absolute inset-2 rounded-full border border-sky-400/22 animate-ring-spin"
                style={{ boxShadow: '0 0 42px -6px rgba(56, 189, 248, 0.35)' }}
              />
              <div className="absolute inset-7 rounded-full border border-dashed border-orange-400/22 animate-ring-spin-reverse" />
            </div>
          </div>

          {/* Floating holographic abstract panel (upper-left orbital prop, cleared off the ring arc) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:flex absolute left-0 lg:-left-6 top-8 z-20 flex-col gap-2 rounded-2xl border border-sky-400/28 bg-[#091229]/78 px-4 py-3 shadow-[0_14px_30px_-10px_rgba(56,189,248,0.45)] animate-holo-drift"
            style={{
              transform: `translate3d(${parallax.x * 18}px, ${parallax.y * 12}px, 0)`,
              transition: 'transform 150ms linear',
            }}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400/80" />
              <span className="h-1.5 w-8 rounded-full bg-sky-300/65" />
            </div>
            <span className="block h-1.5 w-14 rounded-full bg-white/15" />
            <span className="block h-1.5 w-10 rounded-full bg-orange-400/65" />
          </div>

          {/* Main Character Portrait (original crisp render with smooth feathered radial mask) */}
          <div
            className="relative z-10 w-[290px] sm:w-[360px] lg:w-[404px] select-none"
            style={{
              transform: `translate3d(${parallax.x * 10}px, ${parallax.y * 7}px, 0) rotateY(${parallax.x * 4}deg) rotateX(${parallax.y * -2.5}deg)`,
              transition: 'transform 160ms linear',
            }}
          >
            <div className="animate-hero-breath relative">
              <img
                src={PORTFOLIO_ASSETS.heroCharacter}
                alt="3D character of Ishlok Shukla sitting on a futuristic ledge in a black hoodie with glowing code symbol"
                referrerPolicy="no-referrer"
                className="relative z-0 w-full h-auto object-contain"
                style={{
                  filter: 'contrast(1.04) saturate(1.08)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 49% 50% at 50% 50%, #000 62%, rgba(0,0,0,0.6) 82%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 49% 50% at 50% 50%, #000 62%, rgba(0,0,0,0.6) 82%, transparent 100%)',
                }}
              />
            </div>
          </div>

          {/* Companion White Robot floating on upper-right with subtle visor blink glint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 sm:right-2 lg:-right-2 top-10 sm:top-12 z-20 w-[112px] sm:w-[144px] lg:w-[158px]"
            style={{
              transform: `translate3d(${parallax.x * 24}px, ${parallax.y * 18}px, 0)`,
              transition: 'transform 130ms linear',
            }}
          >
            <div className="animate-robot-bob relative">
              <img
                src={robotSrc}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain drop-shadow-[0_14px_28px_rgba(56,189,248,0.34)]"
              />
              {/* Soft animated visor blink accent */}
              <span
                className="animate-visor-blink absolute left-[46%] top-[33%] h-[6px] w-[26%] rounded-full bg-[#091224]/80"
                style={{ transformOrigin: 'center' }}
              />
            </div>
          </div>

          {/* Decorative floating glass prop sign bottom-left */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:flex absolute left-6 bottom-12 z-20 flex-col gap-1.5 rounded-xl border border-orange-400/25 bg-[#0a1228]/78 p-3 shadow-[0_12px_28px_-10px_rgba(249,115,22,0.4)] animate-holo-drift-alt"
            style={{
              transform: `translate3d(${parallax.x * -14}px, ${parallax.y * 10}px, 0)`,
              transition: 'transform 160ms linear',
            }}
          >
            <span className="block h-1.5 w-12 rounded-full bg-sky-400/70" />
            <span className="block h-1.5 w-8 rounded-full bg-orange-400/80" />
            <span className="block h-1.5 w-10 rounded-full bg-violet-400/60" />
          </div>
        </div>
      </div>

      {/* Full-width Glass Stats Bar (strictly real numbers only) */}
      <div className="mx-auto w-full max-w-6xl mt-8">
        <div className="glass-panel hover-sheen rounded-2xl px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[0.78fr_0.96fr_0.94fr_1.32fr] gap-5 lg:gap-4 lg:divide-x lg:divide-white/10">
          {STATS_BAR.map((stat, idx) => (
            <div
              key={stat.id}
              className={`flex flex-col ${idx > 0 ? 'lg:pl-6' : ''}`}
            >
              <span className="font-display text-base sm:text-lg lg:text-[1.125rem] font-bold text-white tracking-tight whitespace-nowrap">
                <AnimatedStatValue
                  target={stat.numericTarget}
                  suffix={stat.suffix}
                  fallback={stat.headline}
                  start={statsStarted}
                />
              </span>
              <span className="mt-1 text-xs sm:text-sm text-slate-300/90">
                {stat.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

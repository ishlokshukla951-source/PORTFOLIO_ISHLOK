import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { EASTER_EGG_PHRASE } from './data.js';
import { BentoShowcase } from './components/BentoShowcase';
import { CertificationsCarousel } from './components/CertificationsCarousel';
import { CustomCursor } from './components/CustomCursor';
import { EasterEggBurst } from './components/EasterEggBurst';
import { ExperienceEducation } from './components/ExperienceEducation';
import { FullAboutSkills } from './components/FullAboutSkills';
import { HeroSection } from './components/HeroSection';
import { IntroOverlay } from './components/IntroOverlay';
import { Navbar } from './components/Navbar';
import { ObjectiveContactFooter } from './components/ObjectiveContactFooter';
import { ProjectsSection } from './components/ProjectsSection';
import { SceneCanvas } from './components/SceneCanvas';
import { prefersReducedMotion } from './utils/isSoftwareGl';
import { advanceEasterEggBuffer, shouldSkipIntro } from './utils/portfolioLogic';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [introDone, setIntroDone] = useState(() => shouldSkipIntro(window.location.search));
  const [easterEggSignal, setEasterEggSignal] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const keyBufferRef = useRef('');
  const toastTimerRef = useRef<number | null>(null);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  // Expose state attribute cleanly for inspection
  useEffect(() => {
    document.body.setAttribute('data-state', introDone ? 'ready' : 'intro');
  }, [introDone]);

  // Lenis smooth scrolling + GSAP ScrollTrigger reveals
  useEffect(() => {
    const reduced = prefersReducedMotion();
    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!reduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
      });

      lenis.on('scroll', ScrollTrigger.update);

      const onRaf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(onRaf);
      };
      rafId = window.requestAnimationFrame(onRaf);
    }

    const ctx = gsap.context(() => {
      if (reduced) return;

      gsap.utils.toArray<HTMLElement>('.reveal-heading').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, rotateX: 8, opacity: 0.01 },
          {
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    });

    return () => {
      ctx.revert();
      window.cancelAnimationFrame(rafId);
      if (lenis) lenis.destroy();
    };
  }, []);

  // Easter egg keyboard listener: typing "sudo hire ishlok"
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const res = advanceEasterEggBuffer(keyBufferRef.current, e.key, EASTER_EGG_PHRASE);
      keyBufferRef.current = res.buffer;
      if (res.matched) {
        setEasterEggSignal((s) => s + 1);
        setToastVisible(true);
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => {
          setToastVisible(false);
        }, 4200);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#040712] text-slate-100 overflow-x-clip">
      {/* Live 3D Three.js Background World */}
      <SceneCanvas introActive={!introDone} easterEggSignal={easterEggSignal} />

      {/* Subtle film grain & vignette */}
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-[1]" />
      <div aria-hidden="true" className="cinematic-vignette pointer-events-none fixed inset-0 z-[2]" />

      {/* Cinematic Intro Overlay (skip button + ?autostart=1) */}
      {!introDone && <IntroOverlay onComplete={handleIntroComplete} />}

      {/* Desktop glowing custom cursor */}
      <CustomCursor />

      {/* Floating Glass Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10">
        <HeroSection ready={introDone} />
        <BentoShowcase />
        <FullAboutSkills />
        <ProjectsSection />
        <ExperienceEducation />
        <CertificationsCarousel />
        <ObjectiveContactFooter />
      </main>

      {/* Easter egg particle burst & toast */}
      <EasterEggBurst signal={easterEggSignal} visible={toastVisible} />
    </div>
  );
}

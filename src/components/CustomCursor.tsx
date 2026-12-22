import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/isSoftwareGl';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const isFine = window.matchMedia('(pointer: fine)').matches;
    if (!isFine) return;

    const canvas = trailRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let ringScale = 1;
    let targetScale = 1;
    let visible = false;
    let isInteractive = false;
    let rafId = 0;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
    }> = [];

    const checkInteractive = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('a, button, [role="button"], [tabindex="0"]'));
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      visible = true;
      isInteractive = checkInteractive(e.target);
      targetScale = isInteractive ? 1.55 : 1;

      if (particles.length < 34) {
        particles.push({
          x: mx,
          y: my,
          vx: (Math.random() - 0.5) * 0.85,
          vy: (Math.random() - 0.5) * 0.85,
          life: 1,
          color: isInteractive ? '249, 115, 22' : Math.random() > 0.45 ? '56, 189, 248' : '249, 115, 22',
        });
      }
    };

    const onDown = () => {
      targetScale = 0.8;
    };
    const onUp = (e: MouseEvent) => {
      isInteractive = checkInteractive(e.target);
      targetScale = isInteractive ? 1.55 : 1;
    };

    const onLeave = () => {
      visible = false;
    };

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ringScale += (targetScale - ringScale) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${mx - 4}px, ${my - 4}px, 0) scale(${isInteractive ? 0.65 : 1})`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? (isInteractive ? '0.95' : '0.78') : '0';
        ringRef.current.style.transform = `translate3d(${rx - 18}px, ${ry - 18}px, 0) scale(${ringScale})`;
        ringRef.current.style.borderColor = isInteractive
          ? 'rgba(249, 115, 22, 0.72)'
          : 'rgba(56, 189, 248, 0.52)';
        ringRef.current.style.boxShadow = isInteractive
          ? '0 0 24px rgba(249, 115, 22, 0.45)'
          : '0 0 18px rgba(56, 189, 248, 0.35)';
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.048;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.2, 2.2 * p.life), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.life * 0.52})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="custom-cursor-layer pointer-events-none fixed inset-0 z-50 hidden md:block"
    >
      <canvas ref={trailRef} className="absolute inset-0 h-full w-full" />
      <div
        ref={ringRef}
        className="absolute top-0 left-0 h-9 w-9 rounded-full border border-sky-400/50 opacity-0 transition-opacity duration-150"
      />
      <div
        ref={dotRef}
        className="absolute top-0 left-0 h-2 w-2 rounded-full bg-orange-400 opacity-0"
        style={{ boxShadow: '0 0 12px rgba(249, 115, 22, 0.9)' }}
      />
    </div>
  );
}

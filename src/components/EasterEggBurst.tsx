import { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

interface EasterEggBurstProps {
  signal: number;
  visible: boolean;
}

export function EasterEggBurst({ signal, visible }: EasterEggBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (signal === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const palette = ['#38bdf8', '#f97316', '#fbbf24', '#a78bfa', '#f8fafc'];
    const particles = Array.from({ length: 84 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 10;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 2.5 + Math.random() * 4,
        life: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    });

    let rafId = 0;
    const step = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.022;
        if (p.life <= 0) continue;
        alive = true;
        const radius = Math.max(0.1, p.size * p.life);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive) {
        rafId = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    rafId = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(rafId);
  }, [signal]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[80] h-full w-full"
      />
      {visible && (
        <div
          role="status"
          aria-live="polite"
          data-testid="easter-egg-toast"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-3 rounded-2xl border border-sky-400/55 bg-[#081026]/95 px-5 py-3 shadow-[0_0_32px_-6px_rgba(56,189,248,0.65)]"
        >
          <Terminal className="h-4.5 w-4.5 text-orange-400" aria-hidden="true" />
          <span className="font-mono-code text-sm font-medium text-sky-200">
            Access granted
          </span>
        </div>
      )}
    </>
  );
}

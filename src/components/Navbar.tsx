import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { NAV_LINKS, PROFILE } from '../data.js';
import { resolveActiveSection } from '../utils/portfolioLogic';
import { MagneticButton } from './MagneticButton';

export function Navbar() {
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateActive = () => {
      setScrolled(window.scrollY > 36);
      const positions = NAV_LINKS.map((link) => {
        const el = document.getElementById(link.id);
        return {
          id: link.id,
          top: el ? el.getBoundingClientRect().top + window.scrollY : 99999,
        };
      });
      setActiveId(resolveActiveSection(positions, window.scrollY, 240));
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, id: string) => {
    e.preventDefault();
    setActiveId(id);
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto nav-gradient-ring relative mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 sm:px-5 py-2.5 transition-all duration-300 ${
          scrolled ? 'glass-nav-pill' : 'bg-[#080e22]/78 border border-white/10'
        }`}
      >
        {/* Left: IS Logo with small crown */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home', 'home')}
          className="flex items-center gap-1.5 whitespace-nowrap shrink-0 group"
          aria-label="Ishlok Shukla Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 via-slate-900 to-sky-500/25 border border-white/15 transition-colors group-hover:border-orange-400/50 mt-0.5">
            {/* Minimal Crown SVG */}
            <svg
              viewBox="0 0 24 14"
              className="absolute -top-2 left-1/2 h-2.5 w-4 -translate-x-1/2 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M2 12L0.5 3.5L6.5 7.5L12 1L17.5 7.5L23.5 3.5L22 12H2Z" />
            </svg>
            <span className="font-display text-sm font-bold tracking-tight text-white">
              {PROFILE.brandMonogram}
            </span>
          </span>
        </a>

        {/* Center: Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.id)}
                className={`relative px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-3 right-3 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-sky-400 to-orange-400 transition-all duration-300 ${
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Right: Let's Talk orange outline button */}
        <div className="flex items-center gap-2 shrink-0">
          <MagneticButton
            href={PROFILE.emailHref}
            strength={0.2}
            maxOffset={6}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-orange-500/75 bg-orange-500/10 px-4 py-1.5 text-sm font-semibold text-orange-300 whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-orange-500/20 hover:border-orange-400 hover:text-orange-200 hover:shadow-[0_0_24px_-6px_rgba(249,115,22,0.75)]"
          >
            <span>Let&apos;s Talk</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto md:hidden mx-auto mt-2 max-w-md rounded-2xl glass-nav-pill p-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.id)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-500/15 text-white border border-sky-400/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href={PROFILE.emailHref}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-orange-500/70 bg-orange-500/15 px-4 py-2.5 text-sm font-semibold text-orange-200 hover:bg-orange-500/25"
          >
            <span>Let&apos;s Talk</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </nav>
      )}
    </header>
  );
}

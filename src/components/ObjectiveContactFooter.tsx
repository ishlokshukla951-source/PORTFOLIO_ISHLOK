import { useState } from 'react';
import { Check, Copy, Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE } from '../data.js';
import { MagneticButton } from './MagneticButton';

export function ObjectiveContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = PROFILE.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore gracefully
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <>
      {/* Career Objective: full-screen atmospheric quote moment */}
      <section
        id="objective"
        className="relative z-10 min-h-[78vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-28 overflow-x-clip"
      >
        {/* Subtle breathing blue & orange ambient orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 rounded-full animate-aura-breath"
          style={{
            background: 'radial-gradient(circle, rgba(56,189,248,0.16) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1/4 bottom-1/3 h-80 w-80 rounded-full animate-aura-breath"
          style={{
            animationDelay: '2.5s',
            background: 'radial-gradient(circle, rgba(249,115,22,0.15) 0%, transparent 70%)',
          }}
        />

        <div className="reveal-quote relative mx-auto max-w-4xl text-center">
          <p className="font-mono-code text-xs uppercase tracking-[0.28em] text-orange-300/90 mb-3">
            07 &mdash; Vision
          </p>
          <h2 className="font-display text-sm sm:text-base font-semibold tracking-[0.24em] text-slate-300/90 uppercase mb-10">
            Career Objective
          </h2>

          <div className="relative px-5 sm:px-12">
            <span
              aria-hidden="true"
              className="pointer-events-none font-display text-7xl sm:text-8xl leading-none text-sky-400/24 absolute -top-8 left-0 sm:left-1 select-none animate-holo-drift"
            >
              &ldquo;
            </span>
            <blockquote className="relative z-10 font-display text-2xl sm:text-3xl lg:text-[2.45rem] font-semibold leading-[1.42] text-slate-100 text-balance">
              {PROFILE.careerObjective}
            </blockquote>
            <span
              aria-hidden="true"
              className="pointer-events-none font-display text-7xl sm:text-8xl leading-none text-orange-400/24 absolute -bottom-12 right-0 sm:right-1 select-none animate-holo-drift-alt"
            >
              &rdquo;
            </span>
          </div>

          <div
            aria-hidden="true"
            className="mx-auto mt-16 h-[2px] w-36 rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-orange-400"
          />
        </div>
      </section>

      {/* Contact: Magnetic buttons + copy-email interaction, NO contact form, NO backend */}
      <section
        id="contact"
        className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl text-center">
          <div className="reveal-heading mb-12 space-y-2.5">
            <p className="font-mono-code text-xs uppercase tracking-[0.26em] text-sky-300/85">
              08 &mdash; Connect
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              <span className="text-gradient-orange">Contact</span>
            </h2>
          </div>

          <div className="reveal-card flex flex-wrap items-center justify-center gap-4">
            <div className="inline-flex items-stretch rounded-2xl glass-panel glass-panel-hover hover-sheen overflow-hidden">
              <MagneticButton
                href={PROFILE.emailHref}
                strength={0.14}
                maxOffset={4}
                className="inline-flex items-center gap-3 px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
              >
                <Mail className="h-5 w-5 text-orange-400 shrink-0" aria-hidden="true" />
                <span>{PROFILE.email}</span>
              </MagneticButton>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex items-center gap-1.5 border-l border-white/10 px-4 text-xs sm:text-sm font-medium text-sky-300 transition-colors hover:bg-sky-500/15 hover:text-white cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">Copy</span>
                  </>
                )}
              </button>
            </div>

            <MagneticButton
              href={PROFILE.phoneHref}
              className="glass-panel glass-panel-hover hover-sheen inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
            >
              <Phone className="h-5 w-5 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{PROFILE.phone}</span>
            </MagneticButton>

            <div className="glass-panel inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-200">
              <MapPin className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{PROFILE.location}</span>
            </div>

            <MagneticButton
              href={PROFILE.linkedIn}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel glass-panel-hover hover-sheen inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
            >
              <Linkedin className="h-5 w-5 text-sky-400 shrink-0" aria-hidden="true" />
              <span>LinkedIn</span>
            </MagneticButton>

            <MagneticButton
              href={PROFILE.gitHub}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel glass-panel-hover hover-sheen inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
            >
              <Github className="h-5 w-5 text-orange-300 shrink-0" aria-hidden="true" />
              <span>GitHub</span>
            </MagneticButton>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Email address copied to clipboard' : ''}
          </span>
        </div>
      </section>

      {/* Footer: LinkedIn & GitHub only, © 2026 Ishlok Shukla, Declaration */}
      <footer className="relative z-10 border-t border-white/10 bg-[#040712]/90 px-4 sm:px-6 lg:px-8 py-10">
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-3 items-center gap-6">
          {/* Left: LinkedIn & GitHub icons ONLY */}
          <div className="flex items-center justify-center md:justify-start gap-3">
            <a
              href={PROFILE.linkedIn}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-colors hover:border-sky-400/60 hover:text-sky-300"
            >
              <Linkedin className="h-4.5 w-4.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.gitHub}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 transition-colors hover:border-orange-400/60 hover:text-orange-300"
            >
              <Github className="h-4.5 w-4.5" aria-hidden="true" />
            </a>
          </div>

          {/* Center: Copyright */}
          <div className="text-center text-sm text-slate-300">
            &copy; {PROFILE.copyrightYear} {PROFILE.name}
          </div>

          {/* Right: Declaration */}
          <p className="text-center md:text-right text-xs text-slate-400 leading-relaxed max-w-sm md:ml-auto">
            {PROFILE.declaration}
          </p>
        </div>
      </footer>
    </>
  );
}

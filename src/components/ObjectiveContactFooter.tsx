import { Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE } from '../data.js';
import { MagneticButton } from './MagneticButton';

export function ObjectiveContactFooter() {
  return (
    <>
      {/* Career Objective: full-screen quote moment */}
      <section
        id="objective"
        className="relative z-10 min-h-[75vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-24"
      >
        <div className="reveal-card mx-auto max-w-4xl text-center">
          <h2 className="font-display text-sm sm:text-base font-semibold tracking-[0.22em] text-orange-300/90 uppercase mb-8">
            Career Objective
          </h2>
          <blockquote className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-semibold leading-[1.42] text-slate-100 text-balance">
            &ldquo;{PROFILE.careerObjective}&rdquo;
          </blockquote>
          <div
            aria-hidden="true"
            className="mx-auto mt-10 h-[2px] w-28 rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-orange-400"
          />
        </div>
      </section>

      {/* Contact: Magnetic buttons only, NO contact form, NO backend */}
      <section
        id="contact"
        className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mx-auto max-w-5xl text-center">
          <div className="reveal-heading mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              <span className="text-gradient-orange">Contact</span>
            </h2>
          </div>

          <div className="reveal-card flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              href={PROFILE.emailHref}
              className="glass-panel glass-panel-hover inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
            >
              <Mail className="h-5 w-5 text-orange-400 shrink-0" aria-hidden="true" />
              <span>{PROFILE.email}</span>
            </MagneticButton>

            <MagneticButton
              href={PROFILE.phoneHref}
              className="glass-panel glass-panel-hover inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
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
              className="glass-panel glass-panel-hover inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
            >
              <Linkedin className="h-5 w-5 text-sky-400 shrink-0" aria-hidden="true" />
              <span>LinkedIn</span>
            </MagneticButton>

            <MagneticButton
              href={PROFILE.gitHub}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel glass-panel-hover inline-flex items-center gap-3 rounded-2xl px-6 py-4 text-sm sm:text-base font-medium text-slate-100"
            >
              <Github className="h-5 w-5 text-orange-300 shrink-0" aria-hidden="true" />
              <span>GitHub</span>
            </MagneticButton>
          </div>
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

interface SkillIconProps {
  skillId: string;
  className?: string;
}

export function SkillIcon({ skillId, className = 'h-6 w-6' }: SkillIconProps) {
  switch (skillId) {
    case 'java':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 21c2.5 1.1 7.2 1.1 9.8-.2M11 24.2c3.2 1.4 8.4 1.4 11.4-.2M18.2 17c1.6 0 2.8-.6 2.8-1.8 0-1-.9-1.6-2-1.8M11 13.5h7.2v3.2a3.6 3.6 0 0 1-7.2 0v-3.2Z"
            stroke="#fb923c"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 6.5c1.5 1.4-.8 2.6.6 4.2M17 5.5c1.5 1.4-.8 2.6.6 4.2"
            stroke="#38bdf8"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M15.8 5c-4.2 0-4.2 1.8-4.2 3.8v2.7h4.5v1.1H9.2C6.8 12.6 5 14.4 5 17.5s1.6 4.6 4 4.6h2.1v-2.7c0-2.4 1.9-4.1 4.4-4.1h4.6c1.9 0 3.3-1.4 3.3-3.3V8.8C23.4 6.4 20.5 5 15.8 5Z"
            stroke="#38bdf8"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M16.2 27c4.2 0 4.2-1.8 4.2-3.8v-2.7h-4.5v-1.1h6.9c2.4 0 4.2-1.8 4.2-4.9s-1.6-4.6-4-4.6h-2.1v2.7c0 2.4-1.9 4.1-4.4 4.1h-4.6c-1.9 0-3.3 1.4-3.3 3.3v3.2C8.6 25.6 11.5 27 16.2 27Z"
            stroke="#fbbf24"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="8.5" r="1" fill="#38bdf8" />
          <circle cx="18" cy="23.5" r="1" fill="#fbbf24" />
        </svg>
      );
    case 'html':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M7 5h18l-1.8 19.2L16 27l-7.2-2.8L7 5Z"
            stroke="#f97316"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 10.5h-9l.4 4.5h8.1l-.6 6-3.4 1.1-3.4-1.1-.2-2.4"
            stroke="#fdba74"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'css':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M7 5h18l-1.8 19.2L16 27l-7.2-2.8L7 5Z"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M11 10.5h10l-.8 9.2L16 21.8l-4.2-2.1-.2-2.2M12.2 15h8"
            stroke="#bae6fd"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect
            x="5"
            y="5"
            width="22"
            height="22"
            rx="4"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <path
            d="M14.5 14v6.5a2 2 0 0 1-3.6 1.2M21.8 15.2c-.5-.7-1.4-1-2.2-.8-1 .2-1.6 1-1.3 1.9.3.8 1.3 1.1 2.2 1.4 1 .3 1.9.9 1.7 2.2-.2 1.2-1.4 2-2.7 1.9-1-.1-1.9-.6-2.3-1.4"
            stroke="#fde68a"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'dsa-java':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="7.5" r="3" stroke="#a78bfa" strokeWidth="2" />
          <circle cx="8.5" cy="22.5" r="3" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="23.5" cy="22.5" r="3" stroke="#fb923c" strokeWidth="2" />
          <circle cx="16" cy="17" r="2.2" stroke="#c4b5fd" strokeWidth="1.8" />
          <path
            d="M16 10.5v4.3M14.2 18.6l-3.7 2.3M17.8 18.6l3.7 2.3"
            stroke="#94a3b8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect
            x="16"
            y="4"
            width="17"
            height="17"
            rx="3"
            transform="rotate(45 16 4)"
            stroke="#f97316"
            strokeWidth="2"
          />
          <circle cx="16" cy="12" r="2" fill="#fdba74" />
          <circle cx="16" cy="20" r="2" fill="#fdba74" />
          <circle cx="21" cy="16" r="2" fill="#38bdf8" />
          <path d="M16 14v4M17.5 13.5l2.2 1.3" stroke="#fdba74" strokeWidth="1.8" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 5a11 11 0 0 0-3.5 21.4c.55.1.75-.24.75-.53v-2c-3.05.66-3.7-1.3-3.7-1.3-.5-1.26-1.22-1.6-1.22-1.6-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.2.7-1.48-2.43-.28-5-1.22-5-5.4 0-1.2.43-2.18 1.13-2.95-.12-.28-.49-1.4.1-2.9 0 0 .92-.3 3.02 1.12a10.4 10.4 0 0 1 5.5 0c2.1-1.42 3.02-1.12 3.02-1.12.59 1.5.22 2.62.1 2.9.7.77 1.13 1.75 1.13 2.95 0 4.2-2.57 5.12-5.02 5.39.4.34.75 1.01.75 2.04v3.03c0 .3.2.64.76.53A11 11 0 0 0 16 5Z"
            stroke="#e2e8f0"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ai-fundamentals':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 5l2.6 7.4L26 15l-7.4 2.6L16 25l-2.6-7.4L6 15l7.4-2.6L16 5Z"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="15" r="2.2" fill="#fbbf24" />
        </svg>
      );
    case 'prompt-engineering':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect
            x="4.5"
            y="6.5"
            width="23"
            height="19"
            rx="4"
            stroke="#a78bfa"
            strokeWidth="2"
          />
          <path
            d="M10 13l4 3-4 3M16.5 19H22"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      );
  }
}

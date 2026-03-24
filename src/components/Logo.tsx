'use client';

export function LogoIcon({ size = 36, className = '' }: { size?: number; className?: string }) {
  const id = `logo-grad-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Background rounded square */}
      <rect width="48" height="48" rx="12" fill={`url(#${id})`} />

      {/* Globe — representing international trade */}
      <circle cx="24" cy="24" r="11" stroke="white" strokeWidth="1.6" opacity="0.35" />
      <ellipse cx="24" cy="24" rx="5.5" ry="11" stroke="white" strokeWidth="1.2" opacity="0.25" />
      <line x1="13" y1="24" x2="35" y2="24" stroke="white" strokeWidth="1.2" opacity="0.25" />
      <line x1="24" y1="13" x2="24" y2="35" stroke="white" strokeWidth="1.2" opacity="0.15" />

      {/* Export arrow — going out (top-right) */}
      <path
        d="M22 26L32 16"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M27 16H32V21"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Import arrow — coming in (bottom-left) */}
      <path
        d="M26 22L16 32"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16 27V32H21"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Accent dots — saffron for export, green for import */}
      <circle cx="32" cy="16" r="2.2" fill="#FF6F00" />
      <circle cx="16" cy="32" r="2.2" fill="#4ade80" />

      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1a4fd4" />
          <stop offset="1" stopColor="#0f2d6e" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function LogoFull({ size = 'default', className = '', dark = false }: { size?: 'small' | 'default' | 'large'; className?: string; dark?: boolean }) {
  const sizeMap = {
    small: { icon: 28, text: 'text-base' },
    default: { icon: 36, text: 'text-xl' },
    large: { icon: 44, text: 'text-2xl' },
  };

  const { icon, text } = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoIcon size={icon} />
      <span className={`font-heading font-extrabold ${text} ${dark ? 'text-white-off' : 'text-text-primary'} tracking-tight`}>
        Trade<span className="text-gradient-saffron">AI</span>
        <span className={`${dark ? 'text-gray-text' : 'text-text-secondary'} font-medium ml-1 text-[0.65em]`}>India</span>
      </span>
    </div>
  );
}

export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <LogoIcon size={32} />
      <span className="font-heading font-extrabold text-lg text-white-off tracking-tight">
        Trade<span className="text-gradient-saffron">AI</span>
      </span>
    </div>
  );
}

  export function PolitexLogo({
  className = 'h-10 w-10',
  showText = false,
  subtitle = 'Unified Education Hub',
}: {
  className?: string;
  showText?: boolean;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${className} shrink-0 drop-shadow-sm`}
      >
        <defs>
          <linearGradient id="politexGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#politexGrad)" />
        <path
          d="M16 23L32 15L48 23L32 31L16 23Z"
          fill="white"
          fillOpacity="0.96"
        />
        <path
          d="M21 28.5V38.5C21 42.2 26 45.5 32 45.5C38 45.5 43 42.2 43 38.5V28.5L32 34L21 28.5Z"
          fill="white"
          fillOpacity="0.82"
        />
        <path
          d="M48 24V36"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="48" cy="38" r="3.2" fill="#FDE047" />
      </svg>
      {showText && (
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
            3-Politexnikum
          </p>
          <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>
      )}
    </div>
  );
}

export function CampusHeroIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 340"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="heroCard1" x1="0" y1="0" x2="480" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect x="20" y="20" width="440" height="300" rx="28" fill="url(#heroCard1)" stroke="white" strokeOpacity="0.2" />
      <rect x="46" y="48" width="220" height="14" rx="7" fill="white" fillOpacity="0.8" />
      <rect x="46" y="72" width="140" height="9" rx="4.5" fill="white" fillOpacity="0.45" />
      {/* 3 role cards */}
      <rect x="46" y="106" width="122" height="96" rx="16" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.25" />
      <circle cx="72" cy="134" r="14" fill="#818CF8" />
      <rect x="58" y="160" width="76" height="8" rx="4" fill="white" fillOpacity="0.85" />
      <rect x="58" y="176" width="52" height="6" rx="3" fill="white" fillOpacity="0.5" />

      <rect x="180" y="106" width="122" height="96" rx="16" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.25" />
      <circle cx="206" cy="134" r="14" fill="#34D399" />
      <rect x="192" y="160" width="76" height="8" rx="4" fill="white" fillOpacity="0.85" />
      <rect x="192" y="176" width="58" height="6" rx="3" fill="white" fillOpacity="0.5" />

      <rect x="314" y="106" width="122" height="96" rx="16" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.25" />
      <circle cx="340" cy="134" r="14" fill="#FBBF24" />
      <rect x="326" y="160" width="76" height="8" rx="4" fill="white" fillOpacity="0.85" />
      <rect x="326" y="176" width="64" height="6" rx="3" fill="white" fillOpacity="0.5" />

      {/* Bottom analytics bar */}
      <rect x="46" y="220" width="390" height="76" rx="18" fill="white" fillOpacity="0.12" stroke="white" strokeOpacity="0.2" />
      <rect x="66" y="266" width="28" height="18" rx="6" fill="#38BDF8" fillOpacity="0.85" />
      <rect x="104" y="250" width="28" height="34" rx="6" fill="#34D399" fillOpacity="0.9" />
      <rect x="142" y="240" width="28" height="44" rx="6" fill="#818CF8" fillOpacity="0.9" />
      <rect x="180" y="254" width="28" height="30" rx="6" fill="#F472B6" fillOpacity="0.85" />
      <rect x="218" y="234" width="28" height="50" rx="6" fill="url(#accentBar)" />
      <rect x="274" y="244" width="136" height="10" rx="5" fill="white" fillOpacity="0.8" />
      <rect x="274" y="264" width="96" height="8" rx="4" fill="white" fillOpacity="0.45" />
    </svg>
  );
}

export function EmptyMediaIllustration({ className = 'h-28 w-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className}>
      <circle cx="60" cy="60" r="52" className="fill-slate-100 dark:fill-slate-800/70" />
      <rect x="34" y="34" width="52" height="60" rx="10" className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700" strokeWidth="2.5" />
      <rect x="44" y="48" width="32" height="6" rx="3" className="fill-indigo-500/30" />
      <rect x="44" y="60" width="24" height="6" rx="3" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="44" y="72" width="28" height="6" rx="3" className="fill-slate-200 dark:fill-slate-700" />
      <circle cx="82" cy="82" r="14" className="fill-indigo-600" />
      <path d="M77 82H87M82 77V87" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

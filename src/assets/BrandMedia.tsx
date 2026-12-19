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
        className={`${className} shrink-0 drop-shadow-md`}
      >
        <defs>
          <linearGradient id="politexGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#politexGrad)" />
        <rect x="2" y="2" width="60" height="60" rx="16" stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />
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
        <circle cx="48" cy="38" r="3.2" fill="#BAE6FD" />
      </svg>
      {showText && (
        <div className="min-w-0">
          <p className="truncate font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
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
      viewBox="0 0 480 320"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="heroGlass" x1="20" y1="16" x2="460" y2="304" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="indigoPill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      {/* Main Window Shell */}
      <rect x="18" y="16" width="444" height="288" rx="28" fill="url(#heroGlass)" stroke="white" strokeOpacity="0.24" strokeWidth="1.5" />

      {/* Window dots + header */}
      <circle cx="48" cy="44" r="5" fill="#93C5FD" fillOpacity="0.95" />
      <circle cx="66" cy="44" r="5" fill="#60A5FA" fillOpacity="0.95" />
      <circle cx="84" cy="44" r="5" fill="#38BDF8" fillOpacity="0.95" />
      <rect x="116" y="38" width="160" height="12" rx="6" fill="white" fillOpacity="0.72" />
      <rect x="358" y="35" width="76" height="18" rx="9" fill="url(#indigoPill)" fillOpacity="0.9" />

      {/* Left Mini Sidebar */}
      <rect x="38" y="72" width="72" height="210" rx="18" fill="white" fillOpacity="0.11" stroke="white" strokeOpacity="0.18" />
      <rect x="50" y="88" width="48" height="12" rx="6" fill="white" fillOpacity="0.85" />
      <rect x="50" y="114" width="48" height="8" rx="4" fill="white" fillOpacity="0.4" />
      <rect x="50" y="132" width="42" height="8" rx="4" fill="white" fillOpacity="0.4" />
      <rect x="50" y="150" width="46" height="8" rx="4" fill="white" fillOpacity="0.4" />
      <rect x="50" y="168" width="38" height="8" rx="4" fill="white" fillOpacity="0.4" />
      <rect x="50" y="248" width="48" height="18" rx="9" fill="#60A5FA" fillOpacity="0.55" />

      {/* 3 Role KPI Cards */}
      <rect x="126" y="72" width="98" height="90" rx="18" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.24" />
      <rect x="140" y="86" width="26" height="26" rx="9" fill="#818CF8" />
      <path d="M147 99L153 95L159 99L153 103L147 99Z" fill="white" />
      <rect x="140" y="124" width="66" height="9" rx="4.5" fill="white" fillOpacity="0.88" />
      <rect x="140" y="140" width="46" height="6" rx="3" fill="white" fillOpacity="0.5" />

      <rect x="236" y="72" width="98" height="90" rx="18" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.24" />
      <rect x="250" y="86" width="26" height="26" rx="9" fill="#38BDF8" />
      <path d="M258 99L262 103L269 95" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="250" y="124" width="66" height="9" rx="4.5" fill="white" fillOpacity="0.88" />
      <rect x="250" y="140" width="52" height="6" rx="3" fill="white" fillOpacity="0.5" />

      <rect x="346" y="72" width="98" height="90" rx="18" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.24" />
      <rect x="360" y="86" width="26" height="26" rx="9" fill="#60A5FA" />
      <circle cx="373" cy="99" r="5" fill="white" />
      <rect x="360" y="124" width="66" height="9" rx="4.5" fill="white" fillOpacity="0.88" />
      <rect x="360" y="140" width="48" height="6" rx="3" fill="white" fillOpacity="0.5" />

      {/* Bottom Analytics Chart Card */}
      <rect x="126" y="176" width="318" height="106" rx="20" fill="white" fillOpacity="0.12" stroke="white" strokeOpacity="0.22" />
      <rect x="146" y="236" width="22" height="28" rx="7" fill="#93C5FD" fillOpacity="0.9" />
      <rect x="178" y="218" width="22" height="46" rx="7" fill="#38BDF8" fillOpacity="0.9" />
      <rect x="210" y="206" width="22" height="58" rx="7" fill="#818CF8" fillOpacity="0.95" />
      <rect x="242" y="224" width="22" height="40" rx="7" fill="#60A5FA" fillOpacity="0.9" />
      <rect x="274" y="196" width="22" height="68" rx="7" fill="url(#accentBar)" />

      <rect x="316" y="206" width="108" height="11" rx="5.5" fill="white" fillOpacity="0.85" />
      <rect x="316" y="226" width="84" height="8" rx="4" fill="white" fillOpacity="0.5" />
      <rect x="316" y="246" width="96" height="16" rx="8" fill="white" fillOpacity="0.22" />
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

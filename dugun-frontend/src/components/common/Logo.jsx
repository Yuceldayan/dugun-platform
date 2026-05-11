export default function Logo({ variant = 'dark', showText = true, showSubtitle = true, className = '' }) {
  const isLight = variant === 'light';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* SVG mark — rose-500 zemin, diamond outline, gold center */}
      <svg viewBox="0 0 32 32" className="h-9 w-9 flex-shrink-0" aria-hidden="true">
        {/* Background tile */}
        <rect
          width="32"
          height="32"
          rx="9"
          fill={isLight ? '#FDFBF6' : '#C8425F'}
        />
        {/* Diamond / gem facet */}
        <path
          d="M16 7 L24 16 L16 25 L8 16 Z"
          fill="none"
          stroke={isLight ? '#C8425F' : '#FDFBF6'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Gold stone */}
        <circle cx="16" cy="16" r="2.6" fill="#D4A017" />
      </svg>

      {/* Text */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-display text-lg tracking-tight ${isLight ? 'text-cream-50' : 'text-ink'}`}>
            <span className="font-medium">Düğün</span>
            <span className="text-rose-500 font-semibold">.</span>
          </span>
          {showSubtitle && (
            <span className={`text-[10px] font-semibold tracking-widest-2 uppercase mt-1 ${isLight ? 'text-stone-300' : 'text-stone-500'}`}>
              Düğün Rehberi
            </span>
          )}
        </div>
      )}
    </div>
  );
}
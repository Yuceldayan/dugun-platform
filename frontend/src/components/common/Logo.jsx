export default function Logo({ variant = 'dark', showText = true, className = '' }) {
  const isLight = variant === 'light';
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-9 w-9 flex-shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={isLight ? '#FAF3E7' : '#B6451F'} />
        <path d="M16 7 L24 16 L16 25 L8 16 Z"
              fill="none"
              stroke={isLight ? '#B6451F' : '#FAF3E7'}
              strokeWidth="1.6"
              strokeLinejoin="round" />
        <circle cx="16" cy="16" r="3" fill="#D4A017" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-display text-lg ${isLight ? 'text-cream-50' : 'text-maroon-900'}`}>
            <span className="font-medium">Düğün</span>
            <span className="text-terra-500 font-semibold">.</span>
          </span>
          <span className={`text-[10px] tracking-[0.2em] uppercase ${isLight ? 'text-cream-200' : 'text-maroon-700/60'} mt-0.5`}>
            Doğu&apos;nun Hizmetinde
          </span>
        </div>
      )}
    </div>
  );
}

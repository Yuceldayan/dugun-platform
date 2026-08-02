import SearchBar from '../common/SearchBar';

export default function HeroSection() {
  return (
    <section className="relative min-h-[78vh] sm:min-h-[82vh] md:min-h-[88vh] lg:min-h-screen flex items-center overflow-hidden">
      {/* Background — layered depth */}
      <div className="absolute inset-0">
        {/* Base — derin ink-maroon */}
        <div className="absolute inset-0 bg-maroon-950" />

        {/* Warm gradient — top-right glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_70%_30%,rgba(182,69,31,0.55),transparent_60%)]" />

        {/* Cool gradient — bottom-left depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_80%,rgba(127,42,18,0.50),transparent_60%)]" />

        {/* Kilim pattern overlay */}
        <div className="absolute inset-0 opacity-[0.04] bg-kilim-warm" />

        {/* Atmospheric blurs — yumuşak nefes */}
        <div className="absolute top-1/3 -right-40 w-[28rem] h-[28rem] bg-saffron-500/15 rounded-full blur-3xl animate-pulse-soft" />
        <div
          className="absolute bottom-1/4 -left-40 w-[28rem] h-[28rem] bg-terra-400/12 rounded-full blur-3xl animate-pulse-soft"
          style={{ animationDelay: '1.5s' }}
        />

        {/* Top vignette */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-maroon-950/70 to-transparent" />
        {/* Bottom vignette — yumuşak section geçişi */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-maroon-950/70 to-transparent" />
      </div>

      {/* Decorative kilim — large, top-right */}
      <svg
        className="absolute top-12 right-2 sm:top-16 sm:right-6 lg:top-20 lg:right-16 w-32 h-32 sm:w-40 sm:h-40 md:w-56 md:h-56 lg:w-64 lg:h-64 opacity-[0.13] pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
        stroke="#FEFAF3"
        strokeWidth="0.6"
        aria-hidden
      >
        <path d="M100 10 L190 100 L100 190 L10 100 Z" />
        <path d="M100 30 L170 100 L100 170 L30 100 Z" />
        <path d="M100 50 L150 100 L100 150 L50 100 Z" />
        <path d="M100 70 L130 100 L100 130 L70 100 Z" />
        <circle cx="100" cy="100" r="4" fill="#D4A017" />
        <circle cx="100" cy="10" r="2.5" fill="#D4A017" opacity="0.6" />
        <circle cx="190" cy="100" r="2.5" fill="#D4A017" opacity="0.6" />
        <circle cx="100" cy="190" r="2.5" fill="#D4A017" opacity="0.6" />
        <circle cx="10" cy="100" r="2.5" fill="#D4A017" opacity="0.6" />
      </svg>

      {/* Decorative kilim — small, bottom-left (mobilde gizli) */}
      <svg
        className="absolute bottom-12 left-4 lg:bottom-20 lg:left-16 w-20 h-20 md:w-28 md:h-28 opacity-[0.10] hidden sm:block pointer-events-none"
        viewBox="0 0 100 100"
        fill="none"
        stroke="#FEFAF3"
        strokeWidth="0.6"
        aria-hidden
      >
        <path d="M50 5 L95 50 L50 95 L5 50 Z" />
        <path d="M50 25 L75 50 L50 75 L25 50 Z" />
        <circle cx="50" cy="50" r="2" fill="#D4A017" />
      </svg>

      {/* Content */}
      <div className="relative container-x px-4 sm:px-6 lg:px-12 py-20 md:py-28 lg:py-32 w-full">
        <div className="max-w-4xl mx-auto text-center">
          {/* Eyebrow — lozenge diamond separators */}
          <div className="inline-flex items-center gap-3 mb-6 md:mb-8 animate-fade-up">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-saffron-400 rotate-45" aria-hidden />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-widest-2 text-cream-100/85 font-semibold">
              Van · Hakkari · Şırnak
            </span>
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-saffron-400 rotate-45" aria-hidden />
          </div>

          {/* Headline — fluid display, italic gold accent */}
          <h1
            className="font-display text-display-lg text-cream-50 leading-[1.02] tracking-tightest mb-6 md:mb-8 animate-fade-up text-balance"
            style={{ animationDelay: '100ms' }}
          >
            Düğününün her detayı,{' '}
            <span className="display-italic font-light bg-gradient-to-r from-saffron-300 via-saffron-400 to-saffron-500 bg-clip-text text-transparent">
              tek bir tıkta
            </span>
          </h1>

          {/* Subhead */}
          <p
            className="text-base sm:text-lg md:text-xl text-cream-100/80 max-w-2xl mx-auto mb-10 md:mb-12 animate-fade-up text-balance leading-relaxed"
            style={{ animationDelay: '200ms' }}
          >
            Sanatçı, salon, kuaför, fotoğrafçı, aşçı ve organizasyon —
            doğunun en güvenilir hizmet verenleri burada buluşuyor.
          </p>

          {/* Search bar */}
          <div
            className="max-w-3xl mx-auto animate-fade-up"
            style={{ animationDelay: '300ms' }}
          >
            <SearchBar variant="hero" />
          </div>

          {/* Bottom note — 3 glassmorphic pill */}
          <div
            className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-2 animate-fade-up"
            style={{ animationDelay: '400ms' }}
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream-50/[0.06] backdrop-blur-sm border border-cream-50/15 rounded-full text-[11px] sm:text-xs text-cream-100/85 font-medium tracking-tight">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse-soft" />
              Rezervasyon yok
            </span>
            <span className="inline-flex items-center px-3 py-1.5 bg-cream-50/[0.06] backdrop-blur-sm border border-cream-50/15 rounded-full text-[11px] sm:text-xs text-cream-100/85 font-medium tracking-tight">
              WhatsApp&apos;tan iletişim
            </span>
            <span className="inline-flex items-center px-3 py-1.5 bg-cream-50/[0.06] backdrop-blur-sm border border-cream-50/15 rounded-full text-[11px] sm:text-xs text-cream-100/85 font-medium tracking-tight">
              %100 ücretsiz
            </span>
          </div>
        </div>
      </div>

      {/* Scroll indicator — animated saffron line */}
      <div
        className="absolute bottom-6 lg:bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-3 animate-fade-in"
        style={{ animationDelay: '700ms' }}
      >
        <span className="text-[10px] uppercase tracking-widest-2 text-cream-100/45 font-semibold">
          Keşfet
        </span>
        <div className="relative w-px h-10 bg-gradient-to-b from-cream-100/45 to-transparent overflow-hidden">
          <div className="absolute top-0 left-0 w-px h-3 bg-saffron-400 animate-pulse-soft" />
        </div>
      </div>
    </section>
  );
}
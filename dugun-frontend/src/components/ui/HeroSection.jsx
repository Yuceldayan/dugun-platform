import SearchBar from '../common/SearchBar';

export default function HeroSection() {
  return (
    <section className="relative min-h-[85vh] md:min-h-[88vh] flex items-center overflow-hidden bg-cream-50">

      {/* ─── Atmospheric background ─── */}
      <div className="absolute inset-0 bg-mesh-soft pointer-events-none" />
      <div className="absolute inset-0 bg-grain opacity-[0.4] pointer-events-none mix-blend-multiply" />

      {/* Subtle radial accents */}
      <div className="absolute -top-40 -right-32 w-[34rem] h-[34rem] bg-rose-300/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-32 w-[34rem] h-[34rem] bg-gold-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Decorative giant italic ampersand — wedding hint */}
      <span aria-hidden
            className="absolute right-[-2rem] sm:right-[-1rem] top-1/2 -translate-y-1/2
                       font-display italic font-light leading-none select-none pointer-events-none
                       text-[18rem] md:text-[26rem] lg:text-[32rem]
                       text-rose-500/[0.06]">
        &amp;
      </span>

      {/* ─── Content ─── */}
      <div className="relative container-x px-4 sm:px-6 lg:px-12 py-20 md:py-28 lg:py-32 w-full">
        <div className="max-w-4xl mx-auto text-center">

          {/* Eyebrow */}
          <p className="eyebrow eyebrow-center justify-center mb-6 md:mb-8 animate-fade-up">
            Türkiye&apos;nin Düğün Rehberi
          </p>

          {/* Headline */}
          <h1
            className="font-display text-display-lg lg:text-display-xl text-ink leading-[1.02] tracking-tightest mb-6 md:mb-8 animate-fade-up text-balance"
            style={{ animationDelay: '100ms' }}
          >
            Düğününün her detayı,{' '}
            <span className="display-italic font-light text-rose-600">tek bir tıkta</span>
          </h1>

          {/* Subhead */}
          <p
            className="text-base sm:text-lg md:text-xl text-stone-600 max-w-2xl mx-auto mb-10 md:mb-12 animate-fade-up text-pretty leading-relaxed"
            style={{ animationDelay: '200ms' }}
          >
            Sanatçı, salon, kuaför, fotoğrafçı, aşçı, organizasyon —
            şehrindeki en güvenilir hizmet verenler bir tıkta.
          </p>

          {/* Search bar */}
          <div
            className="max-w-3xl mx-auto animate-fade-up"
            style={{ animationDelay: '300ms' }}
          >
            <SearchBar variant="hero" />
          </div>

          {/* Trust pills */}
          <div
            className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-2 animate-fade-up"
            style={{ animationDelay: '400ms' }}
          >
            <TrustPill dot>Rezervasyon yok</TrustPill>
            <TrustPill>WhatsApp&apos;tan iletişim</TrustPill>
            <TrustPill>%100 ücretsiz</TrustPill>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 lg:bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2.5 animate-fade-in"
        style={{ animationDelay: '700ms' }}
      >
        <span className="text-[10px] uppercase tracking-widest-2 text-stone-500 font-semibold">
          Keşfet
        </span>
        <div className="relative w-px h-10 bg-gradient-to-b from-stone-400 to-transparent overflow-hidden">
          <div className="absolute top-0 left-0 w-px h-3 bg-rose-500 animate-pulse-soft" />
        </div>
      </div>
    </section>
  );
}

function TrustPill({ dot, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5
                     bg-white/70 backdrop-blur-sm border border-stone-200
                     rounded-full text-[11px] sm:text-xs text-stone-700 font-medium tracking-tight
                     shadow-soft">
      {dot && <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse-soft" />}
      {children}
    </span>
  );
}
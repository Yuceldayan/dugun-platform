import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

const BENEFITS = [
  'Ücretsiz profil ve sınırsız fotoğraf',
  'WhatsApp üzerinden direkt müşteri talebi',
  'Video ve foto galerisiyle vitrin',
  'Müsaitlik takvimini kendin yönet',
];

export default function AddBusinessCTA() {
  return (
    <section className="section-pad">
      <div className="container-x">
        <div className="relative bg-ink rounded-3xl overflow-hidden shadow-card-hover border border-stone-800/50">

          {/* Atmospheric accents */}
          <div className="absolute -top-32 -right-32 w-[28rem] h-[28rem] bg-rose-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-[26rem] h-[26rem] bg-gold-500/10 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-grain opacity-[0.35] pointer-events-none mix-blend-overlay" />

          {/* Decorative italic & — wedding */}
          <span aria-hidden
                className="absolute right-4 sm:right-12 top-1/2 -translate-y-1/2
                           font-display italic font-light leading-none select-none pointer-events-none
                           text-[16rem] md:text-[20rem] lg:text-[24rem]
                           text-cream-50/[0.04]">
            &amp;
          </span>

          {/* Content */}
          <div className="relative p-7 sm:p-10 md:p-14 lg:p-16 grid md:grid-cols-2 gap-8 lg:gap-14 items-center">

            {/* Left — copy + CTAs */}
            <div className="text-cream-50">
              <p className="text-[11px] font-semibold uppercase tracking-widest-2 text-gold-400 mb-4
                            inline-flex items-center gap-2.5">
                <span className="block w-4 h-px bg-gold-400/60" />
                Hizmet Verenler İçin
              </p>
              <h2 className="h-display text-display-sm lg:text-display-md text-cream-50 leading-[1.05] mb-4 text-balance">
                Türkiye&apos;nin düğün rehberine{' '}
                <span className="display-italic text-gold-300">sen de katıl</span>
              </h2>
              <p className="text-base md:text-lg text-stone-300 mb-7 md:mb-8 max-w-md text-pretty leading-relaxed">
                Sanatçı, salon, kuaför veya organizasyoncu — profilini oluştur,
                doğrudan müşterilerle buluş. Komisyon yok, gizli ücret yok.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/isletme-ekle"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5
                             bg-cream-50 hover:bg-white active:scale-[0.98]
                             text-ink font-semibold rounded-xl
                             transition-all shadow-soft hover:shadow-card group"
                >
                  Ücretsiz Kayıt Ol
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/giris"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5
                             bg-transparent border border-cream-50/25 hover:border-cream-50/60 hover:bg-white/5
                             text-cream-50 font-semibold rounded-xl transition-colors"
                >
                  Vendor Girişi
                </Link>
              </div>
            </div>

            {/* Right — benefits list */}
            <div>
              <ul className="space-y-3.5 md:space-y-4">
                {BENEFITS.map((benefit, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-cream-50"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <span className="flex-shrink-0 w-6 h-6 mt-0.5 bg-gold-400 text-ink rounded-full flex items-center justify-center shadow-soft">
                      <Check size={13} strokeWidth={3} />
                    </span>
                    <span className="text-base md:text-lg text-stone-200 text-pretty">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Trust line — gerçek değer önerileri (fake stat yok) */}
              <div className="mt-7 md:mt-8 pt-6 border-t border-cream-50/15 flex flex-wrap items-center gap-x-6 gap-y-2">
                <ValuePoint label="Komisyon" value="0%" />
                <ValuePoint label="Kayıt süresi" value="~2 dk" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ValuePoint({ label, value }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-display text-2xl md:text-3xl text-gold-300 font-medium tabular-nums">
        {value}
      </span>
      <span className="text-[11px] uppercase tracking-widest-2 font-semibold text-stone-400">
        {label}
      </span>
    </div>
  );
}
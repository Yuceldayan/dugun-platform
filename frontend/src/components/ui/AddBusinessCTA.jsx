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
        <div className="relative bg-gradient-to-br from-terra-500 via-terra-600 to-maroon-800 rounded-3xl overflow-hidden shadow-card-hover">
          {/* Decorative elements */}
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-saffron-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-cream-50/10 rounded-full blur-3xl" />

          {/* Kilim pattern */}
          <svg className="absolute top-8 right-8 md:top-12 md:right-12 w-32 h-32 md:w-48 md:h-48 opacity-10" viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="0.5" aria-hidden="true">
            <path d="M50 5 L95 50 L50 95 L5 50 Z" />
            <path d="M50 20 L80 50 L50 80 L20 50 Z" />
            <path d="M50 35 L65 50 L50 65 L35 50 Z" />
            <circle cx="50" cy="50" r="3" fill="#D4A017" />
          </svg>

          <div className="relative p-8 md:p-16 lg:p-20 grid md:grid-cols-2 gap-8 lg:gap-16">
            {/* Left */}
            <div>
              <p className="text-xs uppercase tracking-[0.25em] font-semibold text-saffron-300 mb-4">
                — Hizmet Verenler İçin —
              </p>
              <h2 className="h-display text-3xl md:text-5xl text-cream-50 leading-tight mb-4 text-balance">
                Doğu&apos;nun en büyük düğün ağına sen de katıl
              </h2>
              <p className="text-base md:text-lg text-cream-100/80 mb-8 max-w-md">
                Sanatçı, salon, kuaför veya organizasyoncu —
                profilini oluştur, doğrudan müşterilerle buluş.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/isletme-ekle"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-cream-50 hover:bg-cream-100 active:scale-[0.98] text-maroon-900 font-semibold rounded-xl transition-all shadow-soft hover:shadow-card group"
                >
                  Ücretsiz Kayıt Ol
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/giris"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-transparent border-2 border-cream-50/30 hover:border-cream-50/60 text-cream-50 font-semibold rounded-xl transition-colors"
                >
                  Vendor Girişi
                </Link>
              </div>
            </div>

            {/* Right - benefits */}
            <div className="flex flex-col justify-center">
              <ul className="space-y-3.5">
                {BENEFITS.map((benefit, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-cream-50"
                  >
                    <span className="flex-shrink-0 w-6 h-6 mt-0.5 bg-saffron-400 text-maroon-900 rounded-full flex items-center justify-center">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span className="text-base md:text-lg">{benefit}</span>
                  </li>
                ))}
              </ul>

              {/* Mini stats */}
              <div className="mt-8 pt-6 border-t border-cream-50/20 grid grid-cols-2 gap-4">
                <div>
                  <p className="font-display text-3xl md:text-4xl text-saffron-300 font-medium">3</p>
                  <p className="text-xs uppercase tracking-wider text-cream-100/60">Şehir</p>
                </div>
                <div>
                  <p className="font-display text-3xl md:text-4xl text-saffron-300 font-medium">6</p>
                  <p className="text-xs uppercase tracking-wider text-cream-100/60">Kategori</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

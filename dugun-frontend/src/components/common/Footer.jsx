import { Link } from 'react-router-dom';
import { Mail, Instagram, Heart, ArrowUpRight } from 'lucide-react';
import Logo from './Logo';
import { CATEGORIES } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="relative bg-ink text-stone-300 mt-auto overflow-hidden">

      {/* Atmospheric — sade */}
      <div className="absolute -top-32 -left-32 w-[24rem] h-[24rem] bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-[20rem] h-[20rem] bg-gold-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-grain opacity-[0.30] pointer-events-none mix-blend-overlay" />

      {/* Top hairline accent */}
      <div className="relative h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

      <div className="relative container-x px-4 sm:px-6 lg:px-12 py-14 md:py-16 lg:py-20">

        {/* ─── Top grid ─── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-12">

          {/* Brand block */}
          <div className="col-span-2">
            <Logo variant="light" />
            <p className="mt-5 text-sm md:text-base text-stone-400 leading-relaxed max-w-md text-pretty">
              Türkiye&apos;nin düğün rehberi — sanatçı, salon, kuaför, fotoğrafçı,
              aşçı ve organizasyon. Şehrindeki en güvenilir hizmet verenlere
              WhatsApp&apos;tan tek tıkla ulaş.
            </p>

            {/* Social — visual */}
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="#"
                aria-label="Instagram"
                className="w-10 h-10 rounded-lg flex items-center justify-center
                           bg-white/5 border border-white/10 hover:border-gold-400 hover:bg-white/10
                           text-stone-300 hover:text-gold-400
                           transition-all"
              >
                <Instagram size={16} />
              </a>
              <a
                href="mailto:iletisim@dugun-platform.com"
                aria-label="E-posta"
                className="w-10 h-10 rounded-lg flex items-center justify-center
                           bg-white/5 border border-white/10 hover:border-gold-400 hover:bg-white/10
                           text-stone-300 hover:text-gold-400
                           transition-all"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Kategoriler */}
          <div>
            <h4 className="font-display text-base text-cream-50 mb-5 tracking-tight">
              Kategoriler
            </h4>
            <ul className="space-y-2.5">
              {CATEGORIES.map(cat => (
                <li key={cat.type}>
                  <Link
                    to={`/kategori/${cat.slug}`}
                    className="group inline-flex items-center gap-1 text-sm text-stone-400 hover:text-gold-300 transition-colors"
                  >
                    {cat.labelPlural}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bağlantılar */}
          <div>
            <h4 className="font-display text-base text-cream-50 mb-5 tracking-tight">
              Bağlantılar
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link to="/isletme-ekle" className="group inline-flex items-center gap-1 text-sm text-stone-400 hover:text-gold-300 transition-colors">
                  İşletme Ekle
                  <ArrowUpRight size={12} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </Link>
              </li>
              <li>
                <Link to="/giris" className="group inline-flex items-center gap-1 text-sm text-stone-400 hover:text-gold-300 transition-colors">
                  Vendor Girişi
                  <ArrowUpRight size={12} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </Link>
              </li>
              <li className="pt-3 mt-3 border-t border-white/10 flex items-center gap-2 text-sm text-stone-400">
                <Mail size={13} className="text-rose-400 shrink-0" />
                <span className="truncate">iletisim@dugun-platform.com</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-stone-400">
                <Instagram size={13} className="text-rose-400 shrink-0" />
                <span>@dugun.platform</span>
              </li>
            </ul>
          </div>
        </div>

        {/* ─── Bottom bar ─── */}
        <div className="mt-12 md:mt-16 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} Düğün Platformu — Tüm hakları saklıdır.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <span>Türkiye için</span>
            <Heart size={12} className="text-rose-500 fill-current" />
            <span>ile yapıldı</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
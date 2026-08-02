import { Link } from 'react-router-dom';
import { Mail, Instagram, Heart } from 'lucide-react';
import Logo from './Logo';
import { CATEGORIES } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="bg-maroon-900 text-cream-200 mt-auto">
      {/* Decorative top border */}
      <div className="h-1 bg-gradient-to-r from-transparent via-terra-500 to-transparent opacity-60" />

      <div className="container-x px-4 sm:px-6 lg:px-12 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {/* Logo + intro */}
          <div className="col-span-2">
            <Logo variant="light" />
            <p className="mt-5 text-sm text-cream-200/70 leading-relaxed max-w-sm">
              Doğu Anadolu&apos;nun düğün geleneklerini bir araya getiren platform.
              Van, Hakkari ve Şırnak için sanatçı, salon, kuaför, fotoğrafçı, aşçı ve
              organizasyon hizmetleri.
            </p>
          </div>

          {/* Kategoriler */}
          <div>
            <h4 className="font-display text-base text-cream-100 mb-4">Kategoriler</h4>
            <ul className="space-y-2.5">
              {CATEGORIES.map(cat => (
                <li key={cat.type}>
                  <Link
                    to={`/kategori/${cat.slug}`}
                    className="text-sm text-cream-200/70 hover:text-saffron-400 transition-colors"
                  >
                    {cat.labelPlural}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* İletişim & Linkler */}
          <div>
            <h4 className="font-display text-base text-cream-100 mb-4">Bağlantılar</h4>
            <ul className="space-y-2.5">
              <li>
                <Link to="/isletme-ekle" className="text-sm text-cream-200/70 hover:text-saffron-400 transition-colors">
                  İşletme Ekle
                </Link>
              </li>
              <li>
                <Link to="/giris" className="text-sm text-cream-200/70 hover:text-saffron-400 transition-colors">
                  Vendor Girişi
                </Link>
              </li>
              <li className="pt-2 flex items-center gap-2 text-sm text-cream-200/70">
                <Mail size={14} className="text-saffron-400" />
                <span>iletisim@dugun-platform.com</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-cream-200/70">
                <Instagram size={14} className="text-saffron-400" />
                <span>@dugun.platform</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-maroon-800/60 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <p className="text-xs text-cream-200/50">
            © {new Date().getFullYear()} Düğün Platformu. Tüm hakları saklıdır.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-cream-200/50">
            <span>Doğu Anadolu için</span>
            <Heart size={12} className="text-terra-500 fill-current" />
            <span>ile yapıldı</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

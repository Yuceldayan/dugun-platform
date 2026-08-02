import { Link } from 'react-router-dom';
import { MapPin, Star, ImageOff } from 'lucide-react';
import { getCategoryByType } from '../../utils/constants';
import { formatPriceRange, resolveMediaUrl } from '../../utils/formatters';
import WhatsAppButton from './WhatsAppButton';

export default function BusinessCard({ business }) {
  if (!business) return null;

  const cat = getCategoryByType(business.category);
  const isFeatured = business.status === 'FEATURED';

  // thumbnailUrl yoksa media listesindeki ilk PHOTO'yu fallback olarak kullan
  const firstPhoto = (business.media || []).find(
    m => (m.type || m.tip || '').toUpperCase() === 'PHOTO'
  );
  const coverUrl =
    business.thumbnailUrl ||
    business.kapakUrl ||
    business.thumbnail ||
    firstPhoto?.url ||
    firstPhoto?.dosyaUrl ||
    null;

  return (
    <article
      className={`group relative bg-cream-50 rounded-2xl overflow-hidden flex flex-col transition-all duration-500 hover:-translate-y-1 ${
        isFeatured
          ? 'shadow-glow hover:shadow-glow-strong'
          : 'shadow-soft hover:shadow-card-hover'
      }`}
    >
      {/* Featured corner lozenge — gold */}
      {isFeatured && (
        <div
          className="absolute top-3.5 right-3.5 z-10 w-2.5 h-2.5 bg-saffron-500 rotate-45 ring-[3px] ring-cream-50"
          aria-hidden
        />
      )}

      {/* Image */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-cream-200 to-cream-300 overflow-hidden">
        {coverUrl ? (
          <img
            src={resolveMediaUrl(coverUrl)}
            alt={business.name}
            className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;
              parent.classList.add('flex', 'items-center', 'justify-center');
              parent.innerHTML =
                '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#B6451F" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4"><line x1="2" y1="2" x2="22" y2="22"></line><path d="M10.41 10.41a2 2 0 1 1-2.83-2.83"></path><line x1="13.5" y1="13.5" x2="6" y2="21"></line><line x1="18" y1="12" x2="21" y2="15"></line><path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"></path><path d="M21 15V5a2 2 0 0 0-2-2H9"></path></svg>';
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageOff size={40} strokeWidth={1} className="text-terra-500/40" />
          </div>
        )}

        {/* Bottom gradient — text legibility */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-maroon-950/80 via-maroon-950/30 to-transparent pointer-events-none" />

        {/* Featured badge — sol üst */}
        {isFeatured && (
          <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-2.5 py-1 bg-saffron-500 text-maroon-950 text-[10px] font-bold uppercase tracking-wider-2 rounded-full shadow-sm">
            <Star size={10} fill="currentColor" strokeWidth={0} />
            Öne Çıkan
          </span>
        )}

        {/* City + category overlay (görselin altında) */}
        <div className="absolute inset-x-0 bottom-0 px-4 pb-3.5 flex items-end justify-between gap-2">
          <div className="flex items-center gap-1.5 text-cream-50 text-[11px] font-medium min-w-0">
            <MapPin size={11} className="opacity-90 flex-shrink-0" />
            <span className="tracking-tight truncate">
              {business.cityName}
              {business.district && business.district !== 'Merkez' && ` · ${business.district}`}
            </span>
          </div>
          {cat && (
            <span className="text-[10px] uppercase tracking-wider-2 text-cream-100/95 font-semibold flex-shrink-0">
              {cat.label}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        {/* Name */}
        <h3 className="font-display text-xl sm:text-[1.4rem] text-maroon-900 leading-[1.1] tracking-tight mb-3 line-clamp-2">
          {business.name}
        </h3>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-5">
          <span className="text-[10px] uppercase tracking-widest-2 text-maroon-700/55 font-semibold">
            Başlangıç
          </span>
          <span className="font-display text-lg text-terra-700 tracking-tight">
            {formatPriceRange(business.minPrice, business.maxPrice)}
          </span>
        </div>

        {/* Subtle divider */}
        <div className="h-px bg-cream-200 mb-4" />

        {/* Actions */}
        <div className="mt-auto space-y-2">
          <Link
            to={`/isletme/${business.id}`}
            className="flex items-center justify-center w-full px-4 py-2.5 border border-maroon-900/15 text-maroon-900 font-semibold rounded-xl hover:bg-maroon-950 hover:text-cream-50 hover:border-maroon-950 transition-all text-[13px] tracking-tight min-h-[44px]"
          >
            Profili İncele
          </Link>
          {(business.whatsapp || business.phone) && (
            <WhatsAppButton
              phoneNumber={business.whatsapp || business.phone}
              businessName={business.name}
              fullWidth
              size="md"
            />
          )}
        </div>
      </div>
    </article>
  );
}
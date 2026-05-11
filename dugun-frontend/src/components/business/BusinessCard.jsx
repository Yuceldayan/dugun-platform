import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Image as ImageIcon } from 'lucide-react';
import { getCategoryByType } from '../../utils/constants';
import { formatPriceRange, resolveMediaUrl } from '../../utils/formatters';
import WhatsAppButton from './WhatsAppButton';

/**
 * Modern business card.
 * - Tüm görsel + body alanı tek bir <Link/> — kart-vari tıklama davranışı
 * - WhatsApp ayrı duruyor (e.stopPropagation gerek yok, Link'in dışında)
 * - Featured kartlarda gold ring + glow
 * - Tag row (kategori · şehir) → isim → başlangıç fiyatı → WhatsApp CTA
 */
export default function BusinessCard({ business }) {
  const [imgError, setImgError] = useState(false);

  if (!business) return null;

  const cat        = getCategoryByType(business.category);
  const isFeatured = business.status === 'FEATURED';
  const detailUrl  = `/isletme/${business.id}`;
  const hasContact = Boolean(business.whatsapp || business.phone);

  // Cover resolver — backend Türkçe veya İngilizce alan ismi olabilir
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

  const showCover = coverUrl && !imgError;

  return (
    <article
      className={`
        group relative bg-white rounded-2xl overflow-hidden flex flex-col
        border transition-all duration-500 hover:-translate-y-0.5
        ${isFeatured
          ? 'border-gold-400/40 shadow-card hover:shadow-glow-gold'
          : 'border-stone-200 hover:border-rose-300 shadow-soft hover:shadow-card-hover'
        }
      `}
    >
      {/* ─── Clickable area (image + body) ─── */}
      <Link to={detailUrl} className="flex-1 flex flex-col">

        {/* Image */}
        <div className="relative aspect-[4/3] bg-cream-100 overflow-hidden">
          {showCover ? (
            <img
              src={resolveMediaUrl(coverUrl)}
              alt={business.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-cream-100 to-cream-200">
              <ImageIcon size={32} strokeWidth={1.25} className="text-stone-300 mb-1.5" />
              <span className="text-[10px] uppercase tracking-widest-2 font-semibold text-stone-400">
                Görsel yok
              </span>
            </div>
          )}

          {/* Featured badge — sol üst */}
          {isFeatured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1
                             px-2.5 py-1 bg-gold-500 text-stone-900
                             text-[10px] font-bold uppercase tracking-widest-2 rounded-full
                             shadow-soft">
              <Star size={10} fill="currentColor" strokeWidth={0} />
              Öne Çıkan
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5 flex-1 flex flex-col">

          {/* Tag row — category · city */}
          <div className="flex items-center gap-2 text-[11px] mb-2.5 min-w-0">
            {cat && (
              <span className="font-semibold uppercase tracking-widest-2 text-rose-600 truncate shrink-0">
                {cat.label}
              </span>
            )}
            {cat && <span className="text-stone-300 shrink-0">·</span>}
            <span className="inline-flex items-center gap-1 text-stone-500 truncate min-w-0">
              <MapPin size={11} className="shrink-0" />
              <span className="truncate">
                {business.cityName}
                {business.district && business.district !== 'Merkez' && ` · ${business.district}`}
              </span>
            </span>
          </div>

          {/* Name */}
          <h3 className="font-display text-lg sm:text-xl text-ink leading-[1.15] tracking-tight
                         line-clamp-2 mb-4
                         group-hover:text-rose-700 transition-colors duration-300">
            {business.name}
          </h3>

          {/* Price — pushed to bottom of body */}
          <div className="mt-auto flex items-baseline gap-2">
            <span className="text-[10px] uppercase tracking-widest-2 font-semibold text-stone-500">
              Başlangıç
            </span>
            <span className="font-display text-base text-rose-700 tabular-nums">
              {formatPriceRange(business.minPrice, business.maxPrice)}
            </span>
          </div>
        </div>
      </Link>

      {/* ─── WhatsApp CTA — Link dışında ─── */}
      {hasContact && (
        <div className="px-5 pb-5">
          <WhatsAppButton
            phoneNumber={business.whatsapp || business.phone}
            businessName={business.name}
            businessId={business.id}
            fullWidth
            size="md"
          />
        </div>
      )}
    </article>
  );
}
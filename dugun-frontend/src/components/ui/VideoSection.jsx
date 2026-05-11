import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, X, Star, ArrowUpRight, MapPin, Sparkles } from 'lucide-react';
import { businessService } from '../../services/businessService';
import { getCategoryByType } from '../../utils/constants';
import { resolveMediaUrl } from '../../utils/formatters';
import WhatsAppButton from '../business/WhatsAppButton';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * Öne çıkan video bölümü — premium placement / monetization alanı.
 *
 * Veri akışı:
 *   businessService.getFeatured() → FEATURED işletmeler
 *   → her işletmenin VIDEO tipindeki media'larını flatten
 *   → işletme bilgisiyle birlikte kart olarak göster
 *
 * Admin "FEATURED" olarak işaretlediği işletmenin videoları
 * otomatik buraya gelir. Para kazanma modeli: vendor öne çıkmak
 * için ücret öder, admin FEATURED yapar, video buraya düşer.
 */
export default function VideoSection() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  // Featured işletmelerden video çek
  useEffect(() => {
    businessService.getFeatured()
      .then(businesses => {
        const flatVideos = [];
        for (const b of businesses || []) {
          const businessVideos = (b.media || [])
            .filter(m => (m.type || m.tip || '').toUpperCase() === 'VIDEO');

          for (const v of businessVideos) {
            flatVideos.push({
              id: v.id,
              videoUrl:  v.url || v.dosyaUrl || '',
              thumbnail: v.thumbnailUrl || v.kapakUrl || '',
              title:     v.title || v.baslik || b.name,
              // Business context — sponsor için en değerli kısım
              business: {
                id:        b.id,
                name:      b.name,
                category:  b.category,
                cityName:  b.cityName,
                district:  b.district,
                phone:     b.phone,
                whatsapp:  b.whatsapp,
              },
            });
          }
        }
        setVideos(flatVideos.slice(0, 6));
      })
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  // Body scroll lock for modal
  useEffect(() => {
    if (activeVideo) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [activeVideo]);

  return (
    <section className="relative section-pad bg-ink text-cream-50 overflow-hidden">

      {/* Atmospheric */}
      <div className="absolute -top-24 -left-24 w-[28rem] h-[28rem] bg-rose-500/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-[28rem] h-[28rem] bg-gold-500/10 rounded-full blur-3xl" />
      <div className="absolute inset-0 bg-grain opacity-[0.35] pointer-events-none mix-blend-overlay" />

      <div className="relative container-x">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-widest-2 text-gold-400 mb-4
                          inline-flex items-center gap-2.5">
              <span className="block w-4 h-px bg-gold-400/60" />
              Öne Çıkan Performanslar
            </p>
            <h2 className="h-display text-display-sm lg:text-display-md text-cream-50 leading-[1.05] mb-3 text-balance">
              Gerçek düğünlerden{' '}
              <span className="display-italic text-gold-300">unutulmaz anlar</span>
            </h2>
            <p className="text-base md:text-lg text-stone-300 max-w-xl text-pretty">
              Editörün seçtiği işletmelerden canlı performans videoları.
              Beğen, doğrudan WhatsApp&apos;tan iletişime geç.
            </p>
          </div>

          {videos.length > 0 && (
            <Link
              to="/kategori/sanatcilar"
              className="self-start md:self-end inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200 group transition-colors"
            >
              Tüm Sanatçıları Gör
              <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : videos.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
            {videos.map(v => (
              <VideoCard
                key={v.id}
                video={v}
                onPlay={() => setActiveVideo(v)}
              />
            ))}
          </div>
        )}

        {videos.length > 0 && (
          <p className="mt-8 text-center text-sm text-stone-400 italic">
            Rezervasyon yok · Doğrudan iletişim · WhatsApp&apos;tan yaz
          </p>
        )}
      </div>

      {/* ─── Video Modal ─── */}
      {activeVideo && (
        <VideoModal
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </section>
  );
}

// ──────────────────────────────────────────────────────────
// Video Card — premium thumbnail with business info
// ──────────────────────────────────────────────────────────
function VideoCard({ video, onPlay }) {
  const cat = getCategoryByType(video.business.category);
  const [thumbError, setThumbError] = useState(false);
  const hasThumb = video.thumbnail && !thumbError;

  return (
    <article className="group relative rounded-2xl overflow-hidden bg-stone-900 border border-white/5
                        shadow-card hover:shadow-glow-rose transition-all duration-500">

      {/* Video thumbnail / play area */}
      <button
        onClick={onPlay}
        className="relative w-full aspect-video block"
        aria-label={`${video.title} videosunu oynat`}
      >
        {/* Thumbnail or fallback gradient */}
        {hasThumb ? (
          <img
            src={resolveMediaUrl(video.thumbnail)}
            alt={video.title}
            loading="lazy"
            onError={() => setThumbError(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-rose-700 via-rose-900 to-ink" />
        )}

        {/* Grain texture */}
        <div className="absolute inset-0 bg-grain opacity-25 mix-blend-overlay pointer-events-none" />

        {/* Hover dim */}
        <div className="absolute inset-0 bg-ink/30 group-hover:bg-ink/45 transition-colors" />

        {/* Featured badge */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1
                         px-2.5 py-1 bg-gold-500 text-stone-900
                         text-[10px] font-bold uppercase tracking-widest-2 rounded-full shadow-soft">
          <Star size={10} fill="currentColor" strokeWidth={0} />
          Öne Çıkan
        </span>

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 md:w-18 md:h-18 bg-cream-50 rounded-full flex items-center justify-center shadow-card group-hover:scale-110 group-hover:shadow-glow-rose transition-all duration-300">
            <Play size={26} className="text-rose-600 ml-1" fill="currentColor" />
          </div>
        </div>
      </button>

      {/* ─── Business info strip — sponsor için en değerli kısım ─── */}
      <div className="p-4 md:p-5 bg-stone-900">
        <Link
          to={`/isletme/${video.business.id}`}
          className="block group/info"
        >
          {/* Meta row */}
          <div className="flex items-center gap-2 text-[11px] mb-2 min-w-0">
            {cat && (
              <span className="font-semibold uppercase tracking-widest-2 text-gold-300 truncate shrink-0">
                {cat.label}
              </span>
            )}
            {cat && <span className="text-stone-500 shrink-0">·</span>}
            <span className="inline-flex items-center gap-1 text-stone-400 truncate min-w-0">
              <MapPin size={11} className="shrink-0" />
              <span className="truncate">{video.business.cityName}</span>
            </span>
          </div>

          {/* Business name */}
          <h3 className="font-display text-lg text-cream-50 leading-tight tracking-tight line-clamp-1 mb-3 group-hover/info:text-gold-300 transition-colors">
            {video.business.name}
          </h3>
        </Link>

        {/* WhatsApp CTA — direct conversion */}
        {(video.business.whatsapp || video.business.phone) && (
          <WhatsAppButton
            phoneNumber={video.business.whatsapp || video.business.phone}
            businessName={video.business.name}
            businessId={video.business.id}
            fullWidth
            size="sm"
          />
        )}
      </div>
    </article>
  );
}

// ──────────────────────────────────────────────────────────
// Video Modal — full player with conversion CTAs
// ──────────────────────────────────────────────────────────
function VideoModal({ video, onClose }) {
  const cat = getCategoryByType(video.business.category);

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 md:top-6 md:right-6 w-12 h-12 flex items-center justify-center
                   bg-cream-50/10 hover:bg-cream-50/20 backdrop-blur-sm text-cream-50 rounded-full
                   transition-colors z-10"
        aria-label="Kapat"
      >
        <X size={22} />
      </button>

      <div
        className="w-full max-w-4xl my-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Video player */}
        <div className="rounded-2xl overflow-hidden bg-stone-900 shadow-lift border border-white/10 mb-5">
          {video.videoUrl ? (
            <video
              src={resolveMediaUrl(video.videoUrl)}
              controls
              autoPlay
              preload="metadata"
              className="w-full aspect-video bg-black"
              poster={video.thumbnail ? resolveMediaUrl(video.thumbnail) : undefined}
            />
          ) : (
            <div className="w-full aspect-video bg-stone-900 flex items-center justify-center">
              <p className="text-stone-400 italic text-center px-6">
                Video önizleme — yakında eklenecek
              </p>
            </div>
          )}
        </div>

        {/* Business info + CTAs */}
        <div className="bg-stone-900 rounded-2xl border border-white/10 p-5 md:p-6">

          {/* Meta */}
          <div className="flex items-center gap-2 text-xs mb-2 text-stone-400">
            {cat && (
              <>
                <span className="font-semibold uppercase tracking-widest-2 text-gold-300">
                  {cat.label}
                </span>
                <span>·</span>
              </>
            )}
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} />
              {video.business.cityName}
              {video.business.district && video.business.district !== 'Merkez' && ` · ${video.business.district}`}
            </span>
          </div>

          {/* Business name */}
          <h3 className="h-display text-2xl md:text-3xl text-cream-50 mb-1 tracking-tight">
            {video.business.name}
          </h3>
          <p className="text-sm text-stone-400 mb-5">
            {video.title}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3">
            {(video.business.whatsapp || video.business.phone) && (
              <WhatsAppButton
                phoneNumber={video.business.whatsapp || video.business.phone}
                businessName={video.business.name}
                businessId={video.business.id}
                size="lg"
                fullWidth
              />
            )}
            <Link
              to={`/isletme/${video.business.id}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 px-6 py-3
                         bg-white/10 hover:bg-white/15 active:scale-[0.98]
                         text-cream-50 font-semibold rounded-xl
                         border border-white/15 hover:border-white/25
                         transition-all duration-200 min-h-[48px] tracking-tight
                         flex-1"
            >
              Profili İncele
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// Empty state — vendor-facing CTA (para kazanma mesajı)
// ──────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="text-center py-12 md:py-16 px-6
                    bg-gradient-to-br from-stone-900 to-ink rounded-2xl border border-white/10
                    max-w-2xl mx-auto">
      <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-gold-500/10 border border-gold-400/30 flex items-center justify-center">
        <Sparkles size={24} className="text-gold-400" strokeWidth={1.75} />
      </div>
      <h3 className="h-display text-2xl text-cream-50 mb-3 text-balance">
        Bu sayfanın <span className="display-italic text-gold-300">ilk yıldızı</span> sen ol
      </h3>
      <p className="text-stone-400 mb-7 max-w-md mx-auto text-pretty">
        Profilini ve performans videolarını yükle. Editör onayından sonra
        burada öne çıkar — binlerce kişinin önünde.
      </p>
      <Link
        to="/isletme-ekle"
        className="inline-flex items-center gap-2 px-6 py-3
                   bg-gold-400 hover:bg-gold-300 active:scale-[0.98]
                   text-ink font-bold rounded-xl tracking-tight
                   transition-all shadow-soft hover:shadow-glow-gold"
      >
        İşletmeni Ekle
        <ArrowUpRight size={16} />
      </Link>
    </div>
  );
}
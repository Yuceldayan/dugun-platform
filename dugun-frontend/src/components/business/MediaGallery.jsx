import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X, Image as ImageIcon, Play, Maximize2 } from 'lucide-react';
import { resolveMediaUrl } from '../../utils/formatters';

/**
 * Public business detail sayfasında kullanılan medya galerisi.
 * - Hero + thumbnail grid (1 büyük + yan thumbnail'ler)
 * - Click-to-fullscreen lightbox + keyboard nav (←/→/Esc)
 * - Video bölümü ayrı, ortalı player'larla
 * - Sanatçı/fotoğrafçı için video önceliklendirme
 */
export default function MediaGallery({ media = [], priority = 'photo' }) {
  const items = (media || []).map(m => ({
    id: m.id,
    url: m.url || m.dosyaUrl || '',
    type: (m.type || m.tip || 'PHOTO').toUpperCase(),
    title: m.title || m.baslik || '',
  })).filter(m => m.url);

  const photos = items.filter(m => m.type === 'PHOTO');
  const videos = items.filter(m => m.type === 'VIDEO');

  if (photos.length === 0 && videos.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-10">
      {priority === 'video' && videos.length > 0 && <VideoSection videos={videos} />}
      {photos.length > 0 && <PhotoGrid photos={photos} />}
      {priority !== 'video' && videos.length > 0 && <VideoSection videos={videos} />}
    </div>
  );
}

// ─── Empty state ────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="aspect-[16/8] md:aspect-[16/7] bg-gradient-to-br from-cream-100 to-cream-200 rounded-2xl flex flex-col items-center justify-center border border-stone-200">
      <div className="w-16 h-16 rounded-2xl bg-white shadow-soft flex items-center justify-center mb-4 border border-stone-200">
        <ImageIcon size={26} strokeWidth={1.5} className="text-stone-300" />
      </div>
      <p className="text-ink font-semibold mb-1">Henüz galeri içeriği yok</p>
      <p className="text-sm text-stone-600 max-w-xs text-center px-4 text-pretty">
        İletişime geçtiğinde işletme sahibi sana referans çalışmalarını paylaşabilir.
      </p>
    </div>
  );
}

// ─── Photo grid ────────────────────────────
function PhotoGrid({ photos }) {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const openLightbox = (idx) => setLightboxIdx(idx);
  const closeLightbox = () => setLightboxIdx(null);
  const next = useCallback(() => {
    setLightboxIdx(i => (i === null ? null : (i + 1) % photos.length));
  }, [photos.length]);
  const prev = useCallback(() => {
    setLightboxIdx(i => (i === null ? null : (i - 1 + photos.length) % photos.length));
  }, [photos.length]);

  // Body scroll lock
  useEffect(() => {
    if (lightboxIdx !== null) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [lightboxIdx]);

  // Keyboard nav
  useEffect(() => {
    if (lightboxIdx === null) return;
    const handler = (e) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIdx, next, prev]);

  // ─── Tek foto ───
  if (photos.length === 1) {
    return (
      <>
        <button
          onClick={() => openLightbox(0)}
          className="group relative w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-card"
        >
          <img
            src={resolveMediaUrl(photos[0].url)}
            alt={photos[0].title || 'Galeri'}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <ZoomOverlay />
        </button>
        {lightboxIdx !== null && (
          <Lightbox photos={photos} index={lightboxIdx} onClose={closeLightbox} onNext={next} onPrev={prev} />
        )}
      </>
    );
  }

  // ─── 2 foto ───
  if (photos.length === 2) {
    return (
      <>
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => openLightbox(i)}
              className="group relative aspect-square rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-shadow"
            >
              <img
                src={resolveMediaUrl(p.url)}
                alt={p.title || `Foto ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <ZoomOverlay />
            </button>
          ))}
        </div>
        {lightboxIdx !== null && (
          <Lightbox photos={photos} index={lightboxIdx} onClose={closeLightbox} onNext={next} onPrev={prev} />
        )}
      </>
    );
  }

  // ─── 3+ foto: hero + 2x2 grid ───
  const hero = photos[0];
  const sideThumbs = photos.slice(1, 5);
  const moreCount = photos.length - 5;

  return (
    <>
      {/* Mobile */}
      <div className="md:hidden grid grid-cols-2 gap-2">
        <button
          onClick={() => openLightbox(0)}
          className="col-span-2 group relative aspect-[16/9] rounded-2xl overflow-hidden shadow-soft"
        >
          <img
            src={resolveMediaUrl(hero.url)}
            alt={hero.title || 'Hero'}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <ZoomOverlay />
        </button>
        {photos.slice(1, 5).map((p, i) => (
          <button
            key={p.id}
            onClick={() => openLightbox(i + 1)}
            className="group relative aspect-square rounded-xl overflow-hidden shadow-soft"
          >
            <img
              src={resolveMediaUrl(p.url)}
              alt={p.title || `Foto ${i + 2}`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            {i === 3 && moreCount > 0 && (
              <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm flex items-center justify-center text-cream-50">
                <span className="font-display text-2xl font-medium">+{moreCount}</span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Desktop */}
      <div className="hidden md:grid grid-cols-3 gap-3 aspect-[16/9]">
        <button
          onClick={() => openLightbox(0)}
          className="group relative col-span-2 row-span-2 rounded-2xl overflow-hidden shadow-card"
        >
          <img
            src={resolveMediaUrl(hero.url)}
            alt={hero.title || 'Hero'}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <ZoomOverlay />
        </button>

        {sideThumbs.map((p, i) => (
          <button
            key={p.id}
            onClick={() => openLightbox(i + 1)}
            className="group relative rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-shadow"
          >
            <img
              src={resolveMediaUrl(p.url)}
              alt={p.title || `Foto ${i + 2}`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            {i === sideThumbs.length - 1 && moreCount > 0 && (
              <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm flex flex-col items-center justify-center text-cream-50">
                <span className="font-display text-3xl font-medium">+{moreCount}</span>
                <span className="text-xs uppercase tracking-widest-2 mt-1 text-cream-100/70">daha</span>
              </div>
            )}
            {!(i === sideThumbs.length - 1 && moreCount > 0) && <ZoomOverlay />}
          </button>
        ))}
      </div>

      {lightboxIdx !== null && (
        <Lightbox photos={photos} index={lightboxIdx} onClose={closeLightbox} onNext={next} onPrev={prev} />
      )}
    </>
  );
}

// ─── Zoom overlay (hover) ────────────────────────────
function ZoomOverlay() {
  return (
    <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/20 transition-colors flex items-center justify-center">
      <div className="w-12 h-12 rounded-full bg-cream-50/0 group-hover:bg-cream-50/95 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-card">
        <Maximize2 size={18} className="text-ink" />
      </div>
    </div>
  );
}

// ─── Lightbox modal ──────────────────────────────────
function Lightbox({ photos, index, onClose, onNext, onPrev }) {
  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-[60] bg-ink/95 backdrop-blur-md flex items-center justify-center animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 md:top-6 md:right-6 w-12 h-12 flex items-center justify-center bg-cream-50/10 hover:bg-cream-50/20 text-cream-50 rounded-full transition-colors z-10"
        aria-label="Kapat"
      >
        <X size={22} />
      </button>

      {/* Counter */}
      <div className="absolute top-6 left-6 px-3 py-1.5 bg-cream-50/10 backdrop-blur-sm text-cream-50 text-sm font-medium rounded-full tabular-nums">
        {index + 1} / {photos.length}
      </div>

      {/* Prev */}
      {photos.length > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-cream-50/10 hover:bg-cream-50/20 text-cream-50 rounded-full transition-colors z-10"
          aria-label="Önceki"
        >
          <ChevronLeft size={26} />
        </button>
      )}

      {/* Image */}
      <img
        src={resolveMediaUrl(photo.url)}
        alt={photo.title || `Foto ${index + 1}`}
        className="max-w-[90vw] max-h-[85vh] object-contain rounded-xl shadow-lift"
        onClick={(e) => e.stopPropagation()}
      />

      {/* Next */}
      {photos.length > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-cream-50/10 hover:bg-cream-50/20 text-cream-50 rounded-full transition-colors z-10"
          aria-label="Sonraki"
        >
          <ChevronRight size={26} />
        </button>
      )}

      {/* Title */}
      {photo.title && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-cream-50/10 backdrop-blur-sm text-cream-50 text-sm rounded-full max-w-[80vw] truncate">
          {photo.title}
        </div>
      )}
    </div>
  );
}

// ─── Video section ──────────────────────────────────
function VideoSection({ videos }) {
  return (
    <div>
      {videos.length > 0 && (
        <div className="flex items-center gap-2.5 mb-5">
          <Play size={16} className="text-rose-500" fill="currentColor" />
          <h3 className="h-display text-xl text-ink">
            Performans Videoları
            <span className="ml-2 text-sm font-normal text-stone-500 tabular-nums">({videos.length})</span>
          </h3>
        </div>
      )}
      <div className={`grid gap-4 ${videos.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {videos.map(v => (
          <div key={v.id} className="rounded-2xl overflow-hidden bg-ink shadow-card border border-stone-200">
            <video
              src={resolveMediaUrl(v.url)}
              controls
              preload="metadata"
              className="w-full aspect-video bg-black"
            />
            {v.title && (
              <p className="px-4 py-3 bg-white text-sm font-medium text-ink truncate">
                {v.title}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
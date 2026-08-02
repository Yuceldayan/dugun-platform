import { useState } from 'react';
import { Play, X } from 'lucide-react';

// Demo videolar (production'da admin panelinden seçilen featured videolar)
const DEMO_VIDEOS = [
  { id: 1, title: 'Hakkari Halay Geleneği', placeholder: 'from-terra-600 to-maroon-800' },
  { id: 2, title: 'Van Düğün Salonu', placeholder: 'from-saffron-600 to-terra-700' },
  { id: 3, title: 'Şırnak Davul Zurna', placeholder: 'from-maroon-700 to-terra-600' },
];

export default function VideoSection() {
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <section className="relative section-pad bg-maroon-900 text-cream-50 overflow-hidden">
      {/* Decorative bg */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-terra-500/10 rounded-full blur-3xl" />

      <div className="relative container-x">
        <div className="max-w-2xl mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-saffron-400 mb-3">
            — Canlı Performanslar —
          </p>
          <h2 className="h-display text-3xl md:text-5xl text-cream-50 leading-tight mb-3">
            Gerçek düğünlerden{' '}
            <span className="italic text-saffron-400">unutulmaz anlar</span>
          </h2>
          <p className="text-base md:text-lg text-cream-200/70">
            Her sanatçının, her ekibin gerçek performansını ekranında izle.
            Beğen, doğrudan WhatsApp&apos;tan iletişime geç.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {DEMO_VIDEOS.map((v) => (
            <button
              key={v.id}
              onClick={() => setActiveVideo(v)}
              className="group relative aspect-video rounded-2xl overflow-hidden shadow-card hover:shadow-glow transition-all duration-500"
            >
              {/* Placeholder gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${v.placeholder}`} />

              {/* Pattern */}
              <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,80 L25,50 L50,70 L75,30 L100,55 L125,25 L150,60 L175,35 L200,50 L200,100 L0,100 Z" fill="white" fillOpacity="0.15"/>
              </svg>

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-maroon-900/30 group-hover:bg-maroon-900/50 transition-colors" />

              {/* Play icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-cream-50 rounded-full flex items-center justify-center shadow-card group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-terra-500 ml-1" fill="currentColor" />
                </div>
              </div>

              {/* Title */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-maroon-900 via-maroon-900/60 to-transparent">
                <p className="text-cream-50 font-semibold text-sm md:text-base text-left">
                  {v.title}
                </p>
              </div>
            </button>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-cream-200/50 italic">
          Rezervasyon yok. Doğrudan iletişim. WhatsApp&apos;tan yaz.
        </p>
      </div>

      {/* Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-maroon-900/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setActiveVideo(null)}
        >
          <button
            onClick={() => setActiveVideo(null)}
            className="absolute top-4 right-4 md:top-6 md:right-6 w-12 h-12 flex items-center justify-center bg-cream-50/10 hover:bg-cream-50/20 backdrop-blur-sm text-cream-50 rounded-full transition-colors"
            aria-label="Kapat"
          >
            <X size={24} />
          </button>
          <div
            className="max-w-4xl w-full aspect-video bg-maroon-800 rounded-2xl flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-cream-200/60 italic text-center px-6">
              Video önizleme — gerçek videolar admin paneli üzerinden eklenecek
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

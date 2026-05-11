import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic2, Building2, Scissors, Camera, UtensilsCrossed, Sparkles, ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../../utils/constants';

const ICON_MAP = {
  Mic2, Building2, Scissors, Camera, UtensilsCrossed, Sparkles,
};

/**
 * Kategori başına özenle seçilmiş gradient'lar.
 */
const ACCENT_MAP = {
  ARTIST:       'from-rose-600 via-rose-700 to-rose-900',
  SANATCI:      'from-rose-600 via-rose-700 to-rose-900',

  VENUE:        'from-stone-700 via-stone-800 to-ink',
  SALON:        'from-stone-700 via-stone-800 to-ink',

  HAIRDRESSER:  'from-rose-400 via-rose-500 to-rose-700',
  KUAFOR:       'from-rose-400 via-rose-500 to-rose-700',

  PHOTOGRAPHER: 'from-stone-700 via-rose-900 to-ink',
  FOTOGRAFCI:   'from-stone-700 via-rose-900 to-ink',

  CHEF:         'from-sage-500 via-sage-600 to-sage-700',
  ASCI:         'from-sage-500 via-sage-600 to-sage-700',

  ORGANIZATION: 'from-gold-500 via-rose-600 to-rose-800',
  ORGANIZATOR:  'from-gold-500 via-rose-600 to-rose-800',
  ORGANIZASYON: 'from-gold-500 via-rose-600 to-rose-800',
};

const FALLBACK_ACCENT = 'from-rose-500 via-rose-700 to-rose-900';

/**
 * KATEGORI FOTOĞRAFLARI
 * Path: /image/categories/{slug}.webp  (public/image/categories/ klasörüne at)
 * Foto yoksa otomatik gradient'e fallback olur.
 *
 * Önerilen Unsplash keyword'leri:
 *   - SANATCI:      "wedding band performance" / "live music musician"
 *   - SALON:        "wedding venue interior" / "wedding hall decoration"
 *   - KUAFOR:       "bridal makeup" / "wedding hairstyle"
 *   - FOTOGRAFCI:   "wedding photographer camera"
 *   - ASCI:         "wedding catering food" / "plated dinner"
 *   - ORGANIZASYON: "wedding planner setup" / "wedding decoration"
 */
const IMAGE_MAP = {
  ARTIST:       '/image/categories/sanatci.webp',
  SANATCI:      '/image/categories/sanatci.webp',

  VENUE:        '/image/categories/dugun-salonu.webp',
  SALON:        '/image/categories/dugun-salonu.webp',

  HAIRDRESSER:  '/image/categories/kuafor.webp',
  KUAFOR:       '/image/categories/kuafor.webp',

  PHOTOGRAPHER: '/image/categories/fotografci.webp',
  FOTOGRAFCI:   '/image/categories/fotografci.webp',

  CHEF:         '/image/categories/asci.webp',
  ASCI:         '/image/categories/asci.webp',

  ORGANIZATION: '/image/categories/organizasyon.webp',
  ORGANIZATOR:  '/image/categories/organizasyon.webp',
  ORGANIZASYON: '/image/categories/organizasyon.webp',
};

function getAccent(type) { return ACCENT_MAP[type] || FALLBACK_ACCENT; }
function getImage(type)  { return IMAGE_MAP[type] || ''; }

export default function CategoryGrid() {
  return (
    <section className="section-pad">
      <div className="container-x">

        {/* Header */}
        <div className="max-w-2xl mb-12 md:mb-16">
          <p className="eyebrow mb-4">Kategoriler</p>
          <h2 className="h-display text-display-sm lg:text-display-md text-ink leading-[1.05] mb-4 text-balance">
            Düğün için <span className="display-italic text-rose-600">ne lazımsa</span>, hepsi burada
          </h2>
          <p className="text-base md:text-lg text-stone-600 max-w-xl text-pretty">
            6 ana kategoride yüzlerce hizmet vereni keşfet — doğrudan iletişime geç, komisyonsuz.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
          {CATEGORIES.map((cat) => {
            const Icon   = ICON_MAP[cat.icon] || Sparkles;
            const accent = getAccent(cat.type);
            const image  = getImage(cat.type);
            return (
              <CategoryCard
                key={cat.type}
                cat={cat}
                Icon={Icon}
                accent={accent}
                image={image}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────────────────
function CategoryCard({ cat, Icon, accent, image }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = image && !imgFailed;

  return (
    <Link
      to={`/kategori/${cat.slug}`}
      className="group relative aspect-[5/4] md:aspect-[4/3] rounded-2xl overflow-hidden
                 shadow-card hover:shadow-card-hover transition-all duration-500
                 hover:-translate-y-1 isolate"
    >
      {/* Background image */}
      {showImage && (
        <img
          src={image}
          alt=""
          aria-hidden
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover
                      transition-all duration-700 group-hover:scale-105
                      ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {/* Gradient overlay */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${accent}
                    ${showImage && imgLoaded ? 'mix-blend-multiply opacity-75' : 'opacity-100'}
                    transition-opacity duration-500`}
      />

      {/* Top edge highlight */}
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/15 to-transparent pointer-events-none" />

      {/* Grain */}
      <div className="absolute inset-0 bg-grain opacity-25 mix-blend-overlay pointer-events-none" />

      {/* Bottom darken */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/55 via-black/20 to-transparent pointer-events-none" />

      {/* Hover sheen */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent
                      opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Content */}
      <div className="relative h-full p-5 md:p-7 flex flex-col justify-between text-cream-50 z-10">

        {/* Top — icon + arrow */}
        <div className="flex items-start justify-between">
          <div className="w-11 h-11 md:w-14 md:h-14 rounded-xl
                          bg-white/20 backdrop-blur-md border border-white/30
                          flex items-center justify-center shadow-soft
                          transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105">
            <Icon size={22} className="md:w-7 md:h-7" strokeWidth={2} />
          </div>
          <ArrowUpRight
            size={18}
            className="opacity-60 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300"
            strokeWidth={2}
          />
        </div>

        {/* Bottom — title + desc */}
        <div className="drop-shadow-md">
          <h3 className="font-display text-2xl md:text-3xl font-medium leading-[1.1] mb-1.5 tracking-tighter-2">
            {cat.label}
          </h3>
          <p className="text-xs md:text-sm text-cream-50/95 leading-snug line-clamp-2">
            {cat.description}
          </p>
        </div>
      </div>
    </Link>
  );
}
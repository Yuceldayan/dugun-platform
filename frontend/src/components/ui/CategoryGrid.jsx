import { Link } from 'react-router-dom';
import { Mic2, Building2, Scissors, Camera, UtensilsCrossed, Sparkles, ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../../utils/constants';

const ICON_MAP = {
  Mic2, Building2, Scissors, Camera, UtensilsCrossed, Sparkles,
};

export default function CategoryGrid() {
  return (
    <section className="section-pad">
      <div className="container-x">
        {/* Section header */}
        <div className="max-w-2xl mb-12 md:mb-16">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-terra-600 mb-3">
            — Kategoriler —
          </p>
          <h2 className="h-display text-3xl md:text-5xl text-maroon-900 leading-tight mb-3">
            Düğün için <span className="italic text-terra-600">ne lazımsa</span>, hepsi burada
          </h2>
          <p className="text-base md:text-lg text-maroon-700/70">
            6 ana kategoride yüzlerce hizmet vereni keşfet, doğrudan iletişime geç.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
          {CATEGORIES.map((cat, idx) => {
            const Icon = ICON_MAP[cat.icon] || Sparkles;
            return (
              <Link
                key={cat.type}
                to={`/kategori/${cat.slug}`}
                className="group relative aspect-[5/4] md:aspect-[4/3] rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${cat.accent}`} />

                {/* Decorative pattern */}
                <svg className="absolute -top-8 -right-8 w-40 h-40 opacity-10 group-hover:opacity-20 transition-opacity" viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="0.5" aria-hidden="true">
                  <path d="M50 5 L95 50 L50 95 L5 50 Z" />
                  <path d="M50 20 L80 50 L50 80 L20 50 Z" />
                  <path d="M50 35 L65 50 L50 65 L35 50 Z" />
                </svg>

                {/* Content */}
                <div className="relative h-full p-5 md:p-7 flex flex-col justify-between text-cream-50">
                  <Icon size={36} strokeWidth={1.5} className="md:w-12 md:h-12 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" />

                  <div>
                    <h3 className="font-display text-2xl md:text-3xl font-medium leading-tight mb-1">
                      {cat.label}
                    </h3>
                    <p className="text-xs md:text-sm text-cream-50/70 mb-3">
                      {cat.description}
                    </p>
                    <div className="inline-flex items-center gap-1 text-xs md:text-sm font-semibold text-cream-50 group-hover:gap-2 transition-all">
                      Keşfet
                      <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

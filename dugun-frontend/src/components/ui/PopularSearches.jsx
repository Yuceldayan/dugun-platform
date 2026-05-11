import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import { POPULAR_SEARCHES, getCategorySlug } from '../../utils/constants';

export default function PopularSearches() {
  return (
    <section className="bg-cream-100 border-y border-stone-200">
      <div className="container-x px-4 sm:px-6 lg:px-12 py-5 md:py-7">
        <div className="flex items-start md:items-center gap-3 md:gap-5 flex-col md:flex-row">

          {/* Label */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <TrendingUp size={15} className="text-rose-500" strokeWidth={2.25} />
            <span className="text-[11px] uppercase tracking-widest-2 font-semibold text-stone-700">
              Popüler Aramalar
            </span>
          </div>

          {/* Pills */}
          <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap snap-row">
            {POPULAR_SEARCHES.map((s, idx) => (
              <Link
                key={idx}
                to={`/kategori/${getCategorySlug(s.category)}`}
                className="flex-shrink-0 snap-start-px
                           px-3.5 py-1.5 text-sm font-medium
                           bg-white text-stone-700 border border-stone-200 rounded-full
                           hover:bg-rose-500 hover:text-cream-50 hover:border-rose-500
                           transition-colors duration-200 whitespace-nowrap"
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
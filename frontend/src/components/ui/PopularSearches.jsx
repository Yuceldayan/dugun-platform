import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import { POPULAR_SEARCHES, getCategorySlug } from '../../utils/constants';

export default function PopularSearches() {
  return (
    <section className="bg-cream-100 border-y border-cream-200">
      <div className="container-x px-4 sm:px-6 lg:px-12 py-6 md:py-8">
        <div className="flex items-start md:items-center gap-3 md:gap-4 flex-col md:flex-row">
          <div className="flex items-center gap-2 flex-shrink-0">
            <TrendingUp size={16} className="text-terra-500" />
            <span className="text-xs uppercase tracking-wider font-semibold text-maroon-700">
              Popüler Aramalar
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
            {POPULAR_SEARCHES.map((s, idx) => (
              <Link
                key={idx}
                to={`/kategori/${getCategorySlug(s.category)}`}
                className="flex-shrink-0 px-3.5 py-1.5 text-sm bg-cream-50 hover:bg-terra-500 hover:text-cream-50 text-maroon-800 border border-cream-300 rounded-full transition-colors whitespace-nowrap"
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

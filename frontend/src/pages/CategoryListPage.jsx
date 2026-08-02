import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, Sparkles, MapPin } from 'lucide-react';
import { businessService } from '../services/businessService';
import { getCategoryBySlug, CATEGORIES } from '../utils/constants';
import { useCities } from '../store/CityContext';
import BusinessCard from '../components/business/BusinessCard';
import FilterPanel from '../components/business/FilterPanel';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { extractError } from '../services/api';

export default function CategoryListPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedCity, cityNames } = useCities();

  const category = getCategoryBySlug(slug);

  const [allFetched, setAllFetched] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [pageInfo, setPageInfo] = useState({ totalElements: 0, totalPages: 0, currentPage: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState(() => ({
    cityName: searchParams.get('cityName') || selectedCity || '',
    cityId: '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  }));

  const [currentPage, setCurrentPage] = useState(0);
  const PAGE_SIZE = 12;

  useEffect(() => {
    if (selectedCity && selectedCity !== filters.cityName) {
      setFilters(f => ({ ...f, cityName: selectedCity }));
      setCurrentPage(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity]);

  useEffect(() => {
    if (!category) return;
    setLoading(true);
    setError('');

    businessService.list({
      category: category.type,
      page: 0,
      size: 100,
      sort: 'updatedAt,desc',
    })
      .then((data) => setAllFetched(data.content || []))
      .catch(err => {
        setError(extractError(err));
        setAllFetched([]);
      })
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    let content = [...allFetched];

    if (filters.cityName) {
      content = content.filter(b => b.cityName === filters.cityName);
    }
    if (filters.minPrice) {
      content = content.filter(b =>
        (b.maxPrice ?? b.minPrice ?? 0) >= Number(filters.minPrice)
      );
    }
    if (filters.maxPrice) {
      content = content.filter(b =>
        (b.minPrice ?? b.maxPrice ?? 0) <= Number(filters.maxPrice)
      );
    }

    const total = content.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const start = currentPage * PAGE_SIZE;
    const paged = content.slice(start, start + PAGE_SIZE);

    setBusinesses(paged);
    setPageInfo({ totalElements: total, totalPages, currentPage });
  }, [allFetched, filters, currentPage]);

  useEffect(() => {
    const next = {};
    if (filters.cityName) next.cityName = filters.cityName;
    if (filters.minPrice) next.minPrice = filters.minPrice;
    if (filters.maxPrice) next.maxPrice = filters.maxPrice;
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  if (!category) {
    return (
      <div className="container-x px-4 py-20 text-center">
        <h1 className="h-display text-3xl text-maroon-900 mb-3">Kategori bulunamadı</h1>
        <div className="flex flex-wrap gap-2 justify-center">
          {CATEGORIES.map(c => (
            <button
              key={c.type}
              onClick={() => navigate(`/kategori/${c.slug}`)}
              className="px-4 py-2 bg-terra-500 text-cream-50 rounded-lg text-sm"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Diğer kategorileri (boş state için öneri)
  const otherCategories = CATEGORIES.filter(c => c.type !== category.type).slice(0, 4);

  return (
    <div className="bg-cream-100 min-h-[calc(100vh-5rem)]">
      {/* ─── HERO ─── */}
      <section className={`relative bg-gradient-to-br ${category.accent} text-cream-50 overflow-hidden`}>
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-cream-50/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-saffron-500/10 rounded-full blur-3xl" />

        {/* Decorative kilim */}
        <svg className="absolute top-1/2 right-12 -translate-y-1/2 w-48 h-48 opacity-10 hidden md:block" viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="0.5">
          <path d="M50 5 L95 50 L50 95 L5 50 Z" />
          <path d="M50 20 L80 50 L50 80 L20 50 Z" />
          <path d="M50 35 L65 50 L50 65 L35 50 Z" />
          <circle cx="50" cy="50" r="3" fill="#D4A017" />
        </svg>

        <div className="container-x px-4 sm:px-6 lg:px-12 relative py-10 md:py-16">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-cream-100/70 mb-6">
            <Link to="/" className="hover:text-cream-50 transition-colors">Ana Sayfa</Link>
            <span>/</span>
            <span className="text-cream-50">{category.labelPlural}</span>
          </nav>

          {/* Title */}
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.25em] font-semibold text-saffron-300 mb-3">
              {filters.cityName ? `— ${filters.cityName} —` : '— Tüm Şehirler —'}
            </p>
            <h1 className="h-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.1] mb-4 text-balance">
              {filters.cityName && <span>{filters.cityName} </span>}
              <span className="italic text-saffron-300">{category.labelPlural}</span>
            </h1>
            <p className="text-base md:text-lg text-cream-100/85 max-w-2xl">
              {category.description}. WhatsApp&apos;tan doğrudan iletişime geç.
            </p>
          </div>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="container-x px-4 sm:px-6 lg:px-12 py-8 md:py-12">
        <div className="grid lg:grid-cols-[280px_1fr] gap-6 lg:gap-10">
          {/* Sidebar */}
          <FilterPanel
            filters={filters}
            onChange={(f) => { setFilters(f); setCurrentPage(0); }}
            onReset={() => { setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' }); setCurrentPage(0); }}
            totalResults={pageInfo.totalElements}
          />

          {/* List */}
          <div className="min-w-0">
            {loading ? (
              <div className="py-20 flex justify-center"><LoadingSpinner /></div>
            ) : error ? (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-800 text-center">
                {error}
              </div>
            ) : businesses.length === 0 ? (
              <EmptyState
                category={category}
                cityName={filters.cityName}
                hasFilters={Boolean(filters.cityName || filters.minPrice || filters.maxPrice)}
                onClearFilters={() => setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' })}
                otherCategories={otherCategories}
                cityNames={cityNames}
                onCityChange={(c) => setFilters(f => ({ ...f, cityName: c }))}
              />
            ) : (
              <>
                <div className="flex items-center justify-between mb-5 pb-4 border-b border-cream-300">
                  <p className="text-sm text-maroon-700/70">
                    <span className="font-semibold text-maroon-900">{pageInfo.totalElements}</span>
                    {' hizmet bulundu'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {businesses.map(b => (
                    <BusinessCard key={b.id} business={b} />
                  ))}
                </div>

                {pageInfo.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <button
                      disabled={currentPage === 0}
                      onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                      className="p-2 rounded-lg disabled:opacity-30 hover:bg-cream-200 transition-colors"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    {Array.from({ length: pageInfo.totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i)}
                        className={`w-10 h-10 rounded-lg font-semibold text-sm transition-colors ${
                          i === currentPage
                            ? 'bg-terra-500 text-cream-50'
                            : 'text-maroon-800 hover:bg-cream-200'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      disabled={currentPage >= pageInfo.totalPages - 1}
                      onClick={() => setCurrentPage(p => p + 1)}
                      className="p-2 rounded-lg disabled:opacity-30 hover:bg-cream-200 transition-colors"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── Empty State Component ──────────────────────────────────────
function EmptyState({ category, cityName, hasFilters, onClearFilters, otherCategories, cityNames, onCityChange }) {
  return (
    <div className="space-y-6">
      {/* Main empty card — slim & elegant */}
      <div className="bg-cream-50 rounded-2xl p-8 md:p-10 text-center shadow-soft">
        <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${category.accent} flex items-center justify-center shadow-soft`}>
          <Search size={28} className="text-cream-50" strokeWidth={1.5} />
        </div>

        <h2 className="h-display text-2xl md:text-3xl text-maroon-900 mb-2">
          {hasFilters
            ? 'Bu kriterlere uygun sonuç yok'
            : `${cityName || ''} ${category.labelPlural} yakında!`}
        </h2>
        <p className="text-maroon-700/70 max-w-md mx-auto mb-6 text-sm md:text-base">
          {hasFilters
            ? 'Filtreleri biraz gevşetince eşleşen işletmeleri bulabilirsin.'
            : 'Bu kategoride henüz işletme yayınlanmadı. Sen de bu fırsatı kaçırma — işletmeni ekle, ilk olanlardan biri ol.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {hasFilters && (
            <button onClick={onClearFilters} className="btn-primary">
              Filtreleri Temizle
            </button>
          )}
          {!hasFilters && (
            <Link to="/isletme-ekle" className="btn-primary">
              <Sparkles size={16} /> İşletmeni Ekle
            </Link>
          )}
          <Link to="/" className="btn-secondary">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>

      {/* Other categories suggestion */}
      <div className="bg-cream-50 rounded-2xl p-6 md:p-8 shadow-soft">
        <h3 className="h-display text-lg md:text-xl text-maroon-900 mb-4">
          Diğer Kategorilere Göz At
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {otherCategories.map(c => (
            <Link
              key={c.type}
              to={`/kategori/${c.slug}${cityName ? `?cityName=${encodeURIComponent(cityName)}` : ''}`}
              className={`group relative p-4 rounded-xl bg-gradient-to-br ${c.accent} text-cream-50 overflow-hidden hover:scale-[1.02] transition-transform`}
            >
              <p className="text-xs uppercase tracking-wider text-cream-100/60 mb-1">Kategori</p>
              <p className="font-display text-lg leading-tight">{c.labelPlural}</p>
              <ChevronRight size={16} className="absolute bottom-3 right-3 opacity-50 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>

      {/* City switcher (if no specific city or has filters) */}
      {(!cityName || hasFilters) && cityNames?.length > 0 && (
        <div className="bg-cream-50 rounded-2xl p-6 md:p-8 shadow-soft">
          <h3 className="h-display text-lg md:text-xl text-maroon-900 mb-1">
            Başka Bir Şehirde Ara
          </h3>
          <p className="text-sm text-maroon-700/60 mb-4">
            Belki başka bir şehirde {category.labelPlural.toLowerCase()} bulabilirsin.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onCityChange('')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !cityName
                  ? 'bg-terra-500 text-cream-50'
                  : 'bg-cream-100 text-maroon-800 hover:bg-cream-200'
              }`}
            >
              Tümü
            </button>
            {cityNames.map(c => (
              <button
                key={c}
                onClick={() => onCityChange(c)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  cityName === c
                    ? 'bg-terra-500 text-cream-50'
                    : 'bg-cream-100 text-maroon-800 hover:bg-cream-200'
                }`}
              >
                <MapPin size={12} />
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
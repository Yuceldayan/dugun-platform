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
    cityId:   '',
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
      <div className="container-x px-4 sm:px-6 py-20 text-center">
        <p className="eyebrow eyebrow-center mb-3">404</p>
        <h1 className="h-display text-3xl md:text-4xl text-ink mb-6">Kategori bulunamadı</h1>
        <p className="text-stone-600 mb-8 max-w-md mx-auto">
          Aradığın kategori mevcut değil. Aşağıdan birini seçebilirsin.
        </p>
        <div className="flex flex-wrap gap-2 justify-center max-w-2xl mx-auto">
          {CATEGORIES.map(c => (
            <button
              key={c.type}
              onClick={() => navigate(`/kategori/${c.slug}`)}
              className="pill"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const otherCategories = CATEGORIES.filter(c => c.type !== category.type);
  const hasFilters = Boolean(filters.cityName || filters.minPrice || filters.maxPrice);

  return (
    <div className="bg-cream-50 min-h-[calc(100vh-5rem)]">

      {/* ─── Editorial light hero ─── */}
      <section className="relative bg-cream-100 border-b border-stone-200 overflow-hidden">
        <div className="absolute inset-0 bg-radial-warm opacity-70 pointer-events-none" />
        <div className="container-x px-4 sm:px-6 lg:px-12 py-10 md:py-16 relative">

          <nav className="flex items-center gap-1.5 text-sm text-stone-500 mb-6">
            <Link to="/" className="hover:text-rose-600 transition-colors">Ana Sayfa</Link>
            <ChevronRight size={14} className="text-stone-300" />
            <span className="text-ink font-medium">{category.labelPlural}</span>
          </nav>

          <div className="grid md:grid-cols-[1fr_auto] gap-6 md:gap-10 items-end">
            <div className="max-w-3xl min-w-0">
              <p className="eyebrow mb-3">
                <MapPin size={12} />
                {filters.cityName || 'Türkiye geneli'}
              </p>
              <h1 className="h-display text-display-md lg:text-display-lg text-ink leading-[1.05] mb-3 text-balance">
                {filters.cityName && <span>{filters.cityName} </span>}
                <span className="display-italic text-rose-600">{category.labelPlural}</span>
              </h1>
              <p className="text-base md:text-lg text-stone-600 max-w-2xl text-pretty">
                {category.description}. WhatsApp&apos;tan doğrudan iletişime geç — komisyonsuz, aracısız.
              </p>
            </div>

            {!loading && (
              <div className="hidden md:block shrink-0 text-right">
                <p className="font-display text-5xl text-ink leading-none tabular-nums">
                  {pageInfo.totalElements}
                </p>
                <p className="text-xs uppercase tracking-widest-2 font-semibold text-stone-500 mt-2">
                  Hizmet
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── Content ─── */}
      <section className="container-x px-4 sm:px-6 lg:px-12 py-8 md:py-12">

        {/* Mobile result counter — FilterPanel kendi FAB'ını gösteriyor */}
        <div className="lg:hidden mb-5">
          <p className="text-sm text-stone-600">
            <span className="font-semibold text-ink tabular-nums">{pageInfo.totalElements}</span>
            {' sonuç'}
            {hasFilters && (
              <>
                {' · '}
                <button
                  onClick={() => setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' })}
                  className="text-rose-600 font-semibold hover:text-rose-700 transition-colors"
                >
                  Filtreleri Temizle
                </button>
              </>
            )}
          </p>
        </div>

        <div className="grid lg:grid-cols-[260px_1fr] gap-6 lg:gap-10 xl:gap-12">

          {/* FilterPanel kendi mobil drawer + FAB'ını yönetiyor; lg+ ise sticky sidebar */}
          <div className="hidden lg:block">
            <FilterPanel
              filters={filters}
              onChange={(f) => { setFilters(f); setCurrentPage(0); }}
              onReset={() => {
                setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' });
                setCurrentPage(0);
              }}
              totalResults={pageInfo.totalElements}
            />
          </div>
          {/* Mobil — FilterPanel sadece FAB + drawer için, görünür konteyner yok */}
          <div className="lg:hidden">
            <FilterPanel
              filters={filters}
              onChange={(f) => { setFilters(f); setCurrentPage(0); }}
              onReset={() => {
                setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' });
                setCurrentPage(0);
              }}
              totalResults={pageInfo.totalElements}
            />
          </div>

          {/* List */}
          <div className="min-w-0">
            {loading ? (
              <div className="py-24 flex justify-center"><LoadingSpinner /></div>
            ) : error ? (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-800 text-center">
                {error}
              </div>
            ) : businesses.length === 0 ? (
              <EmptyState
                category={category}
                cityName={filters.cityName}
                hasFilters={hasFilters}
                onClearFilters={() => setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' })}
                otherCategories={otherCategories}
                cityNames={cityNames}
                onCityChange={(c) => setFilters(f => ({ ...f, cityName: c }))}
              />
            ) : (
              <>
                <div className="hidden lg:flex items-center justify-between mb-6 pb-4 border-b border-stone-200">
                  <p className="text-sm text-stone-600">
                    <span className="font-semibold text-ink tabular-nums">{pageInfo.totalElements}</span> hizmet listeleniyor
                  </p>
                  {hasFilters && (
                    <button
                      onClick={() => setFilters({ cityName: '', cityId: '', minPrice: '', maxPrice: '' })}
                      className="text-xs font-semibold uppercase tracking-wider text-rose-600 hover:text-rose-700 transition-colors"
                    >
                      Filtreleri Temizle
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
                  {businesses.map(b => (
                    <div key={b.id} className="min-w-0">
                      <BusinessCard business={b} />
                    </div>
                  ))}
                </div>

                {pageInfo.totalPages > 1 && (
                  <Pagination
                    current={currentPage}
                    total={pageInfo.totalPages}
                    onChange={setCurrentPage}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function Pagination({ current, total, onChange }) {
  const pages = [];
  if (total <= 7) {
    for (let i = 0; i < total; i++) pages.push(i);
  } else {
    pages.push(0);
    if (current > 2) pages.push('…');
    for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) pages.push(i);
    if (current < total - 3) pages.push('…');
    pages.push(total - 1);
  }

  return (
    <div className="flex items-center justify-center gap-1.5 mt-12 md:mt-16">
      <button
        disabled={current === 0}
        onClick={() => onChange(Math.max(0, current - 1))}
        className="w-10 h-10 rounded-lg flex items-center justify-center text-stone-700 hover:bg-cream-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        aria-label="Önceki sayfa"
      >
        <ChevronLeft size={18} />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`dot-${i}`} className="w-8 text-center text-stone-400">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`w-10 h-10 rounded-lg font-semibold text-sm transition-all ${
              p === current
                ? 'bg-ink text-cream-50 shadow-soft'
                : 'text-stone-700 hover:bg-cream-100'
            }`}
          >
            {p + 1}
          </button>
        )
      )}
      <button
        disabled={current >= total - 1}
        onClick={() => onChange(current + 1)}
        className="w-10 h-10 rounded-lg flex items-center justify-center text-stone-700 hover:bg-cream-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        aria-label="Sonraki sayfa"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function EmptyState({ category, cityName, hasFilters, onClearFilters, otherCategories, cityNames, onCityChange }) {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-8 md:p-12 text-center">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center">
          <Search size={24} className="text-rose-500" strokeWidth={1.75} />
        </div>

        <h2 className="h-display text-2xl md:text-3xl text-ink mb-3 text-balance">
          {hasFilters
            ? 'Bu kriterlere uygun sonuç yok'
            : `${cityName ? cityName + ' için ' : ''}${category.labelPlural.toLowerCase()} yakında!`}
        </h2>
        <p className="text-stone-600 max-w-md mx-auto mb-7 text-pretty">
          {hasFilters
            ? 'Filtreleri biraz gevşetince eşleşen işletmeleri bulabilirsin. Ya da tüm sonuçları gör.'
            : 'Bu kategoride henüz işletme yayınlanmadı. İlk olanlardan biri ol — ücretsiz işletme ekle.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {hasFilters ? (
            <button onClick={onClearFilters} className="btn-primary">
              Filtreleri Temizle
            </button>
          ) : (
            <Link to="/isletme-ekle" className="btn-primary">
              <Sparkles size={16} /> İşletmeni Ekle
            </Link>
          )}
          <Link to="/" className="btn-secondary">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 md:p-8">
        <p className="eyebrow mb-4">Diğer Kategoriler</p>
        <div className="flex flex-wrap gap-2">
          {otherCategories.map(c => (
            <Link
              key={c.type}
              to={`/kategori/${c.slug}${cityName ? `?cityName=${encodeURIComponent(cityName)}` : ''}`}
              className="pill"
            >
              {c.labelPlural}
            </Link>
          ))}
        </div>
      </div>

      {cityNames?.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 md:p-8">
          <p className="eyebrow mb-4">Şehir Değiştir</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onCityChange('')}
              className={`pill ${!cityName ? 'pill-active' : ''}`}
            >
              Tümü
            </button>
            {cityNames.map(c => (
              <button
                key={c}
                onClick={() => onCityChange(c)}
                className={`pill ${cityName === c ? 'pill-active' : ''}`}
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
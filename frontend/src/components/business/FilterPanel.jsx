import { useState } from 'react';
import { Filter, X } from 'lucide-react';
import { useCities } from '../../store/CityContext';

export default function FilterPanel({ filters, onChange, onReset, totalResults }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cities } = useCities();

  // Tüm şehirler (distinct name)
  const cityNames = [...new Set(cities.map(c => c.name))];
  const districts = filters.cityName
    ? cities.filter(c => c.name === filters.cityName)
    : [];

  const updateFilter = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = filters.cityId || filters.minPrice || filters.maxPrice;

  return (
    <>
      {/* Mobile filter button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-30 flex items-center gap-2 px-5 py-3 bg-terra-500 hover:bg-terra-600 text-cream-50 font-semibold rounded-full shadow-card-hover transition-colors"
      >
        <Filter size={18} />
        Filtrele
        {hasActiveFilters && <span className="ml-1 w-2 h-2 bg-saffron-400 rounded-full" />}
      </button>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-maroon-900/40 backdrop-blur-sm z-40 animate-fade-in"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Filter panel */}
      <aside className={`
        bg-cream-50 lg:bg-transparent rounded-t-3xl lg:rounded-none p-6 lg:p-0
        fixed bottom-0 left-0 right-0 lg:relative
        max-h-[85vh] lg:max-h-none overflow-y-auto
        z-50 lg:z-0
        transition-transform duration-300
        ${mobileOpen ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'}
      `}>
        {/* Mobile header */}
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <h3 className="font-display text-xl text-maroon-900">Filtreler</h3>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 text-maroon-700 hover:bg-cream-200 rounded-lg"
          >
            <X size={22} />
          </button>
        </div>

        {/* Sticky inner card on desktop */}
        <div className="lg:bg-cream-50 lg:rounded-2xl lg:p-6 lg:shadow-soft lg:sticky lg:top-24">
          <div className="hidden lg:flex items-center justify-between mb-5">
            <h3 className="font-display text-lg text-maroon-900">Filtreler</h3>
            {hasActiveFilters && (
              <button
                onClick={() => { onReset(); }}
                className="text-xs font-medium text-terra-600 hover:text-terra-700 transition-colors"
              >
                Temizle
              </button>
            )}
          </div>

          {/* Şehir */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-maroon-900 mb-2">Şehir</label>
            <select
              value={filters.cityName || ''}
              onChange={(e) => updateFilter('cityName', e.target.value)}
              className="input-field"
            >
              <option value="">Tüm Şehirler</option>
              {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* İlçe */}
          {filters.cityName && districts.length > 1 && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-maroon-900 mb-2">İlçe</label>
              <select
                value={filters.cityId || ''}
                onChange={(e) => updateFilter('cityId', e.target.value)}
                className="input-field"
              >
                <option value="">Tüm İlçeler</option>
                {districts.map(d => (
                  <option key={d.id} value={d.id}>{d.district}</option>
                ))}
              </select>
            </div>
          )}

          {/* Fiyat aralığı */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-maroon-900 mb-2">Fiyat Aralığı (₺)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="input-field text-sm"
                min="0"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="input-field text-sm"
                min="0"
              />
            </div>
          </div>

          {/* Reset & Apply */}
          <div className="flex gap-2 lg:flex-col">
            {hasActiveFilters && (
              <button
                onClick={() => { onReset(); }}
                className="btn-secondary flex-1 lg:hidden"
              >
                Temizle
              </button>
            )}
            <button
              onClick={() => setMobileOpen(false)}
              className="btn-primary flex-1 lg:hidden"
            >
              {totalResults != null ? `${totalResults} sonucu göster` : 'Uygula'}
            </button>
          </div>

          {/* Result counter desktop */}
          {totalResults != null && (
            <p className="hidden lg:block text-sm text-maroon-700/60 mt-4 pt-4 border-t border-cream-200">
              <span className="font-semibold text-terra-600">{totalResults}</span> sonuç bulundu
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

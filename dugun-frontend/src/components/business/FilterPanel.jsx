import { useState, useEffect } from 'react';
import { Filter, X } from 'lucide-react';
import { useCities } from '../../store/CityContext';

export default function FilterPanel({ filters, onChange, onReset, totalResults }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cities } = useCities();

  // Body scroll lock for drawer
  useEffect(() => {
    if (mobileOpen) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [mobileOpen]);

  const cityNames = [...new Set(cities.map(c => c.name))];
  const districts = filters.cityName ? cities.filter(c => c.name === filters.cityName) : [];

  const updateFilter = (key, value) => onChange({ ...filters, [key]: value });
  const hasActiveFilters = Boolean(filters.cityName || filters.cityId || filters.minPrice || filters.maxPrice);

  return (
    <>
      {/* ─── Mobile FAB ─── */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-30
                   flex items-center gap-2 px-5 py-3
                   bg-rose-500 hover:bg-rose-600 text-cream-50 font-semibold rounded-full
                   shadow-card-hover hover:shadow-lift transition-colors"
        aria-label="Filtreleri aç"
      >
        <Filter size={17} />
        Filtrele
        {hasActiveFilters && (
          <span className="ml-1 w-2 h-2 bg-gold-400 rounded-full ring-2 ring-rose-500" />
        )}
      </button>

      {/* ─── Mobile drawer overlay ─── */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-ink/40 backdrop-blur-sm z-40 animate-fade-in"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      {/* ─── Panel — fixed bottom-sheet on mobile, relative on lg+ ─── */}
      <aside
        className={`
          bg-cream-50 lg:bg-transparent rounded-t-3xl lg:rounded-none
          fixed bottom-0 left-0 right-0 lg:relative
          max-h-[85vh] lg:max-h-none overflow-y-auto
          z-50 lg:z-0
          transition-transform duration-300 ease-out
          ${mobileOpen ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'}
        `}
        role="dialog"
        aria-label="Filtreler"
      >
        {/* Mobile drag handle + header */}
        <div className="lg:hidden">
          <div className="pt-2 pb-1 flex justify-center">
            <span className="w-10 h-1 bg-stone-300 rounded-full" />
          </div>
          <div className="flex items-center justify-between px-5 pb-4 border-b border-stone-200">
            <h3 className="font-display text-xl text-ink">Filtreler</h3>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 -mr-2 text-stone-500 hover:text-ink hover:bg-cream-100 rounded-lg transition-colors"
              aria-label="Kapat"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Inner card — desktop styling */}
        <div className="lg:bg-white lg:rounded-2xl lg:p-6 lg:border lg:border-stone-200 lg:shadow-soft p-5 lg:sticky lg:top-24">

          {/* Desktop header */}
          <div className="hidden lg:flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Filter size={15} className="text-rose-500" strokeWidth={2.25} />
              <h3 className="font-display text-lg text-ink">Filtreler</h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={onReset}
                className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 hover:text-rose-700 transition-colors"
              >
                Temizle
              </button>
            )}
          </div>

          {/* Form */}
          <div className="space-y-5">
            <Field label="Şehir">
              <select
                value={filters.cityName || ''}
                onChange={(e) => updateFilter('cityName', e.target.value)}
                className="input-field text-sm"
              >
                <option value="">Tüm Şehirler</option>
                {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>

            {filters.cityName && districts.length > 1 && (
              <Field label="İlçe">
                <select
                  value={filters.cityId || ''}
                  onChange={(e) => updateFilter('cityId', e.target.value)}
                  className="input-field text-sm"
                >
                  <option value="">Tüm İlçeler</option>
                  {districts.map(d => (
                    <option key={d.id} value={d.id}>{d.district}</option>
                  ))}
                </select>
              </Field>
            )}

            <Field label="Fiyat Aralığı (₺)">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number" min="0" placeholder="Min"
                  value={filters.minPrice || ''}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  className="input-field text-sm"
                />
                <input
                  type="number" min="0" placeholder="Max"
                  value={filters.maxPrice || ''}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  className="input-field text-sm"
                />
              </div>
            </Field>
          </div>

          {/* Mobile actions */}
          <div className="lg:hidden flex gap-2 mt-6 pb-safe">
            {hasActiveFilters && (
              <button onClick={onReset} className="btn-secondary flex-1">
                Temizle
              </button>
            )}
            <button onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
              {totalResults != null ? `${totalResults} sonucu göster` : 'Uygula'}
            </button>
          </div>

          {/* Desktop result counter */}
          {totalResults != null && (
            <p className="hidden lg:block text-sm text-stone-500 mt-5 pt-5 border-t border-stone-200">
              <span className="font-semibold text-ink tabular-nums">{totalResults}</span> sonuç bulundu
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink mb-1.5">{label}</label>
      {children}
    </div>
  );
}
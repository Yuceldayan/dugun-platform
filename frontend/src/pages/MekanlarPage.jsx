/**
 * MekanlarPage — Arama & Listeleme Sayfası
 * Sol sidebar filtreler + Sağ mekan grid/list
 * Pagination, sort, view toggle
 */
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mekanService } from '../../services/api';
import MekanKart from '../../components/business/MekanKart';
import { useDebounce } from '../../hooks/useFetch';
import './MekanlarPage.css';

const ILLER = [
  'İstanbul','Ankara','İzmir','Bursa','Antalya','Adana','Konya','Gaziantep',
  'Kocaeli','Mersin','Samsun','Manisa','Kayseri','Denizli','Sakarya',
  'Muğla','Eskişehir','Trabzon','Balıkesir','Tekirdağ','Aydın',
];

const MEKAN_TIPLERI = [
  { value: 'balo-salonu', label: '🏛️ Balo Salonu' },
  { value: 'kir-dugunu',  label: '🌿 Kır Düğünü' },
  { value: 'otel',        label: '🏨 Otel & Resort' },
  { value: 'villa',       label: '🏡 Villa & Köşk' },
  { value: 'tarihi',      label: '🏰 Tarihi Mekan' },
  { value: 'deniz',       label: '⛵ Deniz Kenarı' },
];

const OZELLIKLER = [
  { value: 'otopark',      label: '🅿️ Otopark' },
  { value: 'valet',        label: '🚗 Vale' },
  { value: 'sigara-alani', label: '🚬 Sigara Alanı' },
  { value: 'engelli',      label: '♿ Engelli Erişimi' },
  { value: 'havuz',        label: '🏊 Havuz' },
  { value: 'bahce',        label: '🌳 Bahçe' },
  { value: 'wifi',         label: '📶 Wi-Fi' },
  { value: 'cocuk-alani',  label: '🧒 Çocuk Alanı' },
];

const SIRALA_SECENEKLERI = [
  { value: 'puan-desc',   label: '⭐ En Yüksek Puan' },
  { value: 'fiyat-asc',   label: '💰 En Düşük Fiyat' },
  { value: 'fiyat-desc',  label: '💎 En Yüksek Fiyat' },
  { value: 'yeni',        label: '🆕 En Yeni' },
  { value: 'populer',     label: '🔥 En Popüler' },
];

/* Mock data — backend bağlanınca kaldırılacak */
const MOCK_DATA = {
  icerik: [
    { id:1, ad:'Grand Balo Salonu', il:'İstanbul', ilce:'Beşiktaş', tip:'Balo Salonu', kapasite:500, basFiyat:150000, ortalamaPuan:4.8, yorumSayisi:127, oneCikan:true, kisaAciklama:'Boğaz manzaralı 500 kişilik lüks balo salonu.', fotograflar:['https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80'] },
    { id:2, ad:'Doğa Kır Bahçesi', il:'Bursa', ilce:'Mudanya', tip:'Kır Düğünü', kapasite:300, basFiyat:85000, ortalamaPuan:4.9, yorumSayisi:89, oneCikan:false, kisaAciklama:'Doğanın kalbinde büyülü bir düğün deneyimi.', fotograflar:['https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80'] },
    { id:3, ad:'Bodrum Terrace Hotel', il:'Muğla', ilce:'Bodrum', tip:'Otel', kapasite:200, basFiyat:220000, ortalamaPuan:4.7, yorumSayisi:63, oneCikan:true, kisaAciklama:'Deniz manzaralı teras ve lüks konaklama.', fotograflar:['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80'] },
    { id:4, ad:'Çırağan Palace', il:'İstanbul', ilce:'Beşiktaş', tip:'Otel', kapasite:800, basFiyat:450000, ortalamaPuan:5.0, yorumSayisi:214, oneCikan:true, kisaAciklama:'Osmanlı mirasını yaşatan ihtişamlı saray oteli.', fotograflar:['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80'] },
    { id:5, ad:'Yeşil Vadi Villa', il:'Antalya', ilce:'Kemer', tip:'Villa', kapasite:100, basFiyat:65000, ortalamaPuan:4.6, yorumSayisi:41, oneCikan:false, kisaAciklama:'Dağ manzaralı özel villa ve havuzlu bahçe.', fotograflar:['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80'] },
    { id:6, ad:'Tarihi Konak', il:'İzmir', ilce:'Urla', tip:'Tarihi', kapasite:150, basFiyat:95000, ortalamaPuan:4.8, yorumSayisi:78, oneCikan:false, kisaAciklama:'19. yüzyıldan kalma restore edilmiş konak.', fotograflar:['https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600&q=80'] },
  ],
  toplamSayfa: 5,
  toplamEleman: 28,
  mevcutSayfa: 0,
};

export default function MekanlarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState('grid'); // 'grid' | 'list'
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile sidebar
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  // Filtre state
  const [filters, setFilters] = useState({
    il: searchParams.get('il') || '',
    ilce: searchParams.get('ilce') || '',
    tip: searchParams.get('tip') || '',
    minKapasite: searchParams.get('minKapasite') || '',
    maxKapasite: searchParams.get('maxKapasite') || '',
    minFiyat: searchParams.get('minFiyat') || '',
    maxFiyat: searchParams.get('maxFiyat') || '',
    ozellikler: searchParams.getAll('ozellikler') || [],
    siralama: searchParams.get('siralama') || 'puan-desc',
    sayfa: Number(searchParams.get('sayfa') || 0),
    boyut: 9,
  });

  const debouncedFiyatMin = useDebounce(filters.minFiyat, 600);
  const debouncedFiyatMax = useDebounce(filters.maxFiyat, 600);

  const fetchMekanlar = useCallback(async (f) => {
    setLoading(true);
    try {
      const data = await mekanService.getMekanlar(f);
      setResult(data);
    } catch {
      setResult(MOCK_DATA); // fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const f = { ...filters, minFiyat: debouncedFiyatMin, maxFiyat: debouncedFiyatMax };
    fetchMekanlar(f);
    // URL'yi güncelle
    const params = {};
    Object.entries(f).forEach(([k, v]) => {
      if (v !== '' && v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0)) {
        params[k] = v;
      }
    });
    setSearchParams(params, { replace: true });
  }, [filters.il, filters.ilce, filters.tip, filters.minKapasite, filters.maxKapasite,
      debouncedFiyatMin, debouncedFiyatMax, filters.ozellikler, filters.siralama, filters.sayfa]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, sayfa: 0 }));
  };

  const toggleOzellik = (value) => {
    setFilters(prev => {
      const cur = prev.ozellikler;
      const next = cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value];
      return { ...prev, ozellikler: next, sayfa: 0 };
    });
  };

  const clearFilters = () => {
    setFilters({
      il:'', ilce:'', tip:'', minKapasite:'', maxKapasite:'',
      minFiyat:'', maxFiyat:'', ozellikler:[], siralama:'puan-desc', sayfa:0, boyut:9,
    });
  };

  const activeFilterCount = [
    filters.il, filters.ilce, filters.tip, filters.minKapasite, filters.minFiyat
  ].filter(Boolean).length + filters.ozellikler.length;

  const data = result || MOCK_DATA;
  const mekanlar = data.icerik || [];
  const toplamSayfa = data.toplamSayfa || 1;
  const toplamEleman = data.toplamEleman || 0;

  return (
    <div className="mekanlar-page">

      {/* TOP BAR */}
      <div className="mekanlar-topbar">
        <div className="container mekanlar-topbar__inner">
          <div className="mekanlar-topbar__info">
            <h1 className="mekanlar-topbar__title">
              {filters.il ? `${filters.il} Düğün Mekanları` : 'Tüm Düğün Mekanları'}
            </h1>
            <span className="mekanlar-topbar__count">
              {loading ? '...' : `${toplamEleman} mekan bulundu`}
            </span>
          </div>

          <div className="mekanlar-topbar__controls">
            <select
              id="siralama-select"
              className="form-select mekanlar-sort"
              value={filters.siralama}
              onChange={e => updateFilter('siralama', e.target.value)}
              aria-label="Sıralama"
            >
              {SIRALA_SECENEKLERI.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>

            <div className="view-toggle" role="group" aria-label="Görünüm seçimi">
              <button
                id="grid-view-btn"
                className={`view-toggle__btn ${view === 'grid' ? 'view-toggle__btn--active' : ''}`}
                onClick={() => setView('grid')}
                aria-label="Izgara görünümü"
                aria-pressed={view === 'grid'}
              >⊞</button>
              <button
                id="list-view-btn"
                className={`view-toggle__btn ${view === 'list' ? 'view-toggle__btn--active' : ''}`}
                onClick={() => setView('list')}
                aria-label="Liste görünümü"
                aria-pressed={view === 'list'}
              >≡</button>
            </div>

            <button
              className={`btn btn--ghost btn--sm mekanlar-filter-toggle ${activeFilterCount > 0 ? 'mekanlar-filter-toggle--active' : ''}`}
              onClick={() => setSidebarOpen(v => !v)}
              aria-label="Filtreleri aç"
            >
              ⚙ Filtrele {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className="container mekanlar-layout">

        {/* SIDEBAR FİLTRELER */}
        <aside
          className={`mekanlar-sidebar ${sidebarOpen ? 'mekanlar-sidebar--open' : ''}`}
          aria-label="Filtreler"
        >
          <div className="sidebar-header">
            <h2 className="sidebar-title">Filtreler</h2>
            {activeFilterCount > 0 && (
              <button className="sidebar-clear" onClick={clearFilters}>Temizle ({activeFilterCount})</button>
            )}
          </div>

          {/* İl */}
          <div className="filter-group">
            <label htmlFor="filter-il" className="filter-label">📍 İl</label>
            <select
              id="filter-il"
              className="form-select"
              value={filters.il}
              onChange={e => updateFilter('il', e.target.value)}
            >
              <option value="">Tüm İller</option>
              {ILLER.map(il => <option key={il} value={il}>{il}</option>)}
            </select>
          </div>

          {/* Mekan Tipi */}
          <div className="filter-group">
            <span className="filter-label">🏛️ Mekan Tipi</span>
            <div className="filter-check-list">
              {MEKAN_TIPLERI.map(t => (
                <label key={t.value} className="filter-check">
                  <input
                    type="radio"
                    name="tip"
                    value={t.value}
                    checked={filters.tip === t.value}
                    onChange={() => updateFilter('tip', filters.tip === t.value ? '' : t.value)}
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Kapasite */}
          <div className="filter-group">
            <span className="filter-label">👥 Kapasite (Kişi)</span>
            <div className="filter-range">
              <input
                type="number"
                className="form-input"
                placeholder="Min"
                value={filters.minKapasite}
                onChange={e => updateFilter('minKapasite', e.target.value)}
                min="0"
                aria-label="Minimum kapasite"
              />
              <span className="filter-range__sep">—</span>
              <input
                type="number"
                className="form-input"
                placeholder="Max"
                value={filters.maxKapasite}
                onChange={e => updateFilter('maxKapasite', e.target.value)}
                min="0"
                aria-label="Maksimum kapasite"
              />
            </div>
          </div>

          {/* Fiyat */}
          <div className="filter-group">
            <span className="filter-label">💰 Fiyat Aralığı (₺)</span>
            <div className="filter-range">
              <input
                type="number"
                className="form-input"
                placeholder="Min ₺"
                value={filters.minFiyat}
                onChange={e => updateFilter('minFiyat', e.target.value)}
                min="0"
                aria-label="Minimum fiyat"
              />
              <span className="filter-range__sep">—</span>
              <input
                type="number"
                className="form-input"
                placeholder="Max ₺"
                value={filters.maxFiyat}
                onChange={e => updateFilter('maxFiyat', e.target.value)}
                min="0"
                aria-label="Maksimum fiyat"
              />
            </div>
          </div>

          {/* Özellikler */}
          <div className="filter-group">
            <span className="filter-label">✅ Özellikler</span>
            <div className="filter-check-list">
              {OZELLIKLER.map(o => (
                <label key={o.value} className="filter-check">
                  <input
                    type="checkbox"
                    checked={filters.ozellikler.includes(o.value)}
                    onChange={() => toggleOzellik(o.value)}
                  />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Mobile uygula */}
          <button
            className="btn btn--primary btn--full"
            style={{ marginTop: 8 }}
            onClick={() => setSidebarOpen(false)}
          >
            Filtreleri Uygula
          </button>
        </aside>

        {/* OVERLAY — mobile sidebar */}
        {sidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
        )}

        {/* MEKAN LİSTESİ */}
        <div className="mekanlar-content">
          {loading ? (
            <div className={`mekanlar-grid-wrap ${view === 'list' ? 'mekanlar-grid-wrap--list' : ''}`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: view === 'list' ? 160 : 360, borderRadius: 'var(--radius-lg)' }} />
              ))}
            </div>
          ) : mekanlar.length === 0 ? (
            <div className="mekanlar-empty">
              <div className="mekanlar-empty__icon" aria-hidden="true">🔍</div>
              <h3>Sonuç Bulunamadı</h3>
              <p>Arama kriterlerinize uygun mekan bulunamadı. Filtreleri değiştirmeyi deneyin.</p>
              <button className="btn btn--outline" onClick={clearFilters}>Filtreleri Temizle</button>
            </div>
          ) : (
            <div className={`mekanlar-grid-wrap ${view === 'list' ? 'mekanlar-grid-wrap--list' : ''}`}>
              {mekanlar.map(mekan => (
                <MekanKart
                  key={mekan.id}
                  mekan={mekan}
                  view={view}
                />
              ))}
            </div>
          )}

          {/* PAGİNATION */}
          {!loading && toplamSayfa > 1 && (
            <nav className="pagination" aria-label="Sayfalama">
              <button
                id="prev-page-btn"
                className="pagination__btn"
                disabled={filters.sayfa === 0}
                onClick={() => setFilters(p => ({ ...p, sayfa: p.sayfa - 1 }))}
                aria-label="Önceki sayfa"
              >
                ← Önceki
              </button>

              <div className="pagination__pages">
                {Array.from({ length: Math.min(toplamSayfa, 7) }).map((_, i) => {
                  const pageNum = i;
                  return (
                    <button
                      key={pageNum}
                      className={`pagination__page ${filters.sayfa === pageNum ? 'pagination__page--active' : ''}`}
                      onClick={() => setFilters(p => ({ ...p, sayfa: pageNum }))}
                      aria-label={`Sayfa ${pageNum + 1}`}
                      aria-current={filters.sayfa === pageNum ? 'page' : undefined}
                    >
                      {pageNum + 1}
                    </button>
                  );
                })}
                {toplamSayfa > 7 && <span className="pagination__ellipsis">...</span>}
              </div>

              <button
                id="next-page-btn"
                className="pagination__btn"
                disabled={filters.sayfa >= toplamSayfa - 1}
                onClick={() => setFilters(p => ({ ...p, sayfa: p.sayfa + 1 }))}
                aria-label="Sonraki sayfa"
              >
                Sonraki →
              </button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Anasayfa — Hero section, arama çubuğu, öne çıkan mekanlar, yorumlar
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mekanService } from '../../services/api';
import MekanKart from '../../components/business/MekanKart';
import './HomePage.css';

/* İl listesi (backend /api/il-ilce dan da çekilebilir) */
const ILLER = [
  'İstanbul','Ankara','İzmir','Bursa','Antalya','Adana','Konya','Gaziantep',
  'Şanlıurfa','Kocaeli','Mersin','Diyarbakır','Hatay','Manisa','Kayseri',
  'Samsun','Balıkesir','Kahramanmaraş','Van','Aydın','Tekirdağ','Denizli',
  'Sakarya','Muğla','Eskişehir','Trabzon'
];

const MEKAN_TIPLERI = [
  { value: '', label: 'Tüm Mekan Tipleri' },
  { value: 'balo-salonu', label: '🏛️ Balo Salonu' },
  { value: 'kir-dugunu', label: '🌿 Kır Düğünü' },
  { value: 'otel', label: '🏨 Otel & Resort' },
  { value: 'villa', label: '🏡 Villa & Köşk' },
  { value: 'tarihi', label: '🏰 Tarihi Mekan' },
  { value: 'deniz', label: '⛵ Deniz Kenarı' },
];

const YORUMLAR = [
  {
    id: 1, ad: 'Selin & Murat', mekan: 'Grand Balo Salonu, İstanbul',
    yorum: 'Hayalimizden bile güzeldi. Mekan ekibi son derece profesyoneldi ve her detaya dikkat etti. Misafirlerimiz hâlâ konuşuyor!',
    puan: 5, tarih: 'Nisan 2025',
  },
  {
    id: 2, ad: 'Zeynep & Can', mekan: 'Doğa Kır Bahçesi, Bursa',
    yorum: 'Kır düğününü Düğün Platformu sayesinde bulduk. Fiyat-kalite dengesi mükemmeldi. Rezervasyon süreci çok kolaydı.',
    puan: 5, tarih: 'Mart 2025',
  },
  {
    id: 3, ad: 'Elif & Burak', mekan: 'Bodrum Terrace Hotel, Muğla',
    yorum: 'Deniz manzaralı düğünümüz inanılmaz güzeldi. Platforma filtreleme özelliği sayesinde tam aradığımızı bulduk.',
    puan: 5, tarih: 'Mayıs 2025',
  },
];

const STATS = [
  { value: '2.500+', label: 'Kayıtlı Mekan', icon: '🏛️' },
  { value: '50.000+', label: 'Mutlu Çift', icon: '💍' },
  { value: '81', label: 'İlde Hizmet', icon: '🗺️' },
  { value: '4.8/5', label: 'Ortalama Puan', icon: '⭐' },
];

export default function HomePage() {
  const navigate = useNavigate();

  // Arama formu state
  const [searchForm, setSearchForm] = useState({
    il: '', ilce: '', tip: '', minKapasite: ''
  });

  // Öne çıkan mekanlar
  const [oneCikanlar, setOneCikanlar] = useState([]);
  const [oneCikanLoading, setOneCikanLoading] = useState(true);

  // Aktif yorum index (slider)
  const [yorumIndex, setYorumIndex] = useState(0);

  useEffect(() => {
    mekanService.getOneCikanlar()
      .then(data => setOneCikanlar(data || []))
      .catch(() => setOneCikanlar([]))
      .finally(() => setOneCikanLoading(false));
  }, []);

  // Yorum otomatik slider
  useEffect(() => {
    const timer = setInterval(() => {
      setYorumIndex(i => (i + 1) % YORUMLAR.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(searchForm).forEach(([k, v]) => { if (v) params.set(k, v); });
    navigate(`/mekanlar?${params.toString()}`);
  };

  const handleChange = (e) => {
    setSearchForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="home">

      {/* ============ HERO SECTION ============ */}
      <section className="hero" aria-label="Ana tanıtım bölümü">
        <div className="hero__bg" aria-hidden="true">
          <div className="hero__bg-gradient" />
          <div className="hero__orb hero__orb--1" />
          <div className="hero__orb hero__orb--2" />
          <div className="hero__orb hero__orb--3" />
        </div>

        <div className="hero__content container">
          <div className="hero__badge animate-fade-in-up">
            <span>💍</span>
            <span>Türkiye'nin #1 Düğün Mekan Platformu</span>
          </div>

          <h1 className="hero__title animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Hayalinizdeki Düğünü
            <br />
            <span className="hero__title-accent">Birlikte Bulalım</span>
          </h1>

          <p className="hero__subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            2.500'den fazla özenle seçilmiş mekan arasından,
            bütçenize ve hayallerinize en uygun düğün mekânını keşfedin.
          </p>

          {/* ARAMA FORMU */}
          <form
            id="ana-arama-formu"
            className="hero__search animate-fade-in-up"
            onSubmit={handleSearch}
            style={{ animationDelay: '0.3s' }}
            role="search"
            aria-label="Mekan arama formu"
          >
            <div className="hero__search-grid">
              <div className="hero__search-field">
                <label htmlFor="search-il" className="hero__search-label">📍 İl</label>
                <select
                  id="search-il"
                  name="il"
                  className="form-select hero__search-input"
                  value={searchForm.il}
                  onChange={handleChange}
                >
                  <option value="">Tüm İller</option>
                  {ILLER.map(il => (
                    <option key={il} value={il}>{il}</option>
                  ))}
                </select>
              </div>

              <div className="hero__search-divider" aria-hidden="true" />

              <div className="hero__search-field">
                <label htmlFor="search-tip" className="hero__search-label">🏛️ Mekan Tipi</label>
                <select
                  id="search-tip"
                  name="tip"
                  className="form-select hero__search-input"
                  value={searchForm.tip}
                  onChange={handleChange}
                >
                  {MEKAN_TIPLERI.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="hero__search-divider" aria-hidden="true" />

              <div className="hero__search-field">
                <label htmlFor="search-kapasite" className="hero__search-label">👥 Min. Kapasite</label>
                <input
                  id="search-kapasite"
                  type="number"
                  name="minKapasite"
                  className="form-input hero__search-input"
                  placeholder="Kişi sayısı..."
                  value={searchForm.minKapasite}
                  onChange={handleChange}
                  min="1"
                  max="5000"
                />
              </div>

              <button
                type="submit"
                id="arama-btn"
                className="btn btn--gold hero__search-btn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                Mekan Ara
              </button>
            </div>
          </form>

          <div className="hero__tags animate-fade-in-up" style={{ animationDelay: '0.4s' }} aria-label="Popüler kategoriler">
            <span className="hero__tags-label">Popüler:</span>
            {MEKAN_TIPLERI.slice(1).map(t => (
              <button
                key={t.value}
                className="hero__tag"
                onClick={() => navigate(`/mekanlar?tip=${t.value}`)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============ STATS ============ */}
      <section className="stats" aria-label="Platform istatistikleri">
        <div className="container">
          <div className="stats__grid">
            {STATS.map((s, i) => (
              <div key={i} className="stats__item animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="stats__icon" aria-hidden="true">{s.icon}</span>
                <div className="stats__value">{s.value}</div>
                <div className="stats__label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ÖNE ÇIKAN MEKANLAR ============ */}
      <section className="one-cikanlar" aria-label="Öne çıkan mekanlar">
        <div className="container">
          <div className="section-header">
            <div className="section-header__tag badge badge--primary">✨ Seçilmiş Mekanlar</div>
            <h2 className="section-header__title">Öne Çıkan Düğün Mekânları</h2>
            <p className="section-header__subtitle">
              Editörlerimiz tarafından özenle seçilen, en yüksek puanlı ve en çok tercih edilen mekanlar
            </p>
          </div>

          {oneCikanLoading ? (
            <div className="mekanlar-grid">
              {[1,2,3].map(i => (
                <div key={i} className="skeleton" style={{ height: 380, borderRadius: 'var(--radius-lg)' }} />
              ))}
            </div>
          ) : oneCikanlar.length > 0 ? (
            <div className="mekanlar-grid">
              {oneCikanlar.map(mekan => (
                <MekanKart key={mekan.id} mekan={mekan} />
              ))}
            </div>
          ) : (
            /* Mock cards when backend not running */
            <div className="mekanlar-grid">
              {MOCK_MEKANLAR.map(mekan => (
                <MekanKart key={mekan.id} mekan={mekan} />
              ))}
            </div>
          )}

          <div className="text-center" style={{ marginTop: 48 }}>
            <button
              id="tum-mekanlar-btn"
              className="btn btn--outline btn--lg"
              onClick={() => navigate('/mekanlar')}
            >
              Tüm Mekanları Gör →
            </button>
          </div>
        </div>
      </section>

      {/* ============ NASIL ÇALIŞIR ============ */}
      <section className="nasil-calisir" aria-label="Platform nasıl çalışır">
        <div className="container">
          <div className="section-header">
            <div className="section-header__tag badge badge--gold">⚡ Kolayca Başlayın</div>
            <h2 className="section-header__title">3 Adımda Düğün Mekanınızı Bulun</h2>
          </div>
          <div className="adimlar-grid">
            {[
              { num: '01', icon: '🔍', title: 'Arayın & Filtreleyin', desc: 'İl, mekan tipi, kapasite ve bütçenize göre yüzlerce mekan arasından kolayca filtreleme yapın.' },
              { num: '02', icon: '❤️', title: 'İnceleyin & Favorileyin', desc: 'Mekan detay sayfasını, fotoğraf galerisini ve gerçek kullanıcı yorumlarını inceleyin. Beğendiklerinizi favoriteleyin.' },
              { num: '03', icon: '📅', title: 'İletişime Geçin', desc: 'Doğrudan iletişim formu veya rezervasyon talebi göndererek mekan sahibiyle anında irtibata geçin.' },
            ].map((adim, i) => (
              <div key={i} className="adim-kart animate-fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="adim-kart__num" aria-hidden="true">{adim.num}</div>
                <div className="adim-kart__icon" aria-hidden="true">{adim.icon}</div>
                <h3 className="adim-kart__title">{adim.title}</h3>
                <p className="adim-kart__desc">{adim.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ KATEGORİLER ============ */}
      <section className="kategoriler" aria-label="Mekan kategorileri">
        <div className="container">
          <div className="section-header">
            <h2 className="section-header__title">Mekan Kategorilerine Göz Atın</h2>
          </div>
          <div className="kategoriler-grid">
            {MEKAN_TIPLERI.slice(1).map((tip, i) => (
              <button
                key={tip.value}
                id={`kategori-${tip.value}`}
                className="kategori-kart"
                onClick={() => navigate(`/mekanlar?tip=${tip.value}`)}
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <span className="kategori-kart__icon" aria-hidden="true">{tip.label.split(' ')[0]}</span>
                <span className="kategori-kart__label">{tip.label.split(' ').slice(1).join(' ')}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============ YORUMLAR ============ */}
      <section className="yorumlar-section" aria-label="Kullanıcı yorumları">
        <div className="container">
          <div className="section-header">
            <div className="section-header__tag badge badge--primary">💬 Mutlu Çiftler</div>
            <h2 className="section-header__title">Onlar Hayallerini Gerçeğe Çevirdi</h2>
          </div>

          <div className="yorumlar-slider">
            <div className="yorum-kart glass-card">
              <div className="yorum-kart__stars" aria-label="5 yıldız puan">
                {'⭐'.repeat(YORUMLAR[yorumIndex].puan)}
              </div>
              <blockquote className="yorum-kart__text">
                "{YORUMLAR[yorumIndex].yorum}"
              </blockquote>
              <div className="yorum-kart__meta">
                <div className="yorum-kart__avatar" aria-hidden="true">
                  {YORUMLAR[yorumIndex].ad[0]}
                </div>
                <div>
                  <div className="yorum-kart__ad">{YORUMLAR[yorumIndex].ad}</div>
                  <div className="yorum-kart__mekan">{YORUMLAR[yorumIndex].mekan} · {YORUMLAR[yorumIndex].tarih}</div>
                </div>
              </div>
            </div>

            <div className="yorumlar-dots" role="tablist" aria-label="Yorum navigasyonu">
              {YORUMLAR.map((_, i) => (
                <button
                  key={i}
                  className={`yorumlar-dot ${i === yorumIndex ? 'yorumlar-dot--active' : ''}`}
                  onClick={() => setYorumIndex(i)}
                  role="tab"
                  aria-selected={i === yorumIndex}
                  aria-label={`${i + 1}. yorum`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ CTA — MEKAN SAHİBİ ============ */}
      <section className="cta-section" aria-label="Mekan sahibi çağrı">
        <div className="container--narrow">
          <div className="cta-kart glass-card">
            <div className="cta-kart__content">
              <span className="cta-kart__emoji" aria-hidden="true">🏢</span>
              <div>
                <h2 className="cta-kart__title">Mekan Sahibi misiniz?</h2>
                <p className="cta-kart__desc">
                  Düğün mekanınızı binlerce çifte ücretsiz tanıtın. Platformumuza kayıt olun,
                  mekanınızı listeleyin ve rezervasyon taleplerini kolayca yönetin.
                </p>
              </div>
            </div>
            <div className="cta-kart__actions">
              <button
                id="mekan-listele-btn"
                className="btn btn--gold btn--lg"
                onClick={() => window.location.href = '/vendor/dashboard'}
              >
                Mekanımı Listele →
              </button>
              <button className="btn btn--ghost btn--lg">Daha Fazla Bilgi</button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

/* Mock veriler — backend bağlanınca kaldırılacak */
const MOCK_MEKANLAR = [
  {
    id: 1, ad: 'Grand Balo Salonu', il: 'İstanbul', ilce: 'Beşiktaş',
    tip: 'Balo Salonu', kapasite: 500, basFiyat: 150000,
    ortalamaPuan: 4.8, yorumSayisi: 127, oneCikan: true,
    kisaAciklama: 'Boğaz manzaralı, 500 kişilik lüks balo salonu.',
    fotograflar: ['https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80'],
  },
  {
    id: 2, ad: 'Doğa Kır Bahçesi', il: 'Bursa', ilce: 'Mudanya',
    tip: 'Kır Düğünü', kapasite: 300, basFiyat: 85000,
    ortalamaPuan: 4.9, yorumSayisi: 89, oneCikan: true,
    kisaAciklama: 'Doğanın kalbinde, yeşil bahçede büyülü bir düğün deneyimi.',
    fotograflar: ['https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80'],
  },
  {
    id: 3, ad: 'Bodrum Terrace Hotel', il: 'Muğla', ilce: 'Bodrum',
    tip: 'Otel', kapasite: 200, basFiyat: 220000,
    ortalamaPuan: 4.7, yorumSayisi: 63, oneCikan: true,
    kisaAciklama: 'Deniz manzaralı teras, Ege rüzgarı ve lüks konaklama.',
    fotograflar: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80'],
  },
];

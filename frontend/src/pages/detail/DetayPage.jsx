/**
 * DetayPage — Mekan Detay Sayfası
 * Galeri, özellikler, fiyatlandırma tablosu, yorumlar, rezervasyon formu
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mekanService, yorumService } from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import { rezervasyonSchema, isFutureDate } from '../../utils/validation';
import RezervasyonModal from '../../components/business/RezervasyonModal';
import './DetayPage.css';

const MOCK_MEKAN = {
  id: 1, ad: 'Grand Balo Salonu', il: 'İstanbul', ilce: 'Beşiktaş',
  tip: 'Balo Salonu', kapasite: 500, basFiyat: 150000, maxFiyat: 350000,
  ortalamaPuan: 4.8, yorumSayisi: 127,
  telefon: '0212 123 45 67', email: 'info@grandbalo.com', website: 'https://grandbalo.com',
  aciklama: `İstanbul Boğazı\'nın muhteşem manzarasına karşı, 500 kişilik kapasitesiyle şehrin en prestijli düğün mekanlarından biri olan Grand Balo Salonu, hayalinizdeki düğünü gerçeğe dönüştürmek için tüm detayları düşünmüş.

Modern mimarisi ve zarif dekorasyonu ile dikkat çeken salonumuz, profesyonel ekibimiz eşliğinde en özel günlerinize ev sahipliği yapmaktadır.`,
  fotograflar: [
    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=85',
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=85',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=85',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=85',
    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&q=85',
  ],
  ozellikler: ['otopark', 'valet', 'wifi', 'engelli', 'bahce', 'havuz'],
  paketler: [
    { ad: 'Temel Paket', fiyat: 150000, kisi: 200, icerik: ['Salon kiralama', 'Temel dekorasyon', 'Ses sistemi'] },
    { ad: 'Standart Paket', fiyat: 220000, kisi: 350, icerik: ['Salon kiralama', 'Premium dekorasyon', 'Ses & Işık sistemi', 'Gelin odası'] },
    { ad: 'Lüks Paket', fiyat: 350000, kisi: 500, icerik: ['Salon kiralama', 'Lüks dekorasyon', 'Tam ses & ışık', 'Gelin & Damat odası', 'Kokteylder', 'Valet park'] },
  ],
  oneCikan: true,
};

const MOCK_YORUMLAR = [
  { id:1, adSoyad:'Selin K.', puan:5, yorum:'Mükemmel bir mekan! Ekip çok profesyoneldi.', tarih:'2025-04-15', avatarHarf:'S' },
  { id:2, adSoyad:'Murat B.', puan:5, yorum:'Hayalimizden de güzeldi. Kesinlikle tavsiye ediyorum.', tarih:'2025-03-22', avatarHarf:'M' },
  { id:3, adSoyad:'Zeynep A.', puan:4, yorum:'Çok güzel bir mekandı, fiyat biraz yüksek ama kalitesine değiyor.', tarih:'2025-02-10', avatarHarf:'Z' },
];

const OZELLIK_LABELS = {
  otopark: '🅿️ Otopark', valet: '🚗 Vale', 'sigara-alani': '🚬 Sigara Alanı',
  engelli: '♿ Engelli Erişimi', havuz: '🏊 Havuz', bahce: '🌳 Bahçe',
  wifi: '📶 Wi-Fi', 'cocuk-alani': '🧒 Çocuk Alanı',
};

export default function DetayPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [mekan, setMekan] = useState(null);
  const [yorumlar, setYorumlar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      mekanService.getMekan(id).catch(() => MOCK_MEKAN),
      yorumService.getYorumlar(id).catch(() => ({ icerik: MOCK_YORUMLAR })),
    ]).then(([m, y]) => {
      setMekan(m);
      setYorumlar(y?.icerik || MOCK_YORUMLAR);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  if (!mekan) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h2>Mekan bulunamadı.</h2>
      <button className="btn btn--primary" style={{ marginTop: 16 }} onClick={() => navigate('/mekanlar')}>
        Mekanlar'a Dön
      </button>
    </div>
  );

  const fotograflar = mekan.fotograflar?.length ? mekan.fotograflar : [MOCK_MEKAN.fotograflar[0]];

  return (
    <div className="detay-page">

      {/* BREADCRUMB */}
      <div className="detay-breadcrumb container">
        <button onClick={() => navigate(-1)} className="breadcrumb-back">← Geri</button>
        <span className="breadcrumb-sep">/</span>
        <button onClick={() => navigate('/mekanlar')} className="breadcrumb-link">Mekanlar</button>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">{mekan.ad}</span>
      </div>

      {/* GALERİ */}
      <div className="detay-galeri container">
        <div className="galeri-main" onClick={() => setGalleryOpen(true)} role="button" tabIndex={0} aria-label="Galeriyi büyüt">
          <img src={fotograflar[activeImg]} alt={`${mekan.ad} - fotoğraf ${activeImg + 1}`} className="galeri-main__img" />
          <div className="galeri-main__overlay">
            <span className="galeri-main__count">📷 {fotograflar.length} Fotoğraf</span>
          </div>
        </div>
        <div className="galeri-thumbs">
          {fotograflar.slice(0, 4).map((foto, i) => (
            <button
              key={i}
              className={`galeri-thumb ${activeImg === i ? 'galeri-thumb--active' : ''}`}
              onClick={() => setActiveImg(i)}
              aria-label={`Fotoğraf ${i + 1}`}
            >
              <img src={foto} alt={`Küçük resim ${i + 1}`} />
              {i === 3 && fotograflar.length > 4 && (
                <div className="galeri-thumb__more">+{fotograflar.length - 4}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ANA İÇERİK */}
      <div className="container detay-content">

        {/* SOL KOLON */}
        <div className="detay-main">

          {/* BAŞLIK */}
          <div className="detay-baslik">
            <div className="detay-baslik__meta">
              <span className="badge badge--primary">{mekan.tip}</span>
              {mekan.oneCikan && <span className="badge badge--gold">⭐ Öne Çıkan</span>}
            </div>
            <h1 className="detay-baslik__title">{mekan.ad}</h1>
            <div className="detay-baslik__info">
              <span>📍 {mekan.il}{mekan.ilce ? `, ${mekan.ilce}` : ''}</span>
              <span>👥 {mekan.kapasite} kişi kapasiteli</span>
              <div className="detay-baslik__puan">
                <span>⭐ {mekan.ortalamaPuan?.toFixed(1)}</span>
                <span className="text-muted">({mekan.yorumSayisi} yorum)</span>
              </div>
            </div>
          </div>

          {/* AÇIKLAMA */}
          <section className="detay-section">
            <h2 className="detay-section__title">Mekan Hakkında</h2>
            <p className="detay-section__text" style={{ whiteSpace: 'pre-line' }}>{mekan.aciklama}</p>
          </section>

          {/* ÖZELLİKLER */}
          <section className="detay-section">
            <h2 className="detay-section__title">Özellikler & Hizmetler</h2>
            <div className="ozellikler-grid">
              {mekan.ozellikler?.map(oz => (
                <div key={oz} className="ozellik-item">
                  <span>{OZELLIK_LABELS[oz] || oz}</span>
                </div>
              ))}
            </div>
          </section>

          {/* FİYATLANDIRMA PAKETLERİ */}
          <section className="detay-section">
            <h2 className="detay-section__title">Fiyatlandırma Paketleri</h2>
            <div className="paketler-grid">
              {(mekan.paketler || MOCK_MEKAN.paketler).map((paket, i) => (
                <div key={i} className={`paket-kart ${i === 1 ? 'paket-kart--featured' : ''}`}>
                  {i === 1 && <div className="paket-kart__badge">⭐ En Popüler</div>}
                  <div className="paket-kart__ad">{paket.ad}</div>
                  <div className="paket-kart__fiyat">
                    {new Intl.NumberFormat('tr-TR',{ style:'currency', currency:'TRY', maximumFractionDigits:0 }).format(paket.fiyat)}
                  </div>
                  <div className="paket-kart__kisi">
                    <span>👥</span> {paket.kisi} kişiye kadar
                  </div>
                  <ul className="paket-kart__icerik">
                    {paket.icerik.map((it, j) => (
                      <li key={j}><span aria-hidden="true">✓</span> {it}</li>
                    ))}
                  </ul>
                  <button
                    className={`btn btn--full ${i === 1 ? 'btn--gold' : 'btn--outline'}`}
                    onClick={() => isLoggedIn ? setShowModal(true) : navigate('/giris')}
                  >
                    Bu Paketi Seç
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* YORUMLAR */}
          <section className="detay-section">
            <div className="yorumlar-header">
              <h2 className="detay-section__title">Kullanıcı Yorumları</h2>
              <div className="yorumlar-ozet">
                <span className="yorumlar-ozet__puan">{mekan.ortalamaPuan?.toFixed(1)}</span>
                <div>
                  <div className="stars">{'⭐'.repeat(Math.round(mekan.ortalamaPuan || 5))}</div>
                  <span className="text-muted" style={{ fontSize: '0.8rem' }}>{mekan.yorumSayisi} değerlendirme</span>
                </div>
              </div>
            </div>

            <div className="yorumlar-liste">
              {yorumlar.map(yorum => (
                <div key={yorum.id} className="yorum-item glass-card">
                  <div className="yorum-item__header">
                    <div className="yorum-item__avatar" aria-hidden="true">{yorum.avatarHarf || yorum.adSoyad?.[0]}</div>
                    <div>
                      <div className="yorum-item__ad">{yorum.adSoyad}</div>
                      <div className="yorum-item__tarih">{new Date(yorum.tarih).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long' })}</div>
                    </div>
                    <div className="yorum-item__puan">{'⭐'.repeat(yorum.puan)}</div>
                  </div>
                  <p className="yorum-item__text">{yorum.yorum}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* SAĞ KOLON — Sticky CTA */}
        <aside className="detay-sidebar" aria-label="İletişim ve rezervasyon">
          <div className="detay-cta-kart glass-card">
            <div className="detay-cta-kart__fiyat">
              <span className="detay-cta-kart__fiyat-label">Başlangıç fiyatı</span>
              <span className="detay-cta-kart__fiyat-value">
                {new Intl.NumberFormat('tr-TR',{ style:'currency', currency:'TRY', maximumFractionDigits:0 }).format(mekan.basFiyat)}
              </span>
              <span className="detay-cta-kart__fiyat-note">kişi başı değil, etkinlik başına</span>
            </div>

            <button
              id="rezervasyon-yap-btn"
              className="btn btn--gold btn--full btn--lg"
              onClick={() => isLoggedIn ? setShowModal(true) : navigate('/giris', { state: { from: `/mekanlar/${id}` } })}
            >
              📅 Rezervasyon / İletişim
            </button>

            <div className="detay-cta-kart__divider divider"><span>veya</span></div>

            <a
              href={`tel:${mekan.telefon}`}
              className="btn btn--outline btn--full"
              id="ara-btn"
            >
              📞 Hemen Ara
            </a>

            <div className="detay-cta-kart__info">
              <div className="detay-cta-kart__info-item">
                <span>📍</span>
                <span>{mekan.il}, {mekan.ilce}</span>
              </div>
              <div className="detay-cta-kart__info-item">
                <span>👥</span>
                <span>Maks. {mekan.kapasite} kişi</span>
              </div>
              {mekan.telefon && (
                <div className="detay-cta-kart__info-item">
                  <span>📞</span>
                  <span>{mekan.telefon}</span>
                </div>
              )}
              {mekan.email && (
                <div className="detay-cta-kart__info-item">
                  <span>✉️</span>
                  <span style={{ wordBreak: 'break-all' }}>{mekan.email}</span>
                </div>
              )}
            </div>

            <p className="detay-cta-kart__note">
              ℹ️ Rezervasyon talebiniz mekan sahibine iletilecektir. 24 saat içinde geri dönüş sağlanacaktır.
            </p>
          </div>
        </aside>
      </div>

      {/* GALERİ MODAL */}
      {galleryOpen && (
        <div className="gallery-modal modal-overlay" onClick={() => setGalleryOpen(false)}>
          <div className="gallery-modal__inner" onClick={e => e.stopPropagation()}>
            <button className="modal__close" onClick={() => setGalleryOpen(false)} aria-label="Galeriyi kapat">×</button>
            <img src={fotograflar[activeImg]} alt={`${mekan.ad} büyük galeri`} className="gallery-modal__img" />
            <div className="gallery-modal__nav">
              <button
                onClick={() => setActiveImg(i => (i - 1 + fotograflar.length) % fotograflar.length)}
                className="gallery-modal__nav-btn"
                aria-label="Önceki fotoğraf"
              >←</button>
              <span>{activeImg + 1} / {fotograflar.length}</span>
              <button
                onClick={() => setActiveImg(i => (i + 1) % fotograflar.length)}
                className="gallery-modal__nav-btn"
                aria-label="Sonraki fotoğraf"
              >→</button>
            </div>
          </div>
        </div>
      )}

      {/* REZERVASYON MODAL */}
      {showModal && (
        <RezervasyonModal
          mekan={mekan}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

/**
 * VendorDashboard — Mekan/Firma Paneli
 * Mekanlarım, gelen talepler, istatistikler
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vendorService, rezervasyonService } from '../../services/api';
import MekanEkleForm from '../../components/business/MekanEkleForm';
import './VendorDashboard.css';

const MOCK_MEKANLAR = [
  { id:1, ad:'Grand Balo Salonu', il:'İstanbul', tip:'Balo Salonu', kapasite:500, aktif:true, onay:'ONAYLANDI', ortalamaPuan:4.8, goruntuleme:342 },
  { id:2, ad:'Kır Bahçe', il:'Ankara', tip:'Kır Düğünü', kapasite:200, aktif:true, onay:'BEKLEMEDE', ortalamaPuan:0, goruntuleme:0 },
];

const MOCK_TALEPLER = [
  { id:101, mekanAd:'Grand Balo Salonu', musteriAd:'Selin & Murat Koç', tarih:'2025-08-15', kisi:350, durum:'BEKLEMEDE', iletisimTipi:'REZERVASYON', telefon:'0532 123 45 67' },
  { id:102, mekanAd:'Grand Balo Salonu', musteriAd:'Zeynep Can', tarih:'2025-09-20', kisi:200, durum:'ONAYLANDI', iletisimTipi:'BILGI', telefon:'0505 987 65 43' },
  { id:103, mekanAd:'Kır Bahçe', musteriAd:'Elif Burak', tarih:'2025-07-10', kisi:150, durum:'BEKLEMEDE', iletisimTipi:'FIYAT', telefon:'0544 111 22 33' },
];

const DURUM_COLORS = {
  BEKLEMEDE: { bg: 'rgba(212,168,83,0.12)', color: '#e8c98a', border: 'rgba(212,168,83,0.3)', label: '⏳ Beklemede' },
  ONAYLANDI: { bg: 'rgba(91,186,143,0.12)', color: '#7dd3b0', border: 'rgba(91,186,143,0.3)', label: '✓ Onaylandı' },
  REDDEDILDI: { bg: 'rgba(224,82,82,0.1)', color: '#f08080', border: 'rgba(224,82,82,0.3)', label: '✗ Reddedildi' },
};

export default function VendorDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('mekanlar');
  const [mekanlar, setMekanlar] = useState(MOCK_MEKANLAR);
  const [talepler, setTalepler] = useState(MOCK_TALEPLER);

  useEffect(() => {
    vendorService.getMekanlarim().then(setMekanlar).catch(() => {});
    vendorService.getTaleplerim().then(d => setTalepler(d?.icerik || MOCK_TALEPLER)).catch(() => {});
  }, []);

  const handleTalepGuncelle = async (id, durum) => {
    try {
      await rezervasyonService.updateDurum(id, durum);
      setTalepler(prev => prev.map(t => t.id === id ? { ...t, durum } : t));
    } catch { /* toast */ }
  };

  const bekleyenSayisi = talepler.filter(t => t.durum === 'BEKLEMEDE').length;

  return (
    <div className="vendor-page">
      {/* SIDEBAR */}
      <aside className="vendor-sidebar" aria-label="Vendor navigasyon">
        <div className="vendor-sidebar__logo">
          <span>🏢</span>
          <div>
            <div className="vendor-sidebar__title">Mekan Paneli</div>
            <div className="vendor-sidebar__sub">Düğün Platformu</div>
          </div>
        </div>

        <nav>
          {[
            { icon: '🏛️', label: 'Mekanlarım', tab: 'mekanlar' },
            { icon: '📋', label: `Talepler ${bekleyenSayisi > 0 ? `(${bekleyenSayisi})` : ''}`, tab: 'talepler' },
            { icon: '📊', label: 'İstatistikler', tab: 'istatistik' },
            { icon: '➕', label: 'Yeni Mekan Ekle', tab: 'ekle' },
          ].map(item => (
            <button
              key={item.tab}
              className={`vendor-nav-btn ${activeTab === item.tab ? 'vendor-nav-btn--active' : ''}`}
              onClick={() => setActiveTab(item.tab)}
            >
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>

        <div className="vendor-sidebar__footer">
          <button className="vendor-nav-btn" onClick={() => navigate('/')}>
            <span>🏠</span> Siteye Dön
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="vendor-main">
        <div className="vendor-header">
          <h1 className="vendor-header__title">
            {activeTab === 'mekanlar' && '🏛️ Mekanlarım'}
            {activeTab === 'talepler' && '📋 Gelen Talepler'}
            {activeTab === 'istatistik' && '📊 İstatistikler'}
            {activeTab === 'ekle' && '➕ Yeni Mekan Ekle'}
          </h1>
        </div>

        <div className="vendor-content">

          {/* MEKANLARIM */}
          {activeTab === 'mekanlar' && (
            <div className="vendor-mekanlar">
              {mekanlar.map(mekan => (
                <div key={mekan.id} className="vendor-mekan-kart">
                  <div className="vendor-mekan-kart__header">
                    <div>
                      <h3 className="vendor-mekan-kart__ad">{mekan.ad}</h3>
                      <p className="vendor-mekan-kart__meta">📍 {mekan.il} · 👥 {mekan.kapasite} kişi · {mekan.tip}</p>
                    </div>
                    <div style={{ display:'flex', gap:8, flexShrink:0 }}>
                      <span className={`badge ${mekan.onay === 'ONAYLANDI' ? 'badge--success' : mekan.onay === 'BEKLEMEDE' ? 'badge--warning' : 'badge--error'}`}>
                        {mekan.onay === 'ONAYLANDI' ? '✓ Onaylı' : mekan.onay === 'BEKLEMEDE' ? '⏳ Onay Bekliyor' : '✗ Reddedildi'}
                      </span>
                      <span className={`badge ${mekan.aktif ? 'badge--success' : 'badge--error'}`}>
                        {mekan.aktif ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                  </div>

                  {mekan.onay === 'ONAYLANDI' && (
                    <div className="vendor-mekan-kart__stats">
                      <div className="vendor-mini-stat"><span>⭐</span><span>{mekan.ortalamaPuan > 0 ? mekan.ortalamaPuan.toFixed(1) : '—'}</span><span>Puan</span></div>
                      <div className="vendor-mini-stat"><span>👁️</span><span>{mekan.goruntuleme}</span><span>Görüntüleme</span></div>
                      <div className="vendor-mini-stat"><span>📋</span><span>{talepler.filter(t => t.mekanAd === mekan.ad).length}</span><span>Talep</span></div>
                    </div>
                  )}

                  <div className="vendor-mekan-kart__actions">
                    <button className="btn btn--ghost btn--sm" onClick={() => navigate(`/mekanlar/${mekan.id}`)}>👁️ Önizle</button>
                    <button className="btn btn--outline btn--sm">✏️ Düzenle</button>
                    <button className="btn btn--sm" style={{ background:'rgba(224,82,82,0.1)', color:'#f08080', border:'1px solid rgba(224,82,82,0.3)' }}>🗑️ Sil</button>
                  </div>
                </div>
              ))}

              <button className="vendor-add-btn" onClick={() => setActiveTab('ekle')}>
                <span>➕</span>
                <span>Yeni Mekan Ekle</span>
              </button>
            </div>
          )}

          {/* TALEPLER */}
          {activeTab === 'talepler' && (
            <div className="vendor-talepler">
              {talepler.map(talep => {
                const durumStyle = DURUM_COLORS[talep.durum] || DURUM_COLORS.BEKLEMEDE;
                return (
                  <div key={talep.id} className="talep-kart">
                    <div className="talep-kart__header">
                      <div>
                        <h3 className="talep-kart__musteri">{talep.musteriAd}</h3>
                        <p className="talep-kart__mekan">📍 {talep.mekanAd}</p>
                      </div>
                      <span className="badge" style={{ background: durumStyle.bg, color: durumStyle.color, border: `1px solid ${durumStyle.border}` }}>
                        {durumStyle.label}
                      </span>
                    </div>

                    <div className="talep-kart__detay">
                      <span>📅 {new Date(talep.tarih).toLocaleDateString('tr-TR')}</span>
                      <span>👥 {talep.kisi} kişi</span>
                      <span>📞 {talep.telefon}</span>
                      <span className="badge badge--primary" style={{ fontSize:'0.72rem' }}>{talep.iletisimTipi}</span>
                    </div>

                    {talep.durum === 'BEKLEMEDE' && (
                      <div className="talep-kart__actions">
                        <button className="btn btn--sm" style={{ background:'rgba(91,186,143,0.15)', color:'#7dd3b0', border:'1px solid rgba(91,186,143,0.3)' }} onClick={() => handleTalepGuncelle(talep.id, 'ONAYLANDI')}>✓ Onayla</button>
                        <button className="btn btn--sm" style={{ background:'rgba(224,82,82,0.1)', color:'#f08080', border:'1px solid rgba(224,82,82,0.3)' }} onClick={() => handleTalepGuncelle(talep.id, 'REDDEDILDI')}>✗ Reddet</button>
                        <a href={`tel:${talep.telefon}`} className="btn btn--ghost btn--sm">📞 Ara</a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* İSTATİSTİKLER */}
          {activeTab === 'istatistik' && (
            <div className="vendor-istatistik">
              <div className="vendor-stat-cards">
                {[
                  { icon:'👁️', label:'Bu Ay Görüntüleme', value:'342' },
                  { icon:'📋', label:'Toplam Talep', value:talepler.length },
                  { icon:'✓', label:'Onaylanan Talep', value: talepler.filter(t => t.durum === 'ONAYLANDI').length },
                  { icon:'⭐', label:'Ortalama Puan', value:'4.8' },
                ].map((s, i) => (
                  <div key={i} className="vendor-stat-kart">
                    <div className="vendor-stat-kart__icon">{s.icon}</div>
                    <div className="vendor-stat-kart__value">{s.value}</div>
                    <div className="vendor-stat-kart__label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* YENİ MEKAN EKLE */}
          {activeTab === 'ekle' && (
            <MekanEkleForm onComplete={() => setActiveTab('mekanlar')} />
          )}

        </div>
      </main>
    </div>
  );
}

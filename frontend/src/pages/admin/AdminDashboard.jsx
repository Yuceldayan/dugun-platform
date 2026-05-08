/**
 * AdminDashboard — Admin Paneli Ana Sayfası
 * İstatistik kartları, kullanıcılar tablosu, bekleyen onaylar
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { istatistikService, mekanService, kullaniciService } from '../../services/api';
import './AdminDashboard.css';

const MOCK_STATS = {
  toplamKullanici: 1247,
  toplamMekan: 312,
  toplamRezervasyonBuAy: 89,
  bekleyenOnay: 14,
  buAyGelir: 2840000,
};

const MOCK_BEKLEYENLER = [
  { id:10, ad:'Ankara Lüks Salon', il:'Ankara', tip:'Balo Salonu', sahip:'Ahmet Yıldız', tarih:'2025-05-05' },
  { id:11, ad:'İzmir Boğaz Villa', il:'İzmir', tip:'Villa', sahip:'Fatma Kaya', tarih:'2025-05-04' },
  { id:12, ad:'Antalya Beach Otel', il:'Antalya', tip:'Otel', sahip:'Mehmet Demir', tarih:'2025-05-03' },
];

const MOCK_KULLANICILAR = [
  { id:1, adSoyad:'Selin Koç', email:'selin@mail.com', rol:'KULLANICI', aktif:true, tarih:'2025-01-10' },
  { id:2, adSoyad:'Murat Başar', email:'murat@mail.com', rol:'VENDOR', aktif:true, tarih:'2025-02-14' },
  { id:3, adSoyad:'Zeynep Arı', email:'zeynep@mail.com', rol:'KULLANICI', aktif:false, tarih:'2025-03-01' },
  { id:4, adSoyad:'Can Demir', email:'can@mail.com', rol:'VENDOR', aktif:true, tarih:'2025-03-22' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(MOCK_STATS);
  const [bekleyenler, setBekleyenler] = useState(MOCK_BEKLEYENLER);
  const [kullanicilar, setKullanicilar] = useState(MOCK_KULLANICILAR);
  const [activeTab, setActiveTab] = useState('genel');

  useEffect(() => {
    istatistikService.getDashboard().then(setStats).catch(() => {});
    mekanService.getMekanlar({ durum: 'BEKLEMEDE', boyut: 10 }).then(d => setBekleyenler(d?.icerik || MOCK_BEKLEYENLER)).catch(() => {});
    kullaniciService.getAll({ boyut: 10 }).then(d => setKullanicilar(d?.icerik || MOCK_KULLANICILAR)).catch(() => {});
  }, []);

  const handleOnayla = async (id) => {
    try {
      await mekanService.onayla(id);
      setBekleyenler(prev => prev.filter(m => m.id !== id));
    } catch { /* toast */ }
  };

  const handleReddet = async (id) => {
    try {
      await mekanService.reddet(id, 'Uygun değil');
      setBekleyenler(prev => prev.filter(m => m.id !== id));
    } catch { /* toast */ }
  };

  const formatPara = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);

  const STAT_CARDS = [
    { icon: '👥', label: 'Toplam Kullanıcı', value: stats.toplamKullanici?.toLocaleString('tr-TR'), color: 'blue' },
    { icon: '🏛️', label: 'Aktif Mekan', value: stats.toplamMekan?.toLocaleString('tr-TR'), color: 'purple' },
    { icon: '📅', label: 'Bu Ay Rezervasyon', value: stats.toplamRezervasyonBuAy?.toLocaleString('tr-TR'), color: 'rose' },
    { icon: '⏳', label: 'Bekleyen Onay', value: stats.bekleyenOnay?.toLocaleString('tr-TR'), color: 'gold', alert: stats.bekleyenOnay > 0 },
  ];

  return (
    <div className="admin-page">
      {/* SIDEBAR */}
      <aside className="admin-sidebar" aria-label="Admin navigasyon">
        <div className="admin-sidebar__logo">
          <span>💍</span>
          <div>
            <div className="admin-sidebar__logo-title">Admin Panel</div>
            <div className="admin-sidebar__logo-sub">Düğün Platformu</div>
          </div>
        </div>

        <nav aria-label="Admin menü">
          {[
            { icon: '📊', label: 'Genel Bakış', tab: 'genel' },
            { icon: '🏛️', label: 'Mekanlar', tab: 'mekanlar' },
            { icon: '⏳', label: `Bekleyen Onaylar ${bekleyenler.length > 0 ? `(${bekleyenler.length})` : ''}`, tab: 'bekleyen' },
            { icon: '👥', label: 'Kullanıcılar', tab: 'kullanicilar' },
          ].map(item => (
            <button
              key={item.tab}
              className={`admin-nav-btn ${activeTab === item.tab ? 'admin-nav-btn--active' : ''}`}
              onClick={() => setActiveTab(item.tab)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <button className="admin-nav-btn" onClick={() => navigate('/')}>
            <span>🏠</span> Siteye Dön
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1 className="admin-header__title">
              {activeTab === 'genel' && 'Genel Bakış'}
              {activeTab === 'mekanlar' && 'Mekanlar'}
              {activeTab === 'bekleyen' && 'Bekleyen Onaylar'}
              {activeTab === 'kullanicilar' && 'Kullanıcılar'}
            </h1>
            <p className="admin-header__date">
              {new Date().toLocaleDateString('tr-TR', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
            </p>
          </div>
        </header>

        {/* GENEL BAKIŞ */}
        {activeTab === 'genel' && (
          <div className="admin-content">
            {/* STAT CARDS */}
            <div className="stat-cards">
              {STAT_CARDS.map((card, i) => (
                <div key={i} className={`stat-card stat-card--${card.color} ${card.alert ? 'stat-card--alert' : ''}`}>
                  <div className="stat-card__icon" aria-hidden="true">{card.icon}</div>
                  <div className="stat-card__value">{card.value}</div>
                  <div className="stat-card__label">{card.label}</div>
                  {card.alert && <div className="stat-card__pulse" aria-hidden="true" />}
                </div>
              ))}
            </div>

            {/* SON BEKLEYENLER */}
            <div className="admin-section">
              <div className="admin-section__header">
                <h2 className="admin-section__title">Son Onay Bekleyen Mekanlar</h2>
                <button className="btn btn--ghost btn--sm" onClick={() => setActiveTab('bekleyen')}>Tümünü Gör →</button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table" role="table" aria-label="Bekleyen mekanlar tablosu">
                  <thead>
                    <tr>
                      <th scope="col">Mekan Adı</th>
                      <th scope="col">Konum</th>
                      <th scope="col">Tür</th>
                      <th scope="col">Tarih</th>
                      <th scope="col">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bekleyenler.slice(0,5).map(mekan => (
                      <tr key={mekan.id}>
                        <td className="admin-table__name">{mekan.ad}</td>
                        <td>{mekan.il}</td>
                        <td><span className="badge badge--primary">{mekan.tip}</span></td>
                        <td className="admin-table__date">{new Date(mekan.tarih).toLocaleDateString('tr-TR')}</td>
                        <td>
                          <div style={{ display:'flex', gap:6 }}>
                            <button className="btn btn--sm" style={{ background:'rgba(91,186,143,0.15)', color:'#7dd3b0', border:'1px solid rgba(91,186,143,0.3)' }} onClick={() => handleOnayla(mekan.id)}>✓ Onayla</button>
                            <button className="btn btn--sm" style={{ background:'rgba(224,82,82,0.1)', color:'#f08080', border:'1px solid rgba(224,82,82,0.3)' }} onClick={() => handleReddet(mekan.id)}>✗ Reddet</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* KULLANICILAR */}
        {activeTab === 'kullanicilar' && (
          <div className="admin-content">
            <div className="admin-section">
              <div className="admin-section__header">
                <h2 className="admin-section__title">Kullanıcı Listesi</h2>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table" role="table" aria-label="Kullanıcılar tablosu">
                  <thead>
                    <tr>
                      <th scope="col">Ad Soyad</th>
                      <th scope="col">E-posta</th>
                      <th scope="col">Rol</th>
                      <th scope="col">Durum</th>
                      <th scope="col">Kayıt Tarihi</th>
                      <th scope="col">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kullanicilar.map(u => (
                      <tr key={u.id}>
                        <td className="admin-table__name">{u.adSoyad}</td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize:'0.85rem' }}>{u.email}</td>
                        <td><span className={`badge ${u.rol === 'ADMIN' ? 'badge--gold' : u.rol === 'VENDOR' ? 'badge--primary' : 'badge--success'}`}>{u.rol}</span></td>
                        <td>
                          <span className={`badge ${u.aktif ? 'badge--success' : 'badge--error'}`}>
                            {u.aktif ? '✓ Aktif' : '✗ Pasif'}
                          </span>
                        </td>
                        <td className="admin-table__date">{new Date(u.tarih).toLocaleDateString('tr-TR')}</td>
                        <td>
                          <button
                            className={`btn btn--sm ${u.aktif ? '' : ''}`}
                            style={{ fontSize:'0.75rem', padding:'5px 12px', background: u.aktif ? 'rgba(224,82,82,0.1)' : 'rgba(91,186,143,0.1)', color: u.aktif ? '#f08080' : '#7dd3b0', border: `1px solid ${u.aktif ? 'rgba(224,82,82,0.3)' : 'rgba(91,186,143,0.3)'}` }}
                          >
                            {u.aktif ? 'Devre Dışı' : 'Aktifleştir'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* BEKLEYEN ONAYLAR */}
        {activeTab === 'bekleyen' && (
          <div className="admin-content">
            <div className="admin-section">
              <h2 className="admin-section__title">Onay Bekleyen Mekanlar</h2>
              {bekleyenler.length === 0 ? (
                <div className="admin-empty">
                  <span style={{ fontSize:'2.5rem' }}>🎉</span>
                  <p>Tüm mekanlar incelendi! Bekleyen onay yok.</p>
                </div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table" role="table">
                    <thead>
                      <tr><th>Mekan</th><th>Konum</th><th>Tür</th><th>Sahip</th><th>Tarih</th><th>İşlem</th></tr>
                    </thead>
                    <tbody>
                      {bekleyenler.map(m => (
                        <tr key={m.id}>
                          <td className="admin-table__name">{m.ad}</td>
                          <td>{m.il}</td>
                          <td><span className="badge badge--primary">{m.tip}</span></td>
                          <td style={{ color:'var(--color-text-muted)', fontSize:'0.85rem' }}>{m.sahip}</td>
                          <td className="admin-table__date">{new Date(m.tarih).toLocaleDateString('tr-TR')}</td>
                          <td>
                            <div style={{ display:'flex', gap:6 }}>
                              <button className="btn btn--sm" style={{ background:'rgba(91,186,143,0.15)', color:'#7dd3b0', border:'1px solid rgba(91,186,143,0.3)' }} onClick={() => handleOnayla(m.id)}>✓ Onayla</button>
                              <button className="btn btn--sm" style={{ background:'rgba(224,82,82,0.1)', color:'#f08080', border:'1px solid rgba(224,82,82,0.3)' }} onClick={() => handleReddet(m.id)}>✗ Reddet</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

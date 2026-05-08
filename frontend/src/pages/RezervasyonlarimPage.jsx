/**
 * RezervasyonlarimPage — Kullanıcının rezervasyon geçmişi
 */
import { useState, useEffect } from 'react';
import { rezervasyonService } from '../services/api';

const MOCK_REZERVASYONLAR = [
  { id:1, mekanAd:'Grand Balo Salonu', mekanIl:'İstanbul', tarih:'2025-08-15', kisiSayisi:350, durum:'ONAYLANDI', olusturmaTarih:'2025-05-01', iletisimTipi:'REZERVASYON' },
  { id:2, mekanAd:'Doğa Kır Bahçesi', mekanIl:'Bursa', tarih:'2025-09-20', kisiSayisi:200, durum:'BEKLEMEDE', olusturmaTarih:'2025-05-03', iletisimTipi:'BILGI' },
];

const DURUM_STYLE = {
  BEKLEMEDE:  { bg:'rgba(212,168,83,0.1)',  color:'#e8c98a', border:'rgba(212,168,83,0.3)', label:'⏳ Beklemede' },
  ONAYLANDI:  { bg:'rgba(91,186,143,0.1)',  color:'#7dd3b0', border:'rgba(91,186,143,0.3)', label:'✓ Onaylandı' },
  REDDEDILDI: { bg:'rgba(224,82,82,0.1)',   color:'#f08080', border:'rgba(224,82,82,0.3)', label:'✗ Reddedildi' },
  IPTAL:      { bg:'rgba(106,90,114,0.15)', color:'var(--color-text-dim)', border:'rgba(106,90,114,0.3)', label:'⊘ İptal Edildi' },
};

export default function RezervasyonlarimPage() {
  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    rezervasyonService.getBenim()
      .then(data => setRezervasyonlar(data || MOCK_REZERVASYONLAR))
      .catch(() => setRezervasyonlar(MOCK_REZERVASYONLAR))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 80, maxWidth: 900 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--color-text)', marginBottom: 8 }}>
          📅 Rezervasyonlarım
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }}>Taleplerinizin durumunu buradan takip edebilirsiniz.</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1,2].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-lg)' }} />)}
        </div>
      ) : rezervasyonlar.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: '3rem' }}>📋</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-text)' }}>Henüz rezervasyon yok</h2>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 380 }}>
            Bir mekanın detay sayfasına giderek rezervasyon veya bilgi talebi oluşturabilirsiniz.
          </p>
          <a href="/mekanlar" className="btn btn--primary" style={{ marginTop: 8 }}>Mekanları Keşfet</a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {rezervasyonlar.map(r => {
            const s = DURUM_STYLE[r.durum] || DURUM_STYLE.BEKLEMEDE;
            return (
              <div key={r.id} className="glass-card" style={{ padding: 24, display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)' }}>
                      {r.mekanAd}
                    </span>
                    <span className="badge badge--primary" style={{ fontSize: '0.7rem' }}>{r.iletisimTipi}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                    <span>📍 {r.mekanIl}</span>
                    <span>📅 {new Date(r.tarih).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })}</span>
                    <span>👥 {r.kisiSayisi} kişi</span>
                    <span style={{ color: 'var(--color-text-dim)', fontSize: '0.75rem' }}>
                      Talep: {new Date(r.olusturmaTarih).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                  <span style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {s.label}
                  </span>
                  <a href={`/mekanlar/${r.mekanId || 1}`} className="btn btn--ghost btn--sm">Mekanı Gör</a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

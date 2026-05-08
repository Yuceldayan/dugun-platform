/**
 * FavorilerPage — Kullanıcının favori mekanları
 */
import { useState, useEffect } from 'react';
import { favoriService } from '../services/api';
import MekanKart from '../components/business/MekanKart';

const MOCK_FAVORILER = [
  { id:1, ad:'Grand Balo Salonu', il:'İstanbul', ilce:'Beşiktaş', tip:'Balo Salonu', kapasite:500, basFiyat:150000, ortalamaPuan:4.8, yorumSayisi:127, oneCikan:true, kisaAciklama:'Boğaz manzaralı 500 kişilik lüks balo salonu.', fotograflar:['https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80'] },
  { id:3, ad:'Bodrum Terrace Hotel', il:'Muğla', ilce:'Bodrum', tip:'Otel', kapasite:200, basFiyat:220000, ortalamaPuan:4.7, yorumSayisi:63, oneCikan:true, kisaAciklama:'Deniz manzaralı teras ve lüks konaklama.', fotograflar:['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80'] },
];

export default function FavorilerPage() {
  const [favoriler, setFavoriler] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    favoriService.getFavoriler()
      .then(data => setFavoriler(data || MOCK_FAVORILER))
      .catch(() => setFavoriler(MOCK_FAVORILER))
      .finally(() => setLoading(false));
  }, []);

  const handleFavoriChange = () => {
    favoriService.getFavoriler().then(setFavoriler).catch(() => {});
  };

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--color-text)', marginBottom: 8 }}>
          ❤️ Favorilerim
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          {loading ? '...' : `${favoriler.length} favori mekan`}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 360, borderRadius: 'var(--radius-lg)' }} />)}
        </div>
      ) : favoriler.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: '3rem' }}>💔</div>
          <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-text)' }}>Henüz favori mekan yok</h2>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 400 }}>
            Mekanları incelerken ❤️ butonuna tıklayarak favorilerinize ekleyebilirsiniz.
          </p>
          <a href="/mekanlar" className="btn btn--primary" style={{ marginTop: 8 }}>Mekanları Keşfet</a>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {favoriler.map(mekan => (
            <MekanKart key={mekan.id} mekan={mekan} isFavori={true} onFavoriChange={handleFavoriChange} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * MekanKart — Arama ve listeleme sayfasındaki mekan kartı
 * Props: mekan, onFavori, isFavori
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { favoriService } from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import Image from '../ui/Image';
import './MekanKart.css';

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80';

export default function MekanKart({ mekan, isFavori = false, onFavoriChange }) {
  const { isLoggedIn } = useAuth();
  const [favori, setFavori] = useState(isFavori);
  const [favoriLoading, setFavoriLoading] = useState(false);

  const handleFavori = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      window.location.href = '/giris';
      return;
    }
    if (favoriLoading) return;
    setFavoriLoading(true);
    try {
      if (favori) {
        await favoriService.cikar(mekan.id);
        setFavori(false);
      } else {
        await favoriService.ekle(mekan.id);
        setFavori(true);
      }
      onFavoriChange?.();
    } catch {
      /* toast ile göster */
    } finally {
      setFavoriLoading(false);
    }
  };

  const ilkFoto = mekan.fotograflar?.[0] || PLACEHOLDER_IMG;
  const puan = mekan.ortalamaPuan?.toFixed(1) || '–';
  const yorumSayisi = mekan.yorumSayisi || 0;

  const formatFiyat = (fiyat) => {
    if (!fiyat) return 'Fiyat Sorun';
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(fiyat);
  };

  return (
    <article className="mekan-kart" aria-label={`${mekan.ad} mekan kartı`}>
      <Link to={`/mekanlar/${mekan.id}`} className="mekan-kart__link">
        {/* IMAGE */}
        <div className="mekan-kart__img-wrap">
          <Image
            src={ilkFoto}
            alt={`${mekan.ad} fotoğrafı`}
          />
          {/* BADGES */}
          <div className="mekan-kart__badges">
            {mekan.oneCikan && (
              <span className="badge badge--gold">⭐ Öne Çıkan</span>
            )}
            <span className="badge badge--primary">{mekan.tip || 'Mekan'}</span>
          </div>
          {/* FAVORİ BUTTON */}
          <button
            id={`favori-btn-${mekan.id}`}
            className={`mekan-kart__favori ${favori ? 'mekan-kart__favori--active' : ''}`}
            onClick={handleFavori}
            disabled={favoriLoading}
            aria-label={favori ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            aria-pressed={favori}
          >
            {favori ? '❤️' : '🤍'}
          </button>
        </div>

        {/* CONTENT */}
        <div className="mekan-kart__body">
          <div className="mekan-kart__location">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--color-primary)" aria-hidden="true">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            <span>{mekan.il}{mekan.ilce ? `, ${mekan.ilce}` : ''}</span>
          </div>

          <h3 className="mekan-kart__name">{mekan.ad}</h3>
          <p className="mekan-kart__desc">{mekan.kisaAciklama || mekan.aciklama?.slice(0, 80) + '...'}</p>

          <div className="mekan-kart__meta">
            <div className="mekan-kart__rating" aria-label={`Puan: ${puan}, ${yorumSayisi} yorum`}>
              <span className="mekan-kart__star" aria-hidden="true">⭐</span>
              <span className="mekan-kart__puan">{puan}</span>
              <span className="mekan-kart__yorum-sayisi">({yorumSayisi})</span>
            </div>
            <div className="mekan-kart__kapasite" aria-label={`Kapasite: ${mekan.kapasite} kişi`}>
              <span aria-hidden="true">👥</span>
              <span>{mekan.kapasite} kişi</span>
            </div>
          </div>

          <div className="mekan-kart__footer">
            <div className="mekan-kart__fiyat">
              <span className="mekan-kart__fiyat-label">başlangıç fiyatı</span>
              <span className="mekan-kart__fiyat-value">{formatFiyat(mekan.basFiyat)}</span>
            </div>
            <span className="mekan-kart__cta">İncele →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

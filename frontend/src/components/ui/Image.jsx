/**
 * Image.jsx — Performanslı Görsel Bileşeni
 * Lazy loading, skeleton placeholder ve hata yönetimi içerir.
 */
import { useState, useEffect, useRef } from 'react';
import './Image.css';

export default function Image({ src, alt, className, style, ...props }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef(null);

  // Intersection Observer ile viewport'a girdiğinde yükleme (Alternatif olarak loading="lazy" de kullanılıyor)
  useEffect(() => {
    if (!imgRef.current) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        // İlgili işlemler (örneğin src'yi state'e atama) eklenebilir, 
        // ancak modern tarayıcılarda loading="lazy" yeterlidir.
        observer.disconnect();
      }
    }, { rootMargin: '50px' });

    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, []);

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => {
    setHasError(true);
    setIsLoaded(true); // Hataya düşse de loading iskeletini kaldır
  };

  return (
    <div className={`lazy-image-wrapper ${className || ''}`} style={style}>
      {/* Skeleton / Placeholder */}
      {!isLoaded && !hasError && (
        <div className="lazy-image-skeleton" aria-hidden="true" />
      )}

      {/* Gerçek Görsel */}
      {!hasError ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt || 'Görsel'}
          className={`lazy-image-img ${isLoaded ? 'lazy-image-img--loaded' : ''}`}
          loading="lazy"
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      ) : (
        /* Hata Durumunda Fallback */
        <div className="lazy-image-error">
          <span aria-hidden="true">🖼️</span>
          <span className="lazy-image-error-text">Görsel yüklenemedi</span>
        </div>
      )}
    </div>
  );
}

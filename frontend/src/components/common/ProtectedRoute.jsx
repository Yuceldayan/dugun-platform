/**
 * ProtectedRoute — Rol tabanlı güvenli rota
 * Giriş yapılmamışsa /giris'e, yetersiz rolde /403'e yönlendirir
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

export function ProtectedRoute({ children, requiredRole }) {
  const { isLoggedIn, isAdmin, isVendor, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexDirection: 'column', gap: 16
      }}>
        <div className="spinner" />
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Yükleniyor...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/giris" state={{ from: location.pathname }} replace />;
  }

  if (requiredRole === 'ADMIN' && !isAdmin) {
    return <Navigate to="/403" replace />;
  }

  if (requiredRole === 'VENDOR' && !isVendor) {
    return <Navigate to="/403" replace />;
  }

  return children;
}

/** 403 Sayfası */
export function ForbiddenPage() {
  return (
    <div style={{
      minHeight: '70vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16, textAlign: 'center'
    }}>
      <div style={{ fontSize: '4rem' }}>🚫</div>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--color-text)' }}>
        Erişim Reddedildi
      </h1>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: 400 }}>
        Bu sayfayı görüntülemek için gerekli yetkiye sahip değilsiniz.
      </p>
      <a href="/" className="btn btn--primary" style={{ marginTop: 8 }}>Ana Sayfaya Dön</a>
    </div>
  );
}

/** 404 Sayfası */
export function NotFoundPage() {
  return (
    <div style={{
      minHeight: '70vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16, textAlign: 'center', padding: '0 24px'
    }}>
      <div style={{ fontSize: '5rem', animation: 'float 3s ease-in-out infinite' }}>💍</div>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', color: 'var(--color-text)' }}>
        404 — Sayfa Bulunamadı
      </h1>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: 440, lineHeight: 1.7 }}>
        Aradığınız sayfa taşınmış veya silinmiş olabilir. Ana sayfaya dönerek arama yapabilirsiniz.
      </p>
      <a href="/" className="btn btn--primary btn--lg" style={{ marginTop: 8 }}>Ana Sayfaya Dön</a>
    </div>
  );
}

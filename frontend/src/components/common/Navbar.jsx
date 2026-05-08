/**
 * Navbar — Global navigasyon çubuğu
 * Responsive, glassmorphism, auth durumuna göre dinamik
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { isLoggedIn, user, isAdmin, isVendor, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Rota değişince menüyü kapat
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} role="navigation" aria-label="Ana navigasyon">
      <div className="navbar__inner container">
        {/* LOGO */}
        <Link to="/" className="navbar__logo" aria-label="Düğün Platformu Ana Sayfa">
          <span className="navbar__logo-icon">💍</span>
          <div className="navbar__logo-text">
            <span className="navbar__logo-title">Düğün</span>
            <span className="navbar__logo-sub">Platformu</span>
          </div>
        </Link>

        {/* CENTER LINKS — Desktop */}
        <ul className="navbar__links" role="list">
          <li><Link to="/mekanlar" className="navbar__link">Mekanlar</Link></li>
          <li><Link to="/mekanlar?tip=balo-salonu" className="navbar__link">Balo Salonu</Link></li>
          <li><Link to="/mekanlar?tip=kir-dugunu" className="navbar__link">Kır Düğünü</Link></li>
          <li><Link to="/mekanlar?tip=otel" className="navbar__link">Otel & Resort</Link></li>
        </ul>

        {/* RIGHT AREA */}
        <div className="navbar__actions">
          {isLoggedIn ? (
            <div className="navbar__profile">
              <button
                id="profile-menu-btn"
                className="navbar__profile-btn"
                onClick={() => setProfileOpen(v => !v)}
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                <div className="navbar__avatar" aria-hidden="true">
                  {user?.ad?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="navbar__profile-name">{user?.ad}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>

              {profileOpen && (
                <div className="navbar__dropdown" role="menu" aria-labelledby="profile-menu-btn">
                  <div className="navbar__dropdown-header">
                    <span className="navbar__dropdown-name">{user?.ad} {user?.soyad}</span>
                    <span className="navbar__dropdown-email">{user?.email}</span>
                  </div>
                  <div className="navbar__dropdown-divider"/>
                  <Link to="/favoriler" className="navbar__dropdown-item" role="menuitem">
                    <span>❤️</span> Favorilerim
                  </Link>
                  <Link to="/rezervasyonlarim" className="navbar__dropdown-item" role="menuitem">
                    <span>📅</span> Rezervasyonlarım
                  </Link>
                  {isVendor && (
                    <Link to="/vendor/dashboard" className="navbar__dropdown-item" role="menuitem">
                      <span>🏢</span> Mekan Panelim
                    </Link>
                  )}
                  {isAdmin && (
                    <Link to="/admin/dashboard" className="navbar__dropdown-item" role="menuitem">
                      <span>⚙️</span> Admin Paneli
                    </Link>
                  )}
                  <div className="navbar__dropdown-divider"/>
                  <button className="navbar__dropdown-item navbar__dropdown-item--danger" onClick={handleLogout} role="menuitem">
                    <span>🚪</span> Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/giris" className="btn btn--ghost btn--sm">Giriş Yap</Link>
              <Link to="/kayit" className="btn btn--primary btn--sm">Üye Ol</Link>
            </>
          )}

          {/* Hamburger */}
          <button
            className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
            onClick={() => setMenuOpen(v => !v)}
            aria-label="Menüyü aç/kapat"
            aria-expanded={menuOpen}
          >
            <span/><span/><span/>
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="navbar__mobile-menu" role="dialog" aria-label="Mobil menü">
          <ul role="list">
            <li><Link to="/mekanlar" className="navbar__mobile-link">Mekanlar</Link></li>
            <li><Link to="/mekanlar?tip=balo-salonu" className="navbar__mobile-link">Balo Salonu</Link></li>
            <li><Link to="/mekanlar?tip=kir-dugunu" className="navbar__mobile-link">Kır Düğünü</Link></li>
            <li><Link to="/mekanlar?tip=otel" className="navbar__mobile-link">Otel & Resort</Link></li>
            {!isLoggedIn && (
              <>
                <li><Link to="/giris" className="navbar__mobile-link">Giriş Yap</Link></li>
                <li><Link to="/kayit" className="navbar__mobile-link">Üye Ol</Link></li>
              </>
            )}
            {isLoggedIn && (
              <>
                <li><Link to="/favoriler" className="navbar__mobile-link">❤️ Favorilerim</Link></li>
                <li><Link to="/rezervasyonlarim" className="navbar__mobile-link">📅 Rezervasyonlarım</Link></li>
                {isAdmin && <li><Link to="/admin/dashboard" className="navbar__mobile-link">⚙️ Admin Paneli</Link></li>}
                {isVendor && <li><Link to="/vendor/dashboard" className="navbar__mobile-link">🏢 Mekan Panelim</Link></li>}
                <li>
                  <button className="navbar__mobile-link navbar__mobile-logout" onClick={handleLogout}>
                    🚪 Çıkış Yap
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
}

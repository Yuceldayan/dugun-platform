import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, User, LogOut, Plus, Eye, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useCities } from '../../store/CityContext';
import { CATEGORIES } from '../../utils/constants';
import Logo from './Logo';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, isAdmin, isVendor, logout } = useAuth();
  const { cityNames, selectedCity, setSelectedCity } = useCities();
  const navigate = useNavigate();
  const location = useLocation();

  // Admin/Vendor panellerinde kategori menüsünü gizle
  const hideCategories =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/panel');

  // Scroll-aware navbar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile sheet body scroll lock
  useEffect(() => {
    document.body.classList.toggle('no-scroll', mobileOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [mobileOpen]);

  // Route değişince tüm popup'ları kapat
  useEffect(() => {
    setMobileOpen(false);
    setCityOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-cream-50/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(95,36,18,0.08)]'
            : 'bg-cream-50/60 backdrop-blur-sm'
        }`}
      >
        <nav className="container-x px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0 group">
              <Logo />
            </Link>

            {/* Desktop categories — lozenge separator ile */}
            {!hideCategories && (
              <div className="hidden lg:flex items-center">
                {CATEGORIES.slice(0, 4).map((c, i) => (
                  <div key={c.type} className="flex items-center">
                    {i > 0 && (
                      <span className="w-1 h-1 bg-terra-500/35 rotate-45 mx-1.5" aria-hidden />
                    )}
                    <Link
                      to={`/kategori/${c.slug}`}
                      className="px-3 py-2 text-[13px] font-medium text-maroon-800/85 hover:text-terra-600 transition-colors tracking-tight"
                    >
                      {c.labelPlural}
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Right side */}
            <div className="flex items-center gap-1.5 md:gap-2">
              {/* City pill (desktop) */}
              {!hideCategories && (
                <div className="relative hidden md:block">
                  <button
                    onClick={() => setCityOpen(!cityOpen)}
                    className="inline-flex items-center gap-2 pl-3 pr-2.5 py-2 text-[13px] font-medium text-maroon-800/90 rounded-full border border-cream-300/70 bg-cream-50/60 hover:border-terra-400 hover:text-terra-700 transition-all"
                    aria-haspopup="listbox"
                    aria-expanded={cityOpen}
                  >
                    <span className="w-1.5 h-1.5 bg-terra-500 rounded-full animate-pulse-soft" />
                    {selectedCity || 'Şehir Seç'}
                    <ChevronDown
                      size={13}
                      className={`transition-transform ${cityOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {cityOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setCityOpen(false)} />
                      <div className="absolute right-0 mt-2 bg-cream-50 border border-cream-200 rounded-2xl shadow-card overflow-hidden z-20 min-w-[180px] animate-fade-in">
                        <button
                          onClick={() => { setSelectedCity(''); setCityOpen(false); }}
                          className={`block w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-cream-100 ${
                            !selectedCity ? 'bg-terra-50 font-semibold text-terra-700' : ''
                          }`}
                        >
                          Tüm Şehirler
                        </button>
                        <div className="h-px bg-cream-200" />
                        {cityNames.map(c => (
                          <button
                            key={c}
                            onClick={() => { setSelectedCity(c); setCityOpen(false); }}
                            className={`flex items-center justify-between w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-cream-100 ${
                              selectedCity === c ? 'bg-terra-50 font-semibold text-terra-700' : ''
                            }`}
                          >
                            <span>{c}</span>
                            {selectedCity === c && (
                              <span className="w-1.5 h-1.5 bg-terra-500 rounded-full" />
                            )}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Add business CTA */}
              {!isVendor && !hideCategories && (
                <Link
                  to="/isletme-ekle"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 md:px-4 py-2 bg-terra-500 hover:bg-terra-600 text-cream-50 font-semibold text-[13px] rounded-full transition-all shadow-soft hover:shadow-card tracking-tight"
                >
                  <Plus size={14} strokeWidth={2.5} />
                  <span className="hidden md:inline">İşletmeni Ekle</span>
                  <span className="md:hidden">Ekle</span>
                </Link>
              )}

              {/* User menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="inline-flex items-center gap-2 pl-1 pr-2.5 md:pr-3 py-1 text-[13px] font-semibold text-maroon-800 hover:bg-cream-100 rounded-full transition-colors"
                  >
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-terra-400 to-terra-600 text-cream-50 flex items-center justify-center font-display font-semibold text-sm shadow-soft">
                      {(user?.email?.[0] || 'U').toUpperCase()}
                    </span>
                    <span className="hidden sm:inline">{isAdmin ? 'Admin' : 'Panelim'}</span>
                    <ChevronDown size={13} className="hidden sm:block" />
                  </button>

                  {userMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 bg-cream-50 border border-cream-200 rounded-2xl shadow-card overflow-hidden z-20 min-w-[240px] animate-fade-in">
                        {/* Email */}
                        <div className="px-4 py-3 bg-gradient-to-br from-cream-100 to-cream-50 border-b border-cream-200">
                          <p className="text-[10px] uppercase tracking-widest-2 text-maroon-700/60 font-semibold">
                            Giriş yaptın
                          </p>
                          <p className="text-sm font-semibold text-maroon-900 truncate mt-0.5">
                            {user?.email}
                          </p>
                        </div>

                        {/* Admin */}
                        {isAdmin && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-2.5 px-4 py-3 text-sm text-maroon-800 hover:bg-cream-100 transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <LayoutDashboard size={15} className="text-terra-500" />
                            Admin Paneli
                          </Link>
                        )}

                        {/* Vendor */}
                        {isVendor && (
                          <>
                            <Link
                              to="/panel"
                              className="flex items-center gap-2.5 px-4 py-3 text-sm text-maroon-800 hover:bg-cream-100 transition-colors"
                              onClick={() => setUserMenuOpen(false)}
                            >
                              <LayoutDashboard size={15} className="text-terra-500" />
                              Panelim
                            </Link>
                            {user?.businessId && (
                              <Link
                                to={`/isletme/${user.businessId}`}
                                className="flex items-center gap-2.5 px-4 py-3 text-sm text-maroon-800 hover:bg-cream-100 transition-colors border-t border-cream-200/70"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Eye size={15} className="text-terra-500" />
                                Profilimi Gör
                                <span className="ml-auto text-[10px] font-mono text-maroon-700/40">
                                  #{user.businessId}
                                </span>
                              </Link>
                            )}
                          </>
                        )}

                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full px-4 py-3 text-sm text-rose-700 hover:bg-rose-50 transition-colors border-t border-cream-200"
                        >
                          <LogOut size={15} />
                          Çıkış Yap
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link
                  to="/giris"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-maroon-800/90 hover:text-terra-700 transition-colors"
                >
                  <User size={14} />
                  Giriş
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 -mr-1 text-maroon-900 hover:bg-cream-100 rounded-lg transition-colors"
                aria-label="Menü"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile sheet — slide from right, full height */}
      {mobileOpen && !hideCategories && (
        <>
          <div
            className="fixed inset-0 bg-maroon-950/50 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed top-0 right-0 bottom-0 w-[88%] max-w-sm bg-cream-50 z-50 lg:hidden flex flex-col animate-slide-in-right shadow-lift">
            {/* Sheet header */}
            <div className="flex items-center justify-between px-5 pt-safe pb-5 border-b border-cream-200">
              <span className="font-display text-xl text-maroon-900 tracking-tight">Menü</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 -mr-1 hover:bg-cream-100 rounded-lg"
                aria-label="Kapat"
              >
                <X size={22} />
              </button>
            </div>

            {/* Sheet content */}
            <div className="flex-1 overflow-y-auto px-5 py-6">
              {/* City selector */}
              <p className="text-[10px] uppercase tracking-widest-2 text-maroon-700/60 font-semibold mb-3">
                Şehir
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => setSelectedCity('')}
                  className={`pill ${!selectedCity ? 'pill-active' : ''}`}
                >
                  Tümü
                </button>
                {cityNames.map(c => (
                  <button
                    key={c}
                    onClick={() => setSelectedCity(c)}
                    className={`pill ${selectedCity === c ? 'pill-active' : ''}`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Decorative divider */}
              <div className="kilim-divider mb-6" />

              {/* Categories grid */}
              <p className="text-[10px] uppercase tracking-widest-2 text-maroon-700/60 font-semibold mb-3">
                Kategoriler
              </p>
              <div className="grid grid-cols-2 gap-2 mb-6">
                {CATEGORIES.map(c => (
                  <Link
                    key={c.type}
                    to={`/kategori/${c.slug}`}
                    className="group flex flex-col gap-1 p-4 bg-cream-100/60 rounded-xl border border-cream-200/80 hover:border-terra-400 hover:bg-cream-50 transition-all min-h-[80px]"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-terra-600 font-semibold">
                      {c.label}
                    </span>
                    <span className="font-display text-base text-maroon-900 leading-tight">
                      {c.labelPlural}
                    </span>
                  </Link>
                ))}
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-4 border-t border-cream-200">
                {isVendor && user?.businessId && (
                  <Link
                    to={`/isletme/${user.businessId}`}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-terra-700 bg-terra-50 hover:bg-terra-100 rounded-xl transition-colors min-h-[48px]"
                  >
                    <Eye size={16} /> Profilimi Gör
                    <span className="ml-auto text-xs font-mono text-terra-700/60">
                      #{user.businessId}
                    </span>
                  </Link>
                )}
                {!isVendor && (
                  <Link
                    to="/isletme-ekle"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-cream-50 bg-terra-500 hover:bg-terra-600 rounded-xl transition-colors min-h-[48px]"
                  >
                    <Plus size={16} /> İşletmeni Ekle
                  </Link>
                )}
                {!isAuthenticated && (
                  <Link
                    to="/giris"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-maroon-800 hover:bg-cream-100 rounded-xl border border-cream-200 transition-colors min-h-[48px]"
                  >
                    <User size={16} /> Giriş Yap
                  </Link>
                )}
              </div>
            </div>

            {/* Sheet footer */}
            <div className="px-5 py-4 border-t border-cream-200 bg-cream-100/40 pb-safe">
              <p className="text-[11px] text-maroon-700/60 text-center font-medium tracking-tight">
                <span className="lozenge-dot" />
                Doğu'nun Hizmetinde
                <span className="lozenge-dot" />
              </p>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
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

  // Admin/Vendor panellerinde public kategori menüsünü gizle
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
            ? 'bg-cream-50/90 backdrop-blur-xl border-b border-stone-200/80 shadow-soft'
            : 'bg-cream-50/70 backdrop-blur-sm'
        }`}
      >
        <nav className="container-x px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 md:h-20 gap-4">

            {/* ─── Logo ─── */}
            <Link to="/" className="flex-shrink-0 group">
              <Logo />
            </Link>

            {/* ─── Desktop categories — diamond separators ─── */}
            {!hideCategories && (
              <div className="hidden lg:flex items-center flex-1 justify-center">
                {CATEGORIES.slice(0, 4).map((c, i) => {
                  const isActive = location.pathname === `/kategori/${c.slug}`;
                  return (
                    <div key={c.type} className="flex items-center">
                      {i > 0 && (
                        <span className="w-1 h-1 bg-rose-500/35 rotate-45 mx-2" aria-hidden />
                      )}
                      <Link
                        to={`/kategori/${c.slug}`}
                        className={`px-3 py-2 text-[13px] font-medium tracking-tight transition-colors ${
                          isActive
                            ? 'text-rose-700 font-semibold'
                            : 'text-stone-700 hover:text-rose-600'
                        }`}
                      >
                        {c.labelPlural}
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ─── Right side ─── */}
            <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">

              {/* City pill (desktop+) */}
              {!hideCategories && (
                <div className="relative hidden md:block">
                  <button
                    onClick={() => setCityOpen(!cityOpen)}
                    className="inline-flex items-center gap-2 pl-3 pr-2.5 py-2 text-[13px] font-medium text-stone-700
                               rounded-full border border-stone-200 bg-white hover:border-rose-400 hover:text-rose-700
                               transition-all"
                    aria-haspopup="listbox"
                    aria-expanded={cityOpen}
                  >
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse-soft" />
                    {selectedCity || 'Şehir Seç'}
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-200 ${cityOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {cityOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setCityOpen(false)} />
                      <div className="absolute right-0 mt-2 bg-white border border-stone-200 rounded-2xl shadow-card overflow-hidden z-20 min-w-[200px] animate-fade-in">
                        <button
                          onClick={() => { setSelectedCity(''); setCityOpen(false); }}
                          className={`block w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-cream-100 ${
                            !selectedCity ? 'bg-rose-50 font-semibold text-rose-700' : 'text-stone-700'
                          }`}
                        >
                          Tüm Şehirler
                        </button>
                        <div className="h-px bg-stone-200" />
                        <div className="max-h-[280px] overflow-y-auto">
                          {cityNames.map(c => (
                            <button
                              key={c}
                              onClick={() => { setSelectedCity(c); setCityOpen(false); }}
                              className={`flex items-center justify-between w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-cream-100 ${
                                selectedCity === c ? 'bg-rose-50 font-semibold text-rose-700' : 'text-stone-700'
                              }`}
                            >
                              <span>{c}</span>
                              {selectedCity === c && (
                                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ─── Add business CTA — PARLAK ROSE ─── */}
              {!isVendor && !hideCategories && (
                <Link
                  to="/isletme-ekle"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 md:px-5 py-2
                             bg-rose-500 hover:bg-rose-600 active:scale-[0.98]
                             text-cream-50 font-semibold text-[13px] tracking-tight
                             rounded-full shadow-soft hover:shadow-glow-rose
                             transition-all duration-200 group"
                >
                  <Plus
                    size={14}
                    strokeWidth={2.5}
                    className="transition-transform duration-300 group-hover:rotate-90"
                  />
                  <span className="hidden md:inline">İşletmeni Ekle</span>
                  <span className="md:hidden">Ekle</span>
                </Link>
              )}

              {/* ─── User menu ─── */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="inline-flex items-center gap-2 pl-1 pr-2.5 md:pr-3 py-1
                               text-[13px] font-semibold text-ink hover:bg-cream-100
                               rounded-full transition-colors"
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center
                                      font-display font-semibold text-sm shadow-soft
                                      ${isAdmin
                                        ? 'bg-ink text-gold-300'
                                        : 'bg-gradient-to-br from-rose-400 to-rose-600 text-cream-50'}`}>
                      {(user?.email?.[0] || 'U').toUpperCase()}
                    </span>
                    <span className="hidden sm:inline">{isAdmin ? 'Admin' : 'Panelim'}</span>
                    <ChevronDown
                      size={13}
                      className={`hidden sm:block transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {userMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 bg-white border border-stone-200 rounded-2xl shadow-card overflow-hidden z-20 min-w-[260px] animate-fade-in">
                        {/* Email block */}
                        <div className="px-4 py-3 bg-cream-100 border-b border-stone-200">
                          <p className="text-[10px] uppercase tracking-widest-2 text-stone-500 font-semibold">
                            Giriş yaptın
                          </p>
                          <p className="text-sm font-semibold text-ink truncate mt-0.5">
                            {user?.email}
                          </p>
                        </div>

                        {/* Admin */}
                        {isAdmin && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-2.5 px-4 py-3 text-sm text-stone-700 hover:bg-cream-100 hover:text-ink transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <LayoutDashboard size={15} className="text-rose-500" />
                            Admin Paneli
                          </Link>
                        )}

                        {/* Vendor */}
                        {isVendor && (
                          <>
                            <Link
                              to="/panel"
                              className="flex items-center gap-2.5 px-4 py-3 text-sm text-stone-700 hover:bg-cream-100 hover:text-ink transition-colors"
                              onClick={() => setUserMenuOpen(false)}
                            >
                              <LayoutDashboard size={15} className="text-rose-500" />
                              Panelim
                            </Link>
                            {user?.businessId && (
                              <Link
                                to={`/isletme/${user.businessId}`}
                                className="flex items-center gap-2.5 px-4 py-3 text-sm text-stone-700 hover:bg-cream-100 hover:text-ink transition-colors border-t border-stone-200"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Eye size={15} className="text-rose-500" />
                                Profilimi Gör
                                <span className="ml-auto text-[10px] font-mono text-stone-400">
                                  #{user.businessId}
                                </span>
                              </Link>
                            )}
                          </>
                        )}

                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full px-4 py-3 text-sm text-rose-700 hover:bg-rose-50 transition-colors border-t border-stone-200"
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
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-stone-700 hover:text-rose-700 transition-colors"
                >
                  <User size={14} />
                  Giriş
                </Link>
              )}

              {/* ─── Mobile menu toggle ─── */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 -mr-1 text-ink hover:bg-cream-100 rounded-lg transition-colors"
                aria-label="Menü"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* ─── Mobile sheet ─── */}
      {mobileOpen && !hideCategories && (
        <>
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed top-0 right-0 bottom-0 w-[88%] max-w-sm bg-cream-50 z-50 lg:hidden flex flex-col animate-slide-in-right shadow-lift">

            {/* Sheet header */}
            <div className="flex items-center justify-between px-5 pt-safe pb-5 border-b border-stone-200">
              <span className="font-display text-xl text-ink tracking-tight">Menü</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 -mr-1 hover:bg-cream-100 rounded-lg text-stone-700 hover:text-ink transition-colors"
                aria-label="Kapat"
              >
                <X size={22} />
              </button>
            </div>

            {/* Sheet content */}
            <div className="flex-1 overflow-y-auto px-5 py-6">

              {/* City selector */}
              <p className="eyebrow mb-3">Şehir</p>
              <div className="flex flex-wrap gap-2 mb-7">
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

              <div className="divider mb-7" />

              {/* Categories grid */}
              <p className="eyebrow mb-3">Kategoriler</p>
              <div className="grid grid-cols-2 gap-2 mb-6">
                {CATEGORIES.map(c => {
                  const isActive = location.pathname === `/kategori/${c.slug}`;
                  return (
                    <Link
                      key={c.type}
                      to={`/kategori/${c.slug}`}
                      className={`group flex flex-col gap-1 p-4 rounded-xl border transition-all min-h-[80px] ${
                        isActive
                          ? 'bg-rose-50 border-rose-300'
                          : 'bg-white border-stone-200 hover:border-rose-300 hover:bg-rose-50/50'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-widest-2 text-rose-600 font-semibold">
                        {c.label}
                      </span>
                      <span className="font-display text-base text-ink leading-tight">
                        {c.labelPlural}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-5 border-t border-stone-200">
                {isVendor && user?.businessId && (
                  <Link
                    to={`/isletme/${user.businessId}`}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors min-h-[48px]"
                  >
                    <Eye size={16} /> Profilimi Gör
                    <span className="ml-auto text-xs font-mono text-rose-700/60">
                      #{user.businessId}
                    </span>
                  </Link>
                )}
                {!isVendor && (
                  <Link
                    to="/isletme-ekle"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-cream-50 bg-rose-500 hover:bg-rose-600 rounded-xl transition-colors min-h-[48px] shadow-soft"
                  >
                    <Plus size={16} strokeWidth={2.5} /> İşletmeni Ekle
                  </Link>
                )}
                {!isAuthenticated && (
                  <Link
                    to="/giris"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-cream-100 hover:text-ink rounded-xl border border-stone-200 transition-colors min-h-[48px]"
                  >
                    <User size={16} /> Giriş Yap
                  </Link>
                )}
              </div>
            </div>

            {/* Sheet footer */}
            <div className="px-5 py-4 border-t border-stone-200 bg-cream-100 pb-safe">
              <p className="text-[11px] text-stone-500 text-center font-medium tracking-tight inline-flex items-center gap-2 w-full justify-center">
                <span className="block w-3 h-px bg-stone-300" />
                Türkiye&apos;nin Düğün Rehberi
                <span className="block w-3 h-px bg-stone-300" />
              </p>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
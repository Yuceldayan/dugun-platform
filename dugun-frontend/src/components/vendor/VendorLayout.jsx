import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, User, Image, Calendar, DollarSign, ListChecks, ChevronLeft } from 'lucide-react';

export default function VendorLayout({ children, title, subtitle, action }) {
  const links = [
    { to: '/panel',           icon: LayoutDashboard, label: 'Panel' },
    { to: '/panel/profil',    icon: User,            label: 'Profil' },
    { to: '/panel/medya',     icon: Image,           label: 'Foto & Video' },
    { to: '/panel/musaitlik', icon: Calendar,        label: 'Müsaitlik' },
    { to: '/panel/fiyatlar',  icon: DollarSign,      label: 'Fiyatlar' },
    { to: '/panel/hizmetler', icon: ListChecks,      label: 'Hizmetler' },
  ];

  return (
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-[260px_1fr] bg-cream-50">

      {/* ─── Desktop sidebar ─── */}
      <aside className="hidden lg:flex flex-col bg-white border-r border-stone-200 p-6 sticky top-20 h-[calc(100vh-5rem)]">
        <div className="mb-8">
          <p className="eyebrow mb-2">Vendor</p>
          <h2 className="font-display text-xl text-ink">İşletme Paneli</h2>
        </div>

        <nav className="flex-1 space-y-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/panel'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-rose-500 text-cream-50 shadow-soft'
                    : 'text-stone-700 hover:bg-cream-100 hover:text-ink'
                }`
              }
            >
              <l.icon size={18} strokeWidth={1.85} />
              {l.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 mt-4 text-xs font-medium text-stone-500 hover:text-rose-600 transition-colors"
        >
          <ChevronLeft size={14} /> Siteye dön
        </Link>
      </aside>

      {/* ─── Main ─── */}
      <main className="flex-1 min-w-0">

        {/* Mobile horizontal nav */}
        <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-3 overflow-x-auto scrollbar-none sticky top-20 z-10 backdrop-cream">
          <nav className="flex gap-2">
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/panel'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-rose-500 text-cream-50'
                      : 'text-stone-700 bg-cream-50 border border-stone-200'
                  }`
                }
              >
                <l.icon size={14} strokeWidth={2} />
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Page header */}
        {(title || action) && (
          <header className="bg-white border-b border-stone-200 px-4 sm:px-6 lg:px-10 py-6 md:py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="min-w-0">
                {title && (
                  <h1 className="h-display text-2xl md:text-3xl text-ink text-balance">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-sm md:text-base text-stone-600 mt-1.5 text-pretty">
                    {subtitle}
                  </p>
                )}
              </div>
              {action && <div className="flex-shrink-0">{action}</div>}
            </div>
          </header>
        )}

        {/* Content */}
        <div className="p-4 sm:p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
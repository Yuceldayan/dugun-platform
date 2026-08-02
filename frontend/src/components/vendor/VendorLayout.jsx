import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, User, Image, Calendar, DollarSign, ListChecks, ChevronLeft } from 'lucide-react';

export default function VendorLayout({ children, title, subtitle, action }) {
  const links = [
    { to: '/panel',             icon: LayoutDashboard, label: 'Panel' },
    { to: '/panel/profil',      icon: User,            label: 'Profil' },
    { to: '/panel/medya',       icon: Image,           label: 'Foto & Video' },
    { to: '/panel/musaitlik',   icon: Calendar,        label: 'Müsaitlik' },
    { to: '/panel/fiyatlar',    icon: DollarSign,      label: 'Fiyatlar' },
    { to: '/panel/hizmetler',   icon: ListChecks,      label: 'Hizmetler' },
  ];

  return (
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-[260px_1fr] bg-cream-100">
      <aside className="hidden lg:flex flex-col bg-cream-50 border-r border-cream-300 p-6">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-terra-600 mb-1">Vendor</p>
          <h2 className="font-display text-xl text-maroon-900">İşletme Paneli</h2>
        </div>

        <nav className="flex-1 space-y-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/panel'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-terra-500 text-cream-50' : 'text-maroon-800 hover:bg-cream-200'
                }`
              }
            >
              <l.icon size={18} />
              {l.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-maroon-700/60 hover:text-maroon-700 mt-4"
        >
          <ChevronLeft size={14} /> Siteye dön
        </Link>
      </aside>

      <main className="flex-1 min-w-0">
        {/* Mobile nav */}
        <div className="lg:hidden bg-cream-50 border-b border-cream-300 px-4 py-3 overflow-x-auto scrollbar-none">
          <nav className="flex gap-2">
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/panel'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive ? 'bg-terra-500 text-cream-50' : 'text-maroon-800'
                  }`
                }
              >
                <l.icon size={14} />
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {(title || action) && (
          <header className="bg-cream-50 border-b border-cream-300 px-4 sm:px-6 lg:px-10 py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                {title && <h1 className="h-display text-2xl md:text-3xl text-maroon-900">{title}</h1>}
                {subtitle && <p className="text-sm text-maroon-700/70 mt-1">{subtitle}</p>}
              </div>
              {action}
            </div>
          </header>
        )}

        <div className="p-4 sm:p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}

import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  AlertCircle,
  Building2,
  Plus,
  ChevronLeft,
  MapPin,
  BarChart3,
} from 'lucide-react';

export default function AdminLayout({ children, title, subtitle, action }) {
  const links = [
    { to: '/admin',             icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/isletmeler',  icon: Building2,       label: 'İşletmeler' },
    { to: '/admin/analytics',   icon: BarChart3,       label: 'Analytics' },
    { to: '/admin/eksikler',    icon: AlertCircle,     label: 'Eksik Profiller' },
    { to: '/admin/vendorlar',   icon: Users,           label: 'Vendorlar' },
    { to: '/admin/sehirler',    icon: MapPin,          label: 'Şehirler & İlçeler' },
  ];

  return (
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-[260px_1fr] bg-cream-100">
      <aside className="hidden lg:flex flex-col bg-maroon-900 text-cream-200 p-6">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-saffron-400 mb-1">Admin</p>
          <h2 className="font-display text-xl text-cream-50">Kontrol Paneli</h2>
        </div>

        <nav className="flex-1 space-y-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-terra-500 text-cream-50'
                    : 'text-cream-200/70 hover:bg-maroon-800 hover:text-cream-50'
                }`
              }
            >
              <l.icon size={18} />
              {l.label}
            </NavLink>
          ))}

          <Link
            to="/admin/isletme/yeni"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-saffron-300 hover:bg-maroon-800 transition-colors mt-4"
          >
            <Plus size={18} />
            Yeni İşletme
          </Link>
        </nav>

        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-cream-200/50 hover:text-cream-200 mt-4"
        >
          <ChevronLeft size={14} /> Siteye dön
        </Link>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="lg:hidden bg-maroon-900 px-4 py-3 overflow-x-auto scrollbar-none">
          <nav className="flex gap-2">
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive ? 'bg-terra-500 text-cream-50' : 'text-cream-200/70'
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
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
    { to: '/admin',            icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/isletmeler', icon: Building2,       label: 'İşletmeler' },
    { to: '/admin/analytics',  icon: BarChart3,       label: 'Analytics' },
    { to: '/admin/eksikler',   icon: AlertCircle,     label: 'Eksik Profiller' },
    { to: '/admin/vendorlar',  icon: Users,           label: 'Vendorlar' },
    { to: '/admin/sehirler',   icon: MapPin,          label: 'Şehirler & İlçeler' },
  ];

  return (
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-[260px_1fr] bg-cream-50">

      {/* ─── Desktop dark sidebar ─── */}
      <aside className="hidden lg:flex flex-col bg-ink text-stone-300 p-6 sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto">
        {/* Atmospheric — sade */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-gold-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest-2 text-gold-400 mb-1.5
                        inline-flex items-center gap-2.5">
            <span className="block w-4 h-px bg-gold-400/60" />
            Admin
          </p>
          <h2 className="font-display text-xl text-cream-50 tracking-tight">Kontrol Paneli</h2>
        </div>

        <nav className="relative flex-1 space-y-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-rose-500 text-cream-50 shadow-soft'
                    : 'text-stone-300 hover:bg-white/5 hover:text-cream-50'
                }`
              }
            >
              <l.icon size={18} strokeWidth={1.85} />
              {l.label}
            </NavLink>
          ))}

          {/* Primary CTA — Yeni İşletme */}
          <div className="pt-4 mt-4 border-t border-white/10">
            <Link
              to="/admin/isletme/yeni"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold
                         bg-gold-500/10 text-gold-300 border border-gold-400/20
                         hover:bg-gold-400 hover:text-ink hover:border-gold-400
                         transition-colors"
            >
              <Plus size={18} strokeWidth={2.25} />
              Yeni İşletme
            </Link>
          </div>
        </nav>

        <Link
          to="/"
          className="relative flex items-center gap-2 px-3 py-2 mt-4 text-xs font-medium text-stone-400 hover:text-gold-300 transition-colors"
        >
          <ChevronLeft size={14} /> Siteye dön
        </Link>
      </aside>

      {/* ─── Main ─── */}
      <main className="flex-1 min-w-0">

        {/* Mobile horizontal nav — dark, sticky */}
        <div className="lg:hidden bg-ink text-stone-300 px-4 py-3 overflow-x-auto scrollbar-none sticky top-20 z-10">
          <nav className="flex gap-2">
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-rose-500 text-cream-50'
                      : 'text-stone-300 bg-white/5 hover:bg-white/10 hover:text-cream-50'
                  }`
                }
              >
                <l.icon size={14} strokeWidth={2} />
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/admin/isletme/yeni"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap
                         bg-gold-400 text-ink hover:bg-gold-300 transition-colors"
            >
              <Plus size={14} strokeWidth={2.25} />
              Yeni
            </Link>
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
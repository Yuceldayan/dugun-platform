import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, AlertCircle, Star, Users, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';
import { CATEGORIES } from '../../utils/constants';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService.getDashboard()
      .then(setStats)
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Platform genel durumu"
      action={
        <Link to="/admin/isletme/yeni" className="btn-primary">
          <Plus size={18} /> Yeni İşletme
        </Link>
      }
    >
      {loading ? (
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">{error}</div>
      ) : !stats ? null : (
        <>
          {/* Top stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={<Building2 className="text-terra-500" />}
              label="Toplam İşletme"
              value={stats.totalBusinesses}
              accent="terra"
            />
            <StatCard
              icon={<TrendingUp className="text-emerald-600" />}
              label="Aktif"
              value={stats.activeBusinesses}
              accent="emerald"
            />
            <StatCard
              icon={<Star className="text-saffron-500" fill="currentColor" />}
              label="Öne Çıkan"
              value={stats.featuredBusinesses}
              accent="saffron"
            />
            <StatCard
              icon={<AlertCircle className="text-rose-500" />}
              label="Eksik Profil"
              value={stats.incompleteProfileCount}
              accent="rose"
              link="/admin/eksikler"
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* By category */}
            <div className="bg-cream-50 rounded-2xl shadow-soft p-6">
              <h2 className="h-display text-xl text-maroon-900 mb-5">Kategoriye Göre Dağılım</h2>
              <div className="space-y-3">
                {CATEGORIES.map(cat => {
                  const count = stats.businessesByCategory?.[cat.type] || 0;
                  const percent = stats.totalBusinesses > 0
                    ? (count / stats.totalBusinesses) * 100
                    : 0;
                  return (
                    <div key={cat.type}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-maroon-800">{cat.label}</span>
                        <span className="text-sm text-maroon-700/70">{count}</span>
                      </div>
                      <div className="h-1.5 bg-cream-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-terra-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* By city */}
            <div className="bg-cream-50 rounded-2xl shadow-soft p-6">
              <h2 className="h-display text-xl text-maroon-900 mb-5">Şehre Göre Dağılım</h2>
              <div className="space-y-3">
                {Object.entries(stats.businessesByCity || {}).map(([city, count]) => {
                  const percent = stats.totalBusinesses > 0
                    ? (count / stats.totalBusinesses) * 100
                    : 0;
                  return (
                    <div key={city}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-maroon-800">{city}</span>
                        <span className="text-sm text-maroon-700/70">{count}</span>
                      </div>
                      <div className="h-1.5 bg-cream-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-saffron-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            <QuickAction to="/admin/isletmeler" icon={<Building2 />} label="İşletmeleri Yönet" />
            <QuickAction to="/admin/eksikler" icon={<AlertCircle />} label="Eksikleri Düzelt" badge={stats.incompleteProfileCount} />
            <QuickAction to="/admin/vendorlar" icon={<Users />} label={`${stats.totalVendors} Vendor`} />
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function StatCard({ icon, label, value, accent, link }) {
  const content = (
    <div className="bg-cream-50 rounded-2xl shadow-soft p-5 hover:shadow-card transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-cream-200 flex items-center justify-center">
          {icon}
        </div>
        {link && <ArrowRight size={16} className="text-maroon-700/40" />}
      </div>
      <p className="font-display text-3xl md:text-4xl text-maroon-900 font-medium">{value ?? 0}</p>
      <p className="text-sm text-maroon-700/70 mt-1">{label}</p>
    </div>
  );
  return link ? <Link to={link}>{content}</Link> : content;
}

function QuickAction({ to, icon, label, badge }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-3 p-5 bg-cream-50 rounded-2xl shadow-soft hover:shadow-card hover:bg-cream-50/80 transition-all group"
    >
      <span className="flex items-center gap-3">
        <span className="text-terra-500">{icon}</span>
        <span className="font-semibold text-maroon-800">{label}</span>
      </span>
      <span className="flex items-center gap-2">
        {badge != null && badge > 0 && (
          <span className="badge bg-rose-100 text-rose-800">{badge}</span>
        )}
        <ArrowRight size={16} className="text-maroon-700/40 group-hover:translate-x-1 group-hover:text-terra-500 transition-all" />
      </span>
    </Link>
  );
}

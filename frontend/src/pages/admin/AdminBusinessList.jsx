import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Star, Eye, EyeOff, Search } from 'lucide-react';
import { businessService } from '../../services/businessService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';
import { CATEGORIES, getCategoryByType } from '../../utils/constants';
import { formatPriceRange } from '../../utils/formatters';

export default function AdminBusinessList() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [search, setSearch] = useState('');
  const [actioning, setActioning] = useState(null);

  const load = () => {
    setLoading(true);
    // Admin tüm işletmeleri görmek istiyor — tüm statusları (?all=true)
    businessService.list({ all: true, size: 100, sort: 'updatedAt,desc' })
      .then((data) => setBusinesses(data.content || []))
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id, status) => {
    setActioning(id);
    try {
      await businessService.changeStatus(id, status);
      load();
    } catch (err) {
      alert(extractError(err));
    } finally {
      setActioning(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`"${name}" işletmesini silmek istediğine emin misin? Bu işlem geri alınamaz.`)) return;
    setActioning(id);
    try {
      await businessService.delete(id);
      load();
    } catch (err) {
      alert(extractError(err));
    } finally {
      setActioning(null);
    }
  };

  const filtered = businesses.filter(b => {
    if (filterCategory && b.category !== filterCategory) return false;
    if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <AdminLayout
      title="İşletmeler"
      subtitle={`Toplam ${businesses.length} işletme`}
      action={
        <Link to="/admin/isletme/yeni" className="btn-primary">
          <Plus size={18} /> Yeni İşletme
        </Link>
      }
    >
      {/* Filters */}
      <div className="bg-cream-50 rounded-2xl shadow-soft p-4 mb-6 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-maroon-700/40" />
          <input
            type="text"
            placeholder="İsme göre ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-11"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="input-field md:w-56"
        >
          <option value="">Tüm Kategoriler</option>
          {CATEGORIES.map(c => <option key={c.type} value={c.type}>{c.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">{error}</div>
      ) : (
        <div className="bg-cream-50 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-cream-100 border-b border-cream-300">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-maroon-800">İşletme</th>
                  <th className="px-4 py-3 text-left font-semibold text-maroon-800 hidden md:table-cell">Kategori</th>
                  <th className="px-4 py-3 text-left font-semibold text-maroon-800 hidden lg:table-cell">Şehir</th>
                  <th className="px-4 py-3 text-left font-semibold text-maroon-800 hidden lg:table-cell">Fiyat</th>
                  <th className="px-4 py-3 text-left font-semibold text-maroon-800">Durum</th>
                  <th className="px-4 py-3 text-right font-semibold text-maroon-800">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {filtered.map(b => {
                  const cat = getCategoryByType(b.category);
                  return (
                    <tr key={b.id} className="hover:bg-cream-100/50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-maroon-900">{b.name}</div>
                        <div className="text-xs text-maroon-700/60 md:hidden">{cat?.label} · {b.cityName}</div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-maroon-800">{cat?.label}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-maroon-800">
                        {b.cityName}{b.district && b.district !== 'Merkez' ? `, ${b.district}` : ''}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-maroon-800">
                        {formatPriceRange(b.minPrice, b.maxPrice)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {/* Status quick actions */}
                          {b.status !== 'FEATURED' && (
                            <button
                              onClick={() => handleStatusChange(b.id, 'FEATURED')}
                              disabled={actioning === b.id}
                              className="p-2 text-saffron-600 hover:bg-saffron-50 rounded-lg transition-colors"
                              title="Öne Çıkar"
                            >
                              <Star size={16} />
                            </button>
                          )}
                          {b.status === 'PASSIVE' && (
                            <button
                              onClick={() => handleStatusChange(b.id, 'ACTIVE')}
                              disabled={actioning === b.id}
                              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Aktif Yap"
                            >
                              <Eye size={16} />
                            </button>
                          )}
                          {(b.status === 'ACTIVE' || b.status === 'FEATURED') && (
                            <button
                              onClick={() => handleStatusChange(b.id, 'PASSIVE')}
                              disabled={actioning === b.id}
                              className="p-2 text-maroon-700/60 hover:bg-cream-200 rounded-lg transition-colors"
                              title="Pasifleştir"
                            >
                              <EyeOff size={16} />
                            </button>
                          )}
                          <Link
                            to={`/admin/isletme/${b.id}/duzenle`}
                            className="p-2 text-terra-600 hover:bg-terra-50 rounded-lg transition-colors"
                            title="Düzenle"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(b.id, b.name)}
                            disabled={actioning === b.id}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Sil"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-maroon-700/60">
                      İşletme bulunamadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function StatusBadge({ status }) {
  const map = {
    ACTIVE:   { label: 'Aktif',     bg: 'bg-emerald-50', text: 'text-emerald-800' },
    PASSIVE:  { label: 'Pasif',     bg: 'bg-cream-200',  text: 'text-maroon-700' },
    FEATURED: { label: 'Öne Çıkan', bg: 'bg-saffron-100', text: 'text-saffron-800' },
  };
  const config = map[status] || map.PASSIVE;
  return (
    <span className={`badge ${config.bg} ${config.text}`}>
      {status === 'FEATURED' && <Star size={10} fill="currentColor" />}
      {config.label}
    </span>
  );
}
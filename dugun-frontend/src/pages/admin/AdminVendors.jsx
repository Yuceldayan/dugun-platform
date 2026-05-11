import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Building2, ExternalLink } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';

export default function AdminVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService.getVendors()
      .then(setVendors)
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Vendorlar"
      subtitle={`Toplam ${vendors.length} vendor hesabı`}
    >
      {loading ? (
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">{error}</div>
      ) : vendors.length === 0 ? (
        <div className="bg-cream-50 rounded-2xl p-12 text-center text-maroon-700/60">
          Henüz vendor kaydı yok.
        </div>
      ) : (
        <div className="bg-cream-50 rounded-2xl shadow-soft overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-cream-100 border-b border-cream-300">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-maroon-800">E-posta</th>
                <th className="px-4 py-3 text-left font-semibold text-maroon-800 hidden sm:table-cell">User ID</th>
                <th className="px-4 py-3 text-left font-semibold text-maroon-800">İşletme</th>
                <th className="px-4 py-3 text-left font-semibold text-maroon-800">Durum</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {vendors.map(v => (
                <tr key={v.id} className="hover:bg-cream-100/50">
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-2">
                      <Mail size={14} className="text-maroon-700/40" />
                      <span className="font-medium text-maroon-900">{v.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-maroon-700/60">#{v.id}</td>
                  <td className="px-4 py-3">
                    {v.businessId ? (
                      <span className="inline-flex items-center gap-1 text-maroon-800">
                        <Building2 size={14} className="text-terra-500" />
                        ID: {v.businessId}
                      </span>
                    ) : (
                      <span className="text-maroon-700/40 text-xs italic">İşletme yok</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${v.active ? 'bg-emerald-50 text-emerald-800' : 'bg-cream-200 text-maroon-700'}`}>
                      {v.active ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {v.businessId && (
                      <Link
                        to={`/admin/isletme/${v.businessId}/duzenle`}
                        className="inline-flex items-center gap-1 text-sm text-terra-600 hover:text-terra-700 font-medium"
                      >
                        Düzenle
                        <ExternalLink size={12} />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}

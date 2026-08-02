import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, AlertCircle, ImageOff, Phone, Video, FileText } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';
import { getCategoryByType } from '../../utils/constants';

const FIELD_ICONS = {
  görsel: ImageOff,
  video: Video,
  telefon: Phone,
  açıklama: FileText,
};

export default function AdminIncomplete() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService.getIncompleteProfiles()
      .then(setItems)
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Eksik Profiller"
      subtitle={`Yayınlanmaya hazır olmayan ${items.length} işletme`}
    >
      {loading ? (
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">{error}</div>
      ) : items.length === 0 ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-3 bg-emerald-100 rounded-full flex items-center justify-center">
            ✅
          </div>
          <h3 className="h-display text-xl text-emerald-900 mb-1">Harika!</h3>
          <p className="text-emerald-800/80">Tüm işletmelerin profilleri tamam.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => {
            const cat = getCategoryByType(item.category);
            return (
              <div key={item.businessId} className="bg-cream-50 rounded-2xl shadow-soft p-5 flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="badge bg-terra-50 text-terra-700">{cat?.label || item.category}</span>
                    <span className="text-xs text-maroon-700/60">{item.cityName}</span>
                  </div>
                  <h3 className="font-semibold text-maroon-900 text-lg">{item.businessName}</h3>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {(item.missingFields || []).map(field => {
                      const Icon = FIELD_ICONS[field.toLowerCase()] || AlertCircle;
                      return (
                        <span
                          key={field}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-800 border border-rose-200 rounded-full text-xs font-medium"
                        >
                          <Icon size={12} />
                          {field}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <Link
                  to={`/admin/isletme/${item.businessId}/duzenle`}
                  className="btn-primary flex-shrink-0"
                >
                  <Edit size={16} />
                  Düzelt
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}

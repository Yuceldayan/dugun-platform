import { useEffect, useState } from 'react';
import { Save, Plus, X, AlertCircle, CheckCircle2, GripVertical } from 'lucide-react';
import { serviceTypeService } from '../../services/serviceTypeService';
import VendorLayout from '../../components/vendor/VendorLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function VendorServices() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const businessId = user?.businessId;

  const load = async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const list = await serviceTypeService.list(businessId);
      setServices(list || []);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [businessId]);

  const addLocal = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (services.some(s => s.name?.toLowerCase() === trimmed.toLowerCase())) {
      setError('Bu hizmet zaten ekli.');
      return;
    }
    setServices(prev => [...prev, { name: trimmed, _temp: true }]);
    setNewName('');
    setError('');
  };

  const removeLocal = (idx) => {
    setServices(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveAll = async () => {
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      // Toplu replace — backend duplicate ID'li olanları siler ve yeni listeyi oluşturur
      const items = services.map(s => ({ name: s.name }));
      const updated = await serviceTypeService.replaceAll(businessId, items);
      setServices(updated || []);
      setSuccess('Hizmetler kaydedildi.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <VendorLayout title="Hizmetler"><div className="py-20 flex justify-center"><LoadingSpinner /></div></VendorLayout>;
  }

  return (
    <VendorLayout title="Hizmetler" subtitle="Sunduğun hizmet türlerini ekle">
      <div className="max-w-2xl bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 space-y-6">
        {error && (
          <div className="flex items-start gap-2 p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" /> {error}
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-sm">
            <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0" /> {success}
          </div>
        )}

        {/* Add new */}
        <div>
          <label className="block text-sm font-semibold text-maroon-900 mb-1.5">
            Yeni Hizmet Ekle
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={100}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLocal(); } }}
              placeholder="Ör: Halay, Davul, Gelin Saçı..."
              className="input-field flex-1"
            />
            <button
              type="button"
              onClick={addLocal}
              disabled={!newName.trim()}
              className="btn-primary"
            >
              <Plus size={18} /> Ekle
            </button>
          </div>
          <p className="text-xs text-maroon-700/50 mt-1">Enter&apos;la da ekleyebilirsin.</p>
        </div>

        {/* List */}
        <div>
          <h3 className="text-sm font-semibold text-maroon-900 mb-3">
            Mevcut Hizmetler ({services.length})
          </h3>
          {services.length === 0 ? (
            <div className="bg-cream-100 rounded-xl p-6 text-center text-sm text-maroon-700/60 border border-dashed border-cream-300">
              Henüz hizmet eklenmemiş
            </div>
          ) : (
            <ul className="space-y-2">
              {services.map((s, idx) => (
                <li
                  key={s.id || `temp-${idx}`}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl border ${
                    s._temp
                      ? 'bg-saffron-50 border-saffron-200'
                      : 'bg-cream-50 border-cream-300'
                  }`}
                >
                  <GripVertical size={16} className="text-maroon-700/30" />
                  <span className="flex-1 font-medium text-maroon-900">{s.name}</span>
                  {s._temp && (
                    <span className="text-xs text-saffron-700 italic">Kaydedilmedi</span>
                  )}
                  <button
                    onClick={() => removeLocal(idx)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    aria-label="Sil"
                  >
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="btn-primary w-full"
        >
          <Save size={18} />
          {saving ? 'Kaydediliyor...' : 'Tümünü Kaydet'}
        </button>

        <p className="text-xs text-maroon-700/60 italic text-center">
          ℹ Kaydet butonuna bastığında listenin tamamı yeniden yazılır (eski hizmet türleri silinir, bu liste eklenir).
        </p>
      </div>
    </VendorLayout>
  );
}

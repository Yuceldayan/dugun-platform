import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, MapPin, AlertCircle, X, Building2 } from 'lucide-react';
import { cityService } from '../../services/cityService';
import { useCities } from '../../store/CityContext';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';

export default function AdminCities() {
  const { refreshCities } = useCities();
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await cityService.adminList();
      setCities(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Group by city name
  const grouped = cities.reduce((acc, c) => {
    if (!acc[c.name]) acc[c.name] = [];
    acc[c.name].push(c);
    return acc;
  }, {});

  const sortedCityNames = Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'tr'));

  const handleSubmit = async (form) => {
    if (modal.type === 'edit') {
      await cityService.adminUpdate(modal.data.id, form);
    } else {
      await cityService.adminCreate(form);
    }
    setModal(null);
    await load();
    await refreshCities();
  };

  const handleDelete = async () => {
    try {
      await cityService.adminDelete(confirmDelete.id);
      setConfirmDelete(null);
      await load();
      await refreshCities();
    } catch (err) {
      alert(extractError(err));
    }
  };

  const handleToggleActive = async (city) => {
    try {
      await cityService.adminUpdate(city.id, { active: !city.active });
      await load();
      await refreshCities();
    } catch (err) {
      alert(extractError(err));
    }
  };

  const totalDistricts = cities.length;
  const totalActiveDistricts = cities.filter(c => c.active).length;

  return (
    <AdminLayout
      title="Şehirler & İlçeler"
      subtitle={
        loading
          ? 'Yükleniyor...'
          : `${sortedCityNames.length} şehir · ${totalDistricts} ilçe (${totalActiveDistricts} aktif)`
      }
      action={
        <button onClick={() => setModal({ type: 'add-city' })} className="btn-primary">
          <Plus size={18} /> Yeni Şehir Ekle
        </button>
      }
    >
      {loading ? (
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">{error}</div>
      ) : sortedCityNames.length === 0 ? (
        <EmptyState onAdd={() => setModal({ type: 'add-city' })} />
      ) : (
        <div className="space-y-5">
          {sortedCityNames.map(cityName => {
            const districts = grouped[cityName].sort((a, b) =>
              a.district.localeCompare(b.district, 'tr')
            );
            const totalBusinesses = districts.reduce((sum, d) => sum + (d.businessCount || 0), 0);

            return (
              <CityGroup
                key={cityName}
                cityName={cityName}
                districts={districts}
                totalBusinesses={totalBusinesses}
                onAddDistrict={() => setModal({ type: 'add-district', data: { name: cityName } })}
                onEdit={(d) => setModal({ type: 'edit', data: d })}
                onDelete={(d) => setConfirmDelete(d)}
                onToggleActive={handleToggleActive}
              />
            );
          })}
        </div>
      )}

      {modal && (
        <CityFormModal
          mode={modal.type}
          initialData={modal.data}
          onClose={() => setModal(null)}
          onSubmit={handleSubmit}
        />
      )}

      {confirmDelete && (
        <ConfirmDeleteModal
          city={confirmDelete}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </AdminLayout>
  );
}

// =============================================================================
// Empty state
// =============================================================================
function EmptyState({ onAdd }) {
  return (
    <div className="bg-cream-50 rounded-2xl shadow-soft p-12 text-center">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-cream-200 flex items-center justify-center mb-4">
        <MapPin size={28} className="text-terra-500/60" strokeWidth={1.5} />
      </div>
      <p className="font-display text-xl text-maroon-900 mb-2">Henüz şehir yok</p>
      <p className="text-sm text-maroon-700/70 mb-5 max-w-sm mx-auto">
        İlk şehri ekleyerek platformu büyütmeye başla.
      </p>
      <button onClick={onAdd} className="btn-primary">
        <Plus size={18} /> İlk Şehri Ekle
      </button>
    </div>
  );
}

// =============================================================================
// City group — bir şehir + tüm ilçeleri
// =============================================================================
function CityGroup({ cityName, districts, totalBusinesses, onAddDistrict, onEdit, onDelete, onToggleActive }) {
  return (
    <div className="bg-cream-50 rounded-2xl shadow-soft overflow-hidden">
      <div className="px-5 py-4 bg-cream-100 border-b border-cream-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-terra-500 flex items-center justify-center flex-shrink-0">
            <MapPin size={18} className="text-cream-50" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg text-maroon-900 truncate">{cityName}</h3>
            <p className="text-xs text-maroon-700/60">
              {districts.length} ilçe · {totalBusinesses} işletme
            </p>
          </div>
        </div>
        <button
          onClick={onAddDistrict}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-cream-50 border border-cream-300 hover:border-terra-400 text-maroon-800 hover:text-terra-700 text-sm font-semibold rounded-lg transition-colors min-h-[40px]"
        >
          <Plus size={14} /> İlçe Ekle
        </button>
      </div>

      <div className="divide-y divide-cream-200">
        {districts.map(d => (
          <DistrictRow
            key={d.id}
            district={d}
            onEdit={() => onEdit(d)}
            onDelete={() => onDelete(d)}
            onToggleActive={() => onToggleActive(d)}
          />
        ))}
      </div>
    </div>
  );
}

// =============================================================================
// District row
// =============================================================================
function DistrictRow({ district, onEdit, onDelete, onToggleActive }) {
  return (
    <div className="px-4 sm:px-5 py-3 flex items-center gap-2 sm:gap-3 hover:bg-cream-100/40 transition-colors">
      <span
        className={`w-2 h-2 rounded-full flex-shrink-0 ${
          district.active ? 'bg-emerald-500' : 'bg-cream-400'
        }`}
        aria-hidden
      />

      <div className="flex-1 min-w-0">
        <span className="font-medium text-maroon-900 truncate block">
          {district.district}
        </span>
        {district.businessCount > 0 && (
          <span className="text-[11px] text-maroon-700/60 sm:hidden">
            {district.businessCount} işletme
          </span>
        )}
      </div>

      {district.businessCount > 0 && (
        <span className="badge bg-cream-200 text-maroon-800 hidden sm:inline-flex">
          <Building2 size={11} /> {district.businessCount}
        </span>
      )}

      <span className={`text-xs font-medium hidden md:inline ${
        district.active ? 'text-emerald-700' : 'text-maroon-700/40'
      }`}>
        {district.active ? 'Aktif' : 'Pasif'}
      </span>

      <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
        <button
          onClick={onToggleActive}
          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[36px] ${
            district.active
              ? 'text-maroon-700/60 hover:bg-cream-200'
              : 'text-emerald-700 hover:bg-emerald-50'
          }`}
          title={district.active ? 'Pasifleştir' : 'Aktifleştir'}
        >
          {district.active ? 'Kapat' : 'Aç'}
        </button>
        <button
          onClick={onEdit}
          className="p-2 text-terra-600 hover:bg-terra-50 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
          title="Düzenle"
        >
          <Edit size={15} />
        </button>
        <button
          onClick={onDelete}
          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
          title="Sil"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// Form modalı — ekle / düzenle
// =============================================================================
function CityFormModal({ mode, initialData, onClose, onSubmit }) {
  const isEdit = mode === 'edit';
  const isAddDistrict = mode === 'add-district';

  const [name, setName] = useState(initialData?.name || '');
  const [district, setDistrict] = useState(initialData?.district || '');
  const [active, setActive] = useState(initialData?.active ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.body.classList.add('no-scroll');
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const title = isEdit
    ? 'İlçe Düzenle'
    : isAddDistrict
      ? `${initialData.name} - Yeni İlçe`
      : 'Yeni Şehir Ekle';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !district.trim()) {
      setError('Şehir ve ilçe adı zorunlu.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        district: district.trim(),
        active,
      };
      await onSubmit(payload);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Bir hata oluştu';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-maroon-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-cream-50 rounded-t-2xl sm:rounded-2xl shadow-lift overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-cream-200">
          <h3 className="font-display text-xl text-maroon-900">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 -mr-1 hover:bg-cream-100 rounded-lg transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest-2 text-maroon-700/60 font-semibold mb-1.5">
              Şehir
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="örn. Bitlis"
              disabled={isAddDistrict || submitting}
              className="input-field disabled:bg-cream-200 disabled:text-maroon-700/60"
              autoFocus={!isAddDistrict}
              maxLength={50}
            />
            {isAddDistrict && (
              <p className="text-xs text-maroon-700/50 mt-1.5">
                Aynı şehre yeni bir ilçe ekliyorsun, şehir adı değişmez.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest-2 text-maroon-700/60 font-semibold mb-1.5">
              İlçe
            </label>
            <input
              type="text"
              value={district}
              onChange={e => setDistrict(e.target.value)}
              placeholder="örn. Tatvan"
              disabled={submitting}
              className="input-field"
              autoFocus={isAddDistrict}
              maxLength={50}
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer p-3 bg-cream-100 rounded-xl">
            <input
              type="checkbox"
              checked={active}
              onChange={e => setActive(e.target.checked)}
              className="w-4 h-4 accent-terra-500"
            />
            <span className="text-sm text-maroon-800">
              <span className="font-semibold">Aktif</span> — public listede gözüksün
            </span>
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 btn-secondary"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 btn-primary"
            >
              {submitting ? 'Kaydediliyor...' : isEdit ? 'Kaydet' : 'Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =============================================================================
// Onay modalı — silme
// =============================================================================
function ConfirmDeleteModal({ city, onCancel, onConfirm }) {
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.body.classList.add('no-scroll');
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      document.removeEventListener('keydown', onKey);
    };
  }, [onCancel]);

  const hasBusinesses = city.businessCount > 0;

  const handleConfirm = async () => {
    if (hasBusinesses) return;
    setSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-maroon-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-cream-50 rounded-t-2xl sm:rounded-2xl shadow-lift overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-5 py-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center flex-shrink-0">
              <Trash2 size={18} className="text-rose-600" />
            </div>
            <h3 className="font-display text-xl text-maroon-900">İlçe Sil</h3>
          </div>

          <p className="text-sm text-maroon-800 mb-2">
            <span className="font-semibold">{city.name} / {city.district}</span> ilçesini silmek istediğine emin misin?
          </p>

          {hasBusinesses ? (
            <div className="flex items-start gap-2 p-3 mt-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>
                Bu ilçeye bağlı <strong>{city.businessCount} işletme</strong> var. Silmeden önce işletmeleri başka bir ilçeye taşı veya sil.
              </span>
            </div>
          ) : (
            <p className="text-xs text-maroon-700/60">Bu işlem geri alınamaz.</p>
          )}

          <div className="flex gap-2 pt-5">
            <button
              onClick={onCancel}
              disabled={submitting}
              className="flex-1 btn-secondary"
            >
              İptal
            </button>
            <button
              onClick={handleConfirm}
              disabled={submitting || hasBusinesses}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-rose-600 text-cream-50 font-semibold rounded-xl transition-all hover:bg-rose-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed tracking-tight"
              style={{ minHeight: 48 }}
            >
              {submitting ? 'Siliniyor...' : 'Sil'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
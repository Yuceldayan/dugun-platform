import { useEffect, useState } from 'react';
import { Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { priceInfoService } from '../../services/priceInfoService';
import VendorLayout from '../../components/vendor/VendorLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function VendorPrices() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    weddingMinPrice: '',
    weddingMaxPrice: '',
    engagementMinPrice: '',
    engagementMaxPrice: '',
    entertainmentMinPrice: '',
    entertainmentMaxPrice: '',
    currency: 'TL',
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const businessId = user?.businessId;

  useEffect(() => {
    if (!businessId) return;
    priceInfoService.get(businessId)
      .then(p => {
        if (p) {
          setForm({
            weddingMinPrice: p.weddingMinPrice || '',
            weddingMaxPrice: p.weddingMaxPrice || '',
            engagementMinPrice: p.engagementMinPrice || '',
            engagementMaxPrice: p.engagementMaxPrice || '',
            entertainmentMinPrice: p.entertainmentMinPrice || '',
            entertainmentMaxPrice: p.entertainmentMaxPrice || '',
            currency: p.currency || 'TL',
            notes: p.notes || '',
          });
        }
      })
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, [businessId]);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        weddingMinPrice: form.weddingMinPrice ? Number(form.weddingMinPrice) : null,
        weddingMaxPrice: form.weddingMaxPrice ? Number(form.weddingMaxPrice) : null,
        engagementMinPrice: form.engagementMinPrice ? Number(form.engagementMinPrice) : null,
        engagementMaxPrice: form.engagementMaxPrice ? Number(form.engagementMaxPrice) : null,
        entertainmentMinPrice: form.entertainmentMinPrice ? Number(form.entertainmentMinPrice) : null,
        entertainmentMaxPrice: form.entertainmentMaxPrice ? Number(form.entertainmentMaxPrice) : null,
        currency: form.currency || 'TL',
        notes: form.notes || null,
      };
      await priceInfoService.upsert(businessId, payload);
      setSuccess('Fiyatlar kaydedildi.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <VendorLayout title="Fiyatlar"><div className="py-20 flex justify-center"><LoadingSpinner /></div></VendorLayout>;
  }

  return (
    <VendorLayout title="Fiyatlar" subtitle="Düğün, nişan ve eğlence fiyatlarını ayarla">
      <form onSubmit={handleSave} className="max-w-2xl bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 space-y-6">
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

        <PriceGroup
          title="Düğün"
          minKey="weddingMinPrice"
          maxKey="weddingMaxPrice"
          form={form}
          update={update}
        />

        <PriceGroup
          title="Nişan"
          minKey="engagementMinPrice"
          maxKey="engagementMaxPrice"
          form={form}
          update={update}
        />

        <PriceGroup
          title="Eğlence"
          minKey="entertainmentMinPrice"
          maxKey="entertainmentMaxPrice"
          form={form}
          update={update}
        />

        <div className="grid sm:grid-cols-[120px_1fr] gap-4 pt-4 border-t border-cream-300">
          <div>
            <label className="block text-sm font-semibold text-maroon-900 mb-1.5">Para Birimi</label>
            <select
              value={form.currency}
              onChange={(e) => update('currency', e.target.value)}
              className="input-field"
            >
              <option value="TL">TL (₺)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-maroon-900 mb-1.5">
            Notlar <span className="font-normal text-xs text-maroon-700/50">(max 500 karakter)</span>
          </label>
          <textarea
            rows={3} maxLength={500}
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="Ör: Cuma-Cumartesi düğünleri için fiyatlar farklılık gösterir."
            className="input-field resize-none"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full">
          <Save size={18} />
          {saving ? 'Kaydediliyor...' : 'Fiyatları Kaydet'}
        </button>
      </form>
    </VendorLayout>
  );
}

function PriceGroup({ title, minKey, maxKey, form, update }) {
  return (
    <div>
      <h3 className="font-semibold text-maroon-900 mb-2">{title}</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-maroon-700/70 mb-1">Min ({form.currency})</label>
          <input
            type="number" min="0"
            value={form[minKey]}
            onChange={(e) => update(minKey, e.target.value)}
            className="input-field"
            placeholder="Ör: 25000"
          />
        </div>
        <div>
          <label className="block text-xs text-maroon-700/70 mb-1">Max ({form.currency})</label>
          <input
            type="number" min="0"
            value={form[maxKey]}
            onChange={(e) => update(maxKey, e.target.value)}
            className="input-field"
            placeholder="Ör: 60000"
          />
        </div>
      </div>
    </div>
  );
}

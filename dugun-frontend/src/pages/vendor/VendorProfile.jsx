import { useEffect, useState } from 'react';
import { Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import VendorLayout from '../../components/vendor/VendorLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';

export default function VendorProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', phone: '', whatsapp: '', email: '',
    minPrice: '', maxPrice: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    vendorService.getMe()
      .then(p => {
        setProfile(p);
        setForm({
          name: p.name || '',
          description: p.description || '',
          phone: p.phone || '',
          whatsapp: p.whatsapp || '',
          email: p.email || '',
          minPrice: p.minPrice || '',
          maxPrice: p.maxPrice || '',
        });
      })
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        phone: form.phone || null,
        whatsapp: form.whatsapp || null,
        email: form.email || null,
        minPrice: form.minPrice ? Number(form.minPrice) : null,
        maxPrice: form.maxPrice ? Number(form.maxPrice) : null,
      };
      await vendorService.updateMe(payload);
      setSuccess('Profil güncellendi.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <VendorLayout title="Profil"><div className="py-20 flex justify-center"><LoadingSpinner /></div></VendorLayout>;
  }

  return (
    <VendorLayout title="Profil" subtitle="İşletme bilgilerini düzenle">
      <form onSubmit={handleSubmit} className="max-w-2xl bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 space-y-5">
        {error && <Alert kind="error">{error}</Alert>}
        {success && <Alert kind="success">{success}</Alert>}

        <Field label="İşletme Adı">
          <input
            type="text" required maxLength={100}
            value={form.name} onChange={(e) => update('name', e.target.value)}
            className="input-field"
          />
        </Field>

        <Field label="Açıklama" hint="Min 20, max 2000 karakter">
          <textarea
            required minLength={20} maxLength={2000} rows={5}
            value={form.description} onChange={(e) => update('description', e.target.value)}
            className="input-field resize-none"
          />
          <p className="text-xs text-maroon-700/50 mt-1">{form.description.length} / 2000</p>
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Telefon">
            <input
              type="tel"
              value={form.phone} onChange={(e) => update('phone', e.target.value)}
              className="input-field" placeholder="905001112233"
            />
          </Field>
          <Field label="WhatsApp">
            <input
              type="tel"
              value={form.whatsapp} onChange={(e) => update('whatsapp', e.target.value)}
              className="input-field" placeholder="905001112233"
            />
          </Field>
        </div>

        <Field label="E-posta" hint="Opsiyonel">
          <input
            type="email"
            value={form.email} onChange={(e) => update('email', e.target.value)}
            className="input-field"
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Min Fiyat (₺)">
            <input
              type="number" min="0"
              value={form.minPrice} onChange={(e) => update('minPrice', e.target.value)}
              className="input-field"
            />
          </Field>
          <Field label="Max Fiyat (₺)">
            <input
              type="number" min="0"
              value={form.maxPrice} onChange={(e) => update('maxPrice', e.target.value)}
              className="input-field"
            />
          </Field>
        </div>

        {profile && (
          <div className="text-xs text-maroon-700/60 italic bg-cream-100 p-3 rounded-lg">
            ℹ Kategori ({profile.category}) ve şehir ({profile.cityName}) yalnızca admin tarafından değiştirilebilir.
            Değişiklik için admin&apos;le iletişime geç.
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary w-full">
          <Save size={18} />
          {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </form>
    </VendorLayout>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-maroon-900 mb-1.5">
        {label} {hint && <span className="ml-1 text-xs font-normal text-maroon-700/50">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function Alert({ kind, children }) {
  const kinds = {
    error: { icon: AlertCircle, bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-800' },
    success: { icon: CheckCircle2, bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800' },
  };
  const c = kinds[kind] || kinds.error;
  const Icon = c.icon;
  return (
    <div className={`flex items-start gap-2 p-3 ${c.bg} ${c.text} border ${c.border} rounded-xl text-sm`}>
      <Icon size={16} className="mt-0.5 flex-shrink-0" />
      {children}
    </div>
  );
}

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, AlertCircle, CheckCircle2, Building2, Mail, Lock, Phone, MapPin, ChevronRight, Sparkles } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useCities } from '../store/CityContext';
import { CATEGORIES } from '../utils/constants';
import { extractError } from '../services/api';

export default function AddBusinessPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { cities, cityNames, loaded } = useCities();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    businessName: '',
    description: '',
    phone: '',
    whatsapp: '',
    category: '',
    cityName: '',
    cityId: null,
  });

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const districts = form.cityName ? cities.filter(c => c.name === form.cityName) : [];

  const validateStep1 = () => {
    if (!form.email || !form.email.includes('@')) return 'Geçerli bir e-posta gir.';
    if (!form.password || form.password.length < 6) return 'Şifre en az 6 karakter olmalı.';
    return null;
  };

  const validateStep2 = () => {
    if (!form.businessName || form.businessName.length < 2) return 'İşletme adı zorunlu.';
    if (!form.category) return 'Kategori seç.';
    if (!form.description || form.description.length < 20) return 'Açıklama en az 20 karakter olmalı.';
    if (!form.phone && !form.whatsapp) return 'Telefon veya WhatsApp en az biri zorunlu.';
    if (!form.cityId) return 'Şehir / ilçe seç.';
    return null;
  };

  const handleNext = () => {
    setError('');
    const v = validateStep1();
    if (v) { setError(v); return; }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const v = validateStep2();
    if (v) { setError(v); return; }

    setSubmitting(true);
    try {
      const payload = {
        email: form.email.trim(),
        password: form.password,
        businessName: form.businessName.trim(),
        description: form.description.trim(),
        phone: form.phone || null,
        whatsapp: form.whatsapp || null,
        category: form.category,
        cityId: Number(form.cityId),
      };
      await register(payload);
      // Direkt panel'e yönlendir
      navigate('/panel', { replace: true, state: { welcome: true } });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-100 min-h-[calc(100vh-5rem)]">
      {/* Header section */}
      <section className="relative bg-gradient-to-br from-maroon-900 via-terra-700 to-terra-500 py-12 md:py-20 text-cream-50 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-saffron-500/20 rounded-full blur-3xl" />
        <div className="container-x px-4 sm:px-6 lg:px-12 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 bg-cream-50/10 backdrop-blur-sm border border-cream-50/20 rounded-full">
              <Sparkles size={12} className="text-saffron-400" />
              <span className="text-xs uppercase tracking-[0.2em]">Hizmet Verenler İçin</span>
            </div>
            <h1 className="h-display text-4xl md:text-6xl leading-tight mb-3 text-balance">
              İşletmeni <span className="italic text-saffron-400">ücretsiz</span> ekle
            </h1>
            <p className="text-base md:text-lg text-cream-100/80 max-w-xl">
              2 adımda profilini oluştur, doğrudan müşterilerle buluş.
              Komisyon yok, gizli ücret yok.
            </p>
          </div>
        </div>
      </section>

      <div className="container-x px-4 sm:px-6 lg:px-12 py-10 md:py-16">
        <div className="max-w-2xl mx-auto">
          {/* Stepper */}
          <div className="flex items-center justify-center gap-2 mb-10">
            <StepDot active={step >= 1} done={step > 1} num={1} label="Hesap" />
            <div className={`h-px w-12 transition-colors ${step >= 2 ? 'bg-terra-500' : 'bg-cream-300'}`} />
            <StepDot active={step >= 2} done={false} num={2} label="İşletme" />
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-2 p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <div className="bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 animate-fade-up">
              <h2 className="h-display text-2xl text-maroon-900 mb-1">Hesap Bilgileri</h2>
              <p className="text-sm text-maroon-700/70 mb-6">
                Giriş bilgilerinle profilini yönetebileceksin.
              </p>

              <div className="space-y-4">
                <Field label="E-posta" icon={<Mail size={18} />}>
                  <input
                    type="email" required autoComplete="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="ornek@email.com"
                    className="input-field pl-11"
                  />
                </Field>

                <Field label="Şifre" hint="En az 6 karakter" icon={<Lock size={18} />}>
                  <input
                    type="password" required autoComplete="new-password" minLength={6}
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    placeholder="••••••••"
                    className="input-field pl-11"
                  />
                </Field>
              </div>

              <button onClick={handleNext} className="btn-primary w-full mt-6">
                Devam Et
                <ArrowRight size={18} />
              </button>

              <p className="text-center text-sm text-maroon-700/70 mt-6">
                Zaten hesabın var mı? <Link to="/giris" className="text-terra-600 font-semibold hover:underline">Giriş yap</Link>
              </p>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 animate-fade-up">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm text-maroon-700/60 hover:text-terra-600 mb-2"
              >
                ← Geri
              </button>
              <h2 className="h-display text-2xl text-maroon-900 mb-1">İşletme Bilgileri</h2>
              <p className="text-sm text-maroon-700/70 mb-6">
                Bu bilgiler profilinde gösterilir. Sonradan düzenleyebilirsin.
              </p>

              <div className="space-y-4">
                <Field label="İşletme Adı" icon={<Building2 size={18} />}>
                  <input
                    type="text" required maxLength={100}
                    value={form.businessName}
                    onChange={(e) => update('businessName', e.target.value)}
                    placeholder="Ör: Hakkari Halay Ekibi"
                    className="input-field pl-11"
                  />
                </Field>

                <Field label="Kategori">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {CATEGORIES.map(c => (
                      <button
                        key={c.type}
                        type="button"
                        onClick={() => update('category', c.type)}
                        className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                          form.category === c.type
                            ? 'bg-terra-500 text-cream-50 border-terra-500'
                            : 'bg-cream-50 text-maroon-800 border-cream-300 hover:border-terra-300'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Kısa Açıklama" hint="Min 20, max 2000 karakter">
                  <textarea
                    required rows={4} minLength={20} maxLength={2000}
                    value={form.description}
                    onChange={(e) => update('description', e.target.value)}
                    placeholder="Hizmetlerini ve deneyimini birkaç cümleyle anlat..."
                    className="input-field resize-none"
                  />
                  <p className="text-xs text-maroon-700/50 mt-1">
                    {form.description.length} / 2000
                  </p>
                </Field>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Telefon" icon={<Phone size={18} />} hint="Opsiyonel">
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="905001112233"
                      className="input-field pl-11"
                    />
                  </Field>

                  <Field label="WhatsApp" icon={<Phone size={18} />} hint="Opsiyonel">
                    <input
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => update('whatsapp', e.target.value)}
                      placeholder="905001112233"
                      className="input-field pl-11"
                    />
                  </Field>
                </div>
                <p className="-mt-2 text-xs text-maroon-700/60">
                  💡 Telefon veya WhatsApp&apos;tan en az biri zorunlu.
                </p>

                <Field label="Şehir" icon={<MapPin size={18} />}>
                  <select
                    required
                    value={form.cityName}
                    onChange={(e) => {
                      update('cityName', e.target.value);
                      update('cityId', null);
                    }}
                    className="input-field pl-11"
                  >
                    <option value="">Şehir seç</option>
                    {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>

                {form.cityName && (
                  <Field label="İlçe">
                    <select
                      required
                      value={form.cityId || ''}
                      onChange={(e) => update('cityId', e.target.value)}
                      className="input-field"
                    >
                      <option value="">İlçe seç</option>
                      {districts.map(d => (
                        <option key={d.id} value={d.id}>{d.district}</option>
                      ))}
                    </select>
                  </Field>
                )}
              </div>

              <button type="submit" disabled={submitting || !loaded} className="btn-primary w-full mt-8">
                {submitting ? 'Kaydediliyor...' : (
                  <>
                    İşletmeyi Oluştur
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>

              <p className="text-xs text-maroon-700/60 text-center mt-4">
                Profilin admin onayından sonra yayına alınır.
                Eksik foto, video veya açıklama yayınlanmaya engeldir.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function StepDot({ active, done, num, label }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`relative w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
        done
          ? 'bg-terra-500 text-cream-50'
          : active
          ? 'bg-terra-500 text-cream-50 ring-4 ring-terra-100'
          : 'bg-cream-300 text-maroon-700/50'
      }`}>
        {done ? <CheckCircle2 size={16} /> : num}
      </div>
      <span className={`text-sm font-semibold hidden sm:inline ${active ? 'text-maroon-900' : 'text-maroon-700/40'}`}>
        {label}
      </span>
    </div>
  );
}

function Field({ label, hint, icon, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="block text-sm font-semibold text-maroon-900">{label}</label>
        {hint && <span className="text-xs text-maroon-700/50">{hint}</span>}
      </div>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-3.5 text-maroon-700/40 pointer-events-none">
            {icon}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

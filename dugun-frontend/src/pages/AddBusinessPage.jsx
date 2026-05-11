import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Building2, Mail, Lock, Phone, MapPin, Sparkles } from 'lucide-react';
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
      navigate('/panel', { replace: true, state: { welcome: true } });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-50 min-h-[calc(100vh-5rem)]">

      {/* ─── Slim editorial header ─── */}
      <section className="relative bg-cream-100 border-b border-stone-200 overflow-hidden">
        <div className="absolute inset-0 bg-radial-warm opacity-60 pointer-events-none" />
        <div className="container-x px-4 sm:px-6 lg:px-12 py-12 md:py-16 relative">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">
              <Sparkles size={12} className="text-gold-500" />
              Hizmet Verenler İçin
            </p>
            <h1 className="h-display text-display-md text-ink mb-4 text-balance">
              İşletmeni{' '}
              <span className="display-italic text-rose-600">ücretsiz</span>{' '}
              ekle
            </h1>
            <p className="text-base md:text-lg text-stone-600 max-w-xl text-pretty">
              2 adımda profilini oluştur, müşterilerle doğrudan WhatsApp üzerinden buluş.
              Komisyon yok, gizli ücret yok.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Form ─── */}
      <section className="container-x px-4 sm:px-6 lg:px-12 py-10 md:py-14">
        <div className="max-w-2xl mx-auto">

          {/* Stepper */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 mb-10">
            <StepDot active={step >= 1} done={step > 1} num={1} label="Hesap" />
            <div className={`h-px flex-1 max-w-[80px] sm:max-w-[120px] transition-colors duration-300 ${step >= 2 ? 'bg-rose-500' : 'bg-stone-200'}`} />
            <StepDot active={step >= 2} done={false} num={2} label="İşletme" />
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-6 flex items-start gap-2.5 p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm animate-fade-in">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span className="text-pretty">{error}</span>
            </div>
          )}

          {/* ─── Step 1 ─── */}
          {step === 1 && (
            <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8 md:p-10 animate-fade-up">
              <h2 className="h-display text-2xl sm:text-3xl text-ink mb-1.5">Hesap Bilgileri</h2>
              <p className="text-sm text-stone-600 mb-7">
                Bu bilgilerle profiline giriş yapacaksın.
              </p>

              <div className="space-y-5">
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

              <button onClick={handleNext} className="btn-primary w-full mt-7">
                Devam Et
                <ArrowRight size={18} />
              </button>

              <p className="text-center text-sm text-stone-600 mt-6">
                Zaten hesabın var mı?{' '}
                <Link to="/giris" className="link">Giriş yap</Link>
              </p>
            </div>
          )}

          {/* ─── Step 2 ─── */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-card p-6 sm:p-8 md:p-10 animate-fade-up">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-rose-600 mb-3 transition-colors"
              >
                <ArrowLeft size={14} /> Geri
              </button>
              <h2 className="h-display text-2xl sm:text-3xl text-ink mb-1.5">İşletme Bilgileri</h2>
              <p className="text-sm text-stone-600 mb-7">
                Bu bilgiler profilinde gösterilir. Sonradan düzenleyebilirsin.
              </p>

              <div className="space-y-6">
                <Field label="İşletme Adı" icon={<Building2 size={18} />}>
                  <input
                    type="text" required maxLength={100}
                    value={form.businessName}
                    onChange={(e) => update('businessName', e.target.value)}
                    placeholder="Ör: Atölye Stüdyo"
                    className="input-field pl-11"
                  />
                </Field>

                {/* Category — modern grid */}
                <Field label="Kategori">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {CATEGORIES.map(c => (
                      <button
                        key={c.type}
                        type="button"
                        onClick={() => update('category', c.type)}
                        className={`px-3 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 text-center ${
                          form.category === c.type
                            ? 'bg-rose-500 text-cream-50 border-rose-500 shadow-soft'
                            : 'bg-cream-50 text-stone-700 border-stone-200 hover:border-rose-300 hover:bg-rose-50/50 hover:text-rose-700'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Kısa Açıklama" hint={`${form.description.length} / 2000`}>
                  <textarea
                    required rows={5} minLength={20} maxLength={2000}
                    value={form.description}
                    onChange={(e) => update('description', e.target.value)}
                    placeholder="Hizmetlerini ve deneyimini birkaç cümleyle anlat. Örn: kaç yıldır iş yapıyorsun, neyi farklı yapıyorsun, hangi tip etkinliklere uygun..."
                    className="input-field resize-none leading-relaxed"
                  />
                  <p className="text-xs text-stone-500 mt-1.5">
                    En az 20 karakter. Detaylı açıklama daha çok müşteri çeker.
                  </p>
                </Field>

                {/* İletişim — Phone + WhatsApp */}
                <div>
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
                  <p className="mt-2 text-xs text-stone-500 inline-flex items-start gap-1.5">
                    <span className="text-rose-500">●</span>
                    Telefon veya WhatsApp&apos;tan en az biri zorunlu.
                  </p>
                </div>

                {/* Şehir + ilçe */}
                <div className="grid sm:grid-cols-2 gap-4">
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

                  {form.cityName ? (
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
                  ) : (
                    <div className="hidden sm:flex items-end pb-3">
                      <p className="text-xs text-stone-400">İlçe için önce şehir seç</p>
                    </div>
                  )}
                </div>
              </div>

              <button type="submit" disabled={submitting || !loaded} className="btn-primary w-full mt-8">
                {submitting ? 'Kaydediliyor...' : (
                  <>
                    İşletmeyi Oluştur
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>

              <p className="text-xs text-stone-500 text-center mt-4 text-pretty max-w-md mx-auto leading-relaxed">
                Profilin admin onayından sonra yayına alınır. Eksik foto, video veya açıklama yayınlanmaya engeldir.
              </p>
            </form>
          )}

        </div>
      </section>
    </div>
  );
}

function StepDot({ active, done, num, label }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div className={`relative w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
        done
          ? 'bg-rose-500 text-cream-50 shadow-soft'
          : active
          ? 'bg-rose-500 text-cream-50 ring-4 ring-rose-100 shadow-soft'
          : 'bg-stone-100 text-stone-500 border border-stone-200'
      }`}>
        {done ? <CheckCircle2 size={16} /> : num}
      </div>
      <span className={`text-sm font-semibold hidden sm:inline transition-colors ${active || done ? 'text-ink' : 'text-stone-400'}`}>
        {label}
      </span>
    </div>
  );
}

function Field({ label, hint, icon, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <label className="block text-sm font-semibold text-ink">{label}</label>
        {hint && <span className="text-xs text-stone-500 tabular-nums">{hint}</span>}
      </div>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">
            {icon}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}
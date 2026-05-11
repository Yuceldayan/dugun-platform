import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { extractError } from '../services/api';
import Logo from '../components/common/Logo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (user.role === 'VENDOR') {
        navigate('/panel');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-2 bg-cream-50">

      {/* ─── Left: editorial dark panel (lg+) ─── */}
      <div className="relative hidden lg:flex bg-ink p-10 xl:p-14 text-cream-50 overflow-hidden">
        {/* atmosfer — radial accents, kilim yok */}
        <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] bg-rose-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-[24rem] h-[24rem] bg-gold-500/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-grain opacity-[0.35] pointer-events-none mix-blend-overlay" />

        {/* dekoratif büyük italic harf — düğün rehberi içinden */}
        <span aria-hidden
              className="absolute right-8 top-1/2 -translate-y-1/2 font-display italic font-light
                         text-[18rem] xl:text-[22rem] leading-none text-cream-50/[0.04] select-none pointer-events-none">
          d
        </span>

        <div className="relative flex flex-col justify-between w-full z-10">
          <Logo variant="light" />

          <div className="max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-widest-2 text-gold-400 mb-4
                          inline-flex items-center gap-2.5">
              <span className="block w-4 h-px bg-gold-400/60" />
              Vendor / Admin Girişi
            </p>
            <h2 className="h-display text-4xl xl:text-5xl leading-[1.05] mb-5 text-balance">
              Profilini yönet,{' '}
              <span className="display-italic text-gold-300">müşterinle buluş</span>.
            </h2>
            <p className="text-stone-300 text-pretty leading-relaxed">
              Müsaitliğini güncelle, fotoğraf ve video yükle, fiyatlarını ayarla.
              Tüm taleplerin doğrudan WhatsApp'ına gelsin — komisyonsuz, aracısız.
            </p>
          </div>

          <p className="text-xs text-stone-400">
            © {new Date().getFullYear()} Düğün Platformu — Türkiye
          </p>
        </div>
      </div>

      {/* ─── Right: form ─── */}
      <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">
        <div className="w-full max-w-md">

          {/* mobile logo */}
          <div className="lg:hidden mb-10 flex justify-center">
            <Logo />
          </div>

          {/* Header */}
          <div className="mb-8">
            <p className="eyebrow mb-3">Giriş Yap</p>
            <h1 className="h-display text-3xl md:text-4xl text-ink mb-2 text-balance">
              Tekrar hoş <span className="display-italic text-rose-600">geldin</span>
            </h1>
            <p className="text-stone-600">
              E-posta ve şifrenle hesabına gir.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm animate-fade-in">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-ink mb-1.5">
                E-posta
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-11"
                  placeholder="ornek@email.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-ink mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-11 pr-11"
                  placeholder="••••••••"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-stone-400 hover:text-rose-600 rounded-lg transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full mt-6"
            >
              {submitting ? 'Giriş yapılıyor...' : (
                <>
                  Giriş Yap
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* divider + register */}
          <div className="mt-8 pt-6 border-t border-stone-200 text-center">
            <p className="text-sm text-stone-600 mb-3">
              Henüz işletme profilin yok mu?
            </p>
            <Link to="/isletme-ekle" className="btn-secondary">
              Ücretsiz İşletme Ekle
            </Link>
          </div>

          {/* Demo hint — daha sade */}
          <div className="mt-6 p-4 bg-cream-100 border border-stone-200 rounded-xl text-xs text-stone-600">
            <p className="font-semibold text-stone-800 mb-1">İlk admin hesabı:</p>
            <p className="font-mono text-[11px] tracking-tight">admin@platform.com / admin123</p>
            <p className="mt-1.5 italic text-stone-500">
              Backend ilk açılışta otomatik oluşturur — production&apos;da şifreyi değiştir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
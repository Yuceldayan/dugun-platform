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
      // Eğer originpath varsa oraya, yoksa role'a göre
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
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-2">
      {/* Left — illustrative panel */}
      <div className="relative hidden lg:flex bg-gradient-to-br from-maroon-900 via-terra-700 to-terra-500 p-12 text-cream-50 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-saffron-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-terra-300/20 rounded-full blur-3xl" />

        <svg className="absolute top-12 right-12 w-32 h-32 opacity-15" viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="0.5">
          <path d="M50 5 L95 50 L50 95 L5 50 Z" />
          <path d="M50 20 L80 50 L50 80 L20 50 Z" />
          <path d="M50 35 L65 50 L50 65 L35 50 Z" />
        </svg>

        <div className="relative flex flex-col justify-between w-full">
          <Logo variant="light" />

          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-saffron-300 mb-3">
              — Vendor / Admin Girişi —
            </p>
            <h2 className="h-display text-4xl xl:text-5xl leading-tight mb-4">
              Profilini yönet,{' '}
              <span className="italic text-saffron-400">müşterinle buluş</span>
            </h2>
            <p className="text-cream-100/80 max-w-md">
              Müsaitliğini güncelle, fotoğraf ve video yükle, fiyatlarını ayarla.
              Tüm taleplerin doğrudan WhatsApp&apos;ına gelsin.
            </p>
          </div>

          <p className="text-xs text-cream-100/50">
            © {new Date().getFullYear()} Düğün Platformu
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center p-6 md:p-12 bg-cream-100">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo />
          </div>

          <div className="mb-8">
            <h1 className="h-display text-3xl md:text-4xl text-maroon-900 mb-2">
              Tekrar hoş geldin
            </h1>
            <p className="text-maroon-700/70">
              Email ve şifrenle giriş yap.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-maroon-900 mb-1.5">
                E-posta
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-maroon-700/40" />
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
              <label className="block text-sm font-semibold text-maroon-900 mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-maroon-700/40" />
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-maroon-700/50 hover:text-maroon-700"
                  tabIndex={-1}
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

          <div className="mt-8 pt-6 border-t border-cream-300 text-center">
            <p className="text-sm text-maroon-700/70 mb-3">
              Henüz işletme profilin yok mu?
            </p>
            <Link to="/isletme-ekle" className="btn-secondary">
              Ücretsiz İşletme Ekle
            </Link>
          </div>

          {/* Demo creds hint */}
          <div className="mt-6 p-4 bg-cream-50 border border-cream-300 rounded-xl text-xs text-maroon-700/60">
            <p className="font-semibold text-maroon-800 mb-1">İlk admin hesabı:</p>
            <p><span className="font-mono">admin@platform.com</span> / <span className="font-mono">admin123</span></p>
            <p className="mt-1 italic">Backend ilk açılışta otomatik oluşturur — production&apos;da şifreyi değiştir.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

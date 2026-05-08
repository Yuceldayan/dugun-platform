/**
 * GirisPage — Login Sayfası
 * E-posta + şifre, client-side validasyon, sosyal giriş UI
 */
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { loginSchema } from '../../utils/validation';
import './AuthPages.css';

export default function GirisPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: null }));
    if (errors.genel) setErrors(p => ({ ...p, genel: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, errors: errs } = loginSchema(form);
    if (!isValid) { setErrors(errs); return; }

    setLoading(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setErrors({ genel: err.status === 401
        ? 'E-posta veya şifre hatalı. Lütfen tekrar deneyin.'
        : err.message || 'Giriş yapılamadı.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
      </div>

      <div className="auth-card glass-card">
        {/* Logo */}
        <Link to="/" className="auth-logo" aria-label="Ana sayfaya git">
          <span>💍</span>
          <span>Düğün Platformu</span>
        </Link>

        <h1 className="auth-title">Hoş Geldiniz</h1>
        <p className="auth-subtitle">Hesabınıza giriş yapın</p>

        {errors.genel && (
          <div className="auth-error-banner" role="alert">
            ⚠️ {errors.genel}
          </div>
        )}

        <form id="giris-formu" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="giris-email" className="form-label">E-posta Adresi</label>
            <input
              id="giris-email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'form-input--error' : ''}`}
              placeholder="ornek@email.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              aria-describedby={errors.email ? 'giris-email-error' : undefined}
            />
            {errors.email && (
              <span id="giris-email-error" className="form-error" role="alert">⚠ {errors.email}</span>
            )}
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <div className="auth-label-row">
              <label htmlFor="giris-sifre" className="form-label">Şifre</label>
              <Link to="/sifremi-unuttum" className="auth-forgot">Şifremi Unuttum</Link>
            </div>
            <div className="auth-input-wrap">
              <input
                id="giris-sifre"
                name="password"
                type={showPass ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                aria-describedby={errors.password ? 'giris-sifre-error' : undefined}
              />
              <button
                type="button"
                className="auth-show-pass"
                onClick={() => setShowPass(v => !v)}
                aria-label={showPass ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && (
              <span id="giris-sifre-error" className="form-error" role="alert">⚠ {errors.password}</span>
            )}
          </div>

          <button
            type="submit"
            id="giris-btn"
            className="btn btn--primary btn--full btn--lg"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? (
              <><div className="spinner" style={{ width:20,height:20,borderWidth:2 }} /> Giriş yapılıyor...</>
            ) : 'Giriş Yap'}
          </button>
        </form>

        <p className="auth-switch">
          Hesabınız yok mu? {' '}
          <Link to="/kayit" className="auth-switch__link">Üye Olun</Link>
        </p>
      </div>
    </div>
  );
}

/**
 * KayitPage — Üye Kayıt Sayfası
 * Ad, soyad, email, telefon, şifre, KVKK onayı
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { registerSchema, formatTelefon } from '../../utils/validation';
import './AuthPages.css';

export default function KayitPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    ad: '', soyad: '', email: '', telefon: '',
    password: '', passwordConfirm: '', kvkkOnay: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let val = type === 'checkbox' ? checked : value;
    if (name === 'telefon') val = formatTelefon(value);
    setForm(p => ({ ...p, [name]: val }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: null }));
    if (errors.genel) setErrors(p => ({ ...p, genel: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, errors: errs } = registerSchema(form);
    if (!isValid) { setErrors(errs); return; }

    setLoading(true);
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setErrors({
        genel: err.status === 409
          ? 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.'
          : err.message || 'Kayıt oluşturulamadı.',
      });
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ id, name, label, type='text', placeholder, autoComplete }) => (
    <div className="form-group">
      <label htmlFor={id} className="form-label">{label}</label>
      <input
        id={id} name={name} type={type}
        className={`form-input ${errors[name] ? 'form-input--error' : ''}`}
        placeholder={placeholder}
        value={form[name]} onChange={handleChange}
        autoComplete={autoComplete}
        aria-describedby={errors[name] ? `${id}-error` : undefined}
      />
      {errors[name] && <span id={`${id}-error`} className="form-error" role="alert">⚠ {errors[name]}</span>}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
      </div>

      <div className="auth-card auth-card--wide glass-card">
        <Link to="/" className="auth-logo" aria-label="Ana sayfaya git">
          <span>💍</span>
          <span>Düğün Platformu</span>
        </Link>

        <h1 className="auth-title">Üye Olun</h1>
        <p className="auth-subtitle">Binlerce mekan arasından hayalinizdeki düğünü bulun</p>

        {errors.genel && (
          <div className="auth-error-banner" role="alert">⚠️ {errors.genel}</div>
        )}

        <form id="kayit-formu" onSubmit={handleSubmit} noValidate>
          <div className="auth-grid">
            <Field id="kayit-ad"    name="ad"    label="Ad *"    placeholder="Adınız"   autoComplete="given-name" />
            <Field id="kayit-soyad" name="soyad" label="Soyad *" placeholder="Soyadınız" autoComplete="family-name" />
            <Field id="kayit-email" name="email" label="E-posta *" type="email" placeholder="ornek@email.com" autoComplete="email" />
            <Field id="kayit-tel"   name="telefon" label="Telefon *" type="tel" placeholder="05XX XXX XX XX" autoComplete="tel" />

            {/* Şifre */}
            <div className="form-group">
              <label htmlFor="kayit-sifre" className="form-label">Şifre *</label>
              <div className="auth-input-wrap">
                <input
                  id="kayit-sifre" name="password"
                  type={showPass ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                  placeholder="En az 8 karakter"
                  value={form.password} onChange={handleChange}
                  autoComplete="new-password"
                  aria-describedby={errors.password ? 'kayit-sifre-error' : 'kayit-sifre-hint'}
                />
                <button type="button" className="auth-show-pass" onClick={() => setShowPass(v => !v)} aria-label="Şifreyi göster/gizle">
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
              <span id="kayit-sifre-hint" className="form-hint">En az 8 karakter, büyük/küçük harf ve rakam içermelidir.</span>
              {errors.password && <span id="kayit-sifre-error" className="form-error" role="alert">⚠ {errors.password}</span>}
            </div>

            {/* Şifre Tekrar */}
            <div className="form-group">
              <label htmlFor="kayit-sifre2" className="form-label">Şifre Tekrar *</label>
              <input
                id="kayit-sifre2" name="passwordConfirm"
                type={showPass ? 'text' : 'password'}
                className={`form-input ${errors.passwordConfirm ? 'form-input--error' : ''}`}
                placeholder="Şifrenizi tekrar girin"
                value={form.passwordConfirm} onChange={handleChange}
                autoComplete="new-password"
                aria-describedby={errors.passwordConfirm ? 'kayit-sifre2-error' : undefined}
              />
              {errors.passwordConfirm && <span id="kayit-sifre2-error" className="form-error" role="alert">⚠ {errors.passwordConfirm}</span>}
            </div>
          </div>

          {/* KVKK */}
          <div className="form-group" style={{ marginTop: 8 }}>
            <label className={`auth-check ${errors.kvkkOnay ? 'auth-check--error' : ''}`}>
              <input
                type="checkbox" name="kvkkOnay"
                checked={form.kvkkOnay} onChange={handleChange}
                id="kvkk-onay"
                aria-describedby={errors.kvkkOnay ? 'kvkk-error' : undefined}
              />
              <span>
                <Link to="/kvkk" target="_blank" className="auth-switch__link">KVKK Aydınlatma Metni</Link>
                'ni ve{' '}
                <Link to="/kullanim-sartlari" target="_blank" className="auth-switch__link">Kullanım Şartları</Link>
                'nı okudum, kabul ediyorum. *
              </span>
            </label>
            {errors.kvkkOnay && <span id="kvkk-error" className="form-error" role="alert">⚠ {errors.kvkkOnay}</span>}
          </div>

          <button
            type="submit"
            id="kayit-btn"
            className="btn btn--primary btn--full btn--lg"
            disabled={loading}
            style={{ marginTop: 16 }}
          >
            {loading ? (
              <><div className="spinner" style={{ width:20,height:20,borderWidth:2 }} /> Kaydediliyor...</>
            ) : '🎊 Ücretsiz Üye Ol'}
          </button>
        </form>

        <p className="auth-switch">
          Zaten hesabınız var mı?{' '}
          <Link to="/giris" className="auth-switch__link">Giriş Yapın</Link>
        </p>
      </div>
    </div>
  );
}

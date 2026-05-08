/**
 * RezervasyonModal — Rezervasyon / İletişim talebi formu
 * Client-side validasyon → backend POST /api/rezervasyonlar
 */
import { useState } from 'react';
import { rezervasyonService } from '../../services/api';
import { rezervasyonSchema, isFutureDate, formatTelefon } from '../../utils/validation';
import './RezervasyonModal.css';

export default function RezervasyonModal({ mekan, onClose }) {
  const [form, setForm] = useState({
    ad: '', email: '', telefon: '',
    tarih: '', kisiSayisi: '', notlar: '',
    iletisimTipi: 'REZERVASYON',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const val = name === 'telefon' ? formatTelefon(value) : value;
    setForm(prev => ({ ...prev, [name]: val }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, errors: errs } = rezervasyonSchema(form);
    if (!isValid) { setErrors(errs); return; }

    if (!isFutureDate(form.tarih)) {
      setErrors(prev => ({ ...prev, tarih: 'Düğün tarihi bugün veya gelecekte olmalıdır.' }));
      return;
    }

    setLoading(true);
    try {
      await rezervasyonService.create({ ...form, mekanId: mekan.id });
      setSuccess(true);
    } catch (err) {
      setErrors({ genel: err.message || 'Talep gönderilemedi. Lütfen tekrar deneyin.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="rezervasyon-modal-title">
      <div className="modal rezervasyon-modal" onClick={e => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Kapat">×</button>

        {success ? (
          <div className="rezervasyon-success">
            <div className="rezervasyon-success__icon" aria-hidden="true">🎉</div>
            <h2 id="rezervasyon-modal-title">Talebiniz Alındı!</h2>
            <p>
              <strong>{mekan.ad}</strong> için rezervasyon talebiniz başarıyla gönderildi.
              Mekan sahibi en kısa sürede <strong>{form.email}</strong> adresine dönüş yapacaktır.
            </p>
            <button className="btn btn--primary btn--full" onClick={onClose}>Kapat</button>
          </div>
        ) : (
          <>
            <div className="rezervasyon-modal__header">
              <h2 id="rezervasyon-modal-title" className="rezervasyon-modal__title">
                📅 Rezervasyon / İletişim Talebi
              </h2>
              <p className="rezervasyon-modal__mekan">{mekan.ad} — {mekan.il}</p>
            </div>

            {errors.genel && (
              <div className="form-error-banner" role="alert">⚠️ {errors.genel}</div>
            )}

            <form id="rezervasyon-form" onSubmit={handleSubmit} noValidate>
              {/* İletişim tipi */}
              <div className="form-group" style={{ marginBottom: 20 }}>
                <span className="form-label">Talep Türü</span>
                <div className="iletisim-tipi-group">
                  {[
                    { value: 'REZERVASYON', label: '📅 Rezervasyon Talebi' },
                    { value: 'BILGI',       label: 'ℹ️ Bilgi Al' },
                    { value: 'FIYAT',       label: '💰 Fiyat Teklifi' },
                  ].map(t => (
                    <label key={t.value} className={`iletisim-tipi-btn ${form.iletisimTipi === t.value ? 'iletisim-tipi-btn--active' : ''}`}>
                      <input type="radio" name="iletisimTipi" value={t.value} checked={form.iletisimTipi === t.value} onChange={handleChange} className="sr-only" />
                      {t.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="rezervasyon-form-grid">
                {/* Ad Soyad */}
                <div className="form-group">
                  <label htmlFor="rez-ad" className="form-label">Ad Soyad *</label>
                  <input
                    id="rez-ad" name="ad" type="text"
                    className={`form-input ${errors.ad ? 'form-input--error' : ''}`}
                    placeholder="Ad Soyad"
                    value={form.ad} onChange={handleChange}
                    autoComplete="name"
                    aria-describedby={errors.ad ? 'rez-ad-error' : undefined}
                  />
                  {errors.ad && <span id="rez-ad-error" className="form-error" role="alert">⚠ {errors.ad}</span>}
                </div>

                {/* Telefon */}
                <div className="form-group">
                  <label htmlFor="rez-telefon" className="form-label">Telefon *</label>
                  <input
                    id="rez-telefon" name="telefon" type="tel"
                    className={`form-input ${errors.telefon ? 'form-input--error' : ''}`}
                    placeholder="05XX XXX XX XX"
                    value={form.telefon} onChange={handleChange}
                    autoComplete="tel"
                    aria-describedby={errors.telefon ? 'rez-tel-error' : undefined}
                  />
                  {errors.telefon && <span id="rez-tel-error" className="form-error" role="alert">⚠ {errors.telefon}</span>}
                </div>

                {/* E-posta */}
                <div className="form-group">
                  <label htmlFor="rez-email" className="form-label">E-posta *</label>
                  <input
                    id="rez-email" name="email" type="email"
                    className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                    placeholder="ornek@email.com"
                    value={form.email} onChange={handleChange}
                    autoComplete="email"
                    aria-describedby={errors.email ? 'rez-email-error' : undefined}
                  />
                  {errors.email && <span id="rez-email-error" className="form-error" role="alert">⚠ {errors.email}</span>}
                </div>

                {/* Tarih */}
                <div className="form-group">
                  <label htmlFor="rez-tarih" className="form-label">Düğün Tarihi *</label>
                  <input
                    id="rez-tarih" name="tarih" type="date"
                    className={`form-input ${errors.tarih ? 'form-input--error' : ''}`}
                    value={form.tarih} onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    aria-describedby={errors.tarih ? 'rez-tarih-error' : undefined}
                  />
                  {errors.tarih && <span id="rez-tarih-error" className="form-error" role="alert">⚠ {errors.tarih}</span>}
                </div>

                {/* Kişi Sayısı */}
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="rez-kisi" className="form-label">Davetli Sayısı *</label>
                  <input
                    id="rez-kisi" name="kisiSayisi" type="number"
                    className={`form-input ${errors.kisiSayisi ? 'form-input--error' : ''}`}
                    placeholder={`En fazla ${mekan.kapasite} kişi`}
                    value={form.kisiSayisi} onChange={handleChange}
                    min="10" max={mekan.kapasite}
                    aria-describedby={errors.kisiSayisi ? 'rez-kisi-error' : undefined}
                  />
                  {errors.kisiSayisi && <span id="rez-kisi-error" className="form-error" role="alert">⚠ {errors.kisiSayisi}</span>}
                </div>

                {/* Notlar */}
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="rez-notlar" className="form-label">Ek Notlar / İstekler</label>
                  <textarea
                    id="rez-notlar" name="notlar"
                    className="form-textarea"
                    placeholder="Özel isteklerinizi, sorularınızı buraya yazabilirsiniz..."
                    value={form.notlar} onChange={handleChange}
                    rows={3}
                  />
                </div>
              </div>

              <button
                type="submit"
                id="rezervasyon-gonder-btn"
                className="btn btn--gold btn--full btn--lg"
                disabled={loading}
                style={{ marginTop: 8 }}
              >
                {loading ? (
                  <><div className="spinner" style={{ width:20,height:20,borderWidth:2 }} /> Gönderiliyor...</>
                ) : '🎊 Talebi Gönder'}
              </button>

              <p style={{ textAlign:'center', fontSize:'0.75rem', color:'var(--color-text-dim)', marginTop: 12 }}>
                Talebiniz mekan sahibine iletilecek, 24 saat içinde geri dönüş sağlanacaktır.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

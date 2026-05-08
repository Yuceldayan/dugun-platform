/**
 * MekanEkleForm — Vendor paneli için çok adımlı (wizard) mekan ekleme formu.
 * Adım 1: Temel Bilgiler
 * Adım 2: Özellikler ve Kapasite
 * Adım 3: Görseller (Sürükle bırak & Validasyon)
 * Adım 4: Özet ve Onay
 */
import { useState, useRef } from 'react';
import { mekanService } from '../../services/api';
import './MekanEkleForm.css';

const IL_LISTESI = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Muğla'];
const MEKAN_TIPLERI = [
  { id: 'balo-salonu', label: 'Balo Salonu' },
  { id: 'kir-dugunu', label: 'Kır Düğünü' },
  { id: 'otel', label: 'Otel' },
  { id: 'tarihi-mekan', label: 'Tarihi Mekan' },
  { id: 'restoran', label: 'Restoran' },
];
const OZELLIK_LISTESI = [
  { id: 'otopark', label: 'Otopark' },
  { id: 'valet', label: 'Vale Hizmeti' },
  { id: 'engelli', label: 'Engelli Girişi' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'after-party', label: 'After Party Alanı' },
  { id: 'hazirlik-odasi', label: 'Gelin/Damat Odası' },
];

export default function MekanEkleForm({ onComplete }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Form Verileri
  const [formData, setFormData] = useState({
    ad: '', il: '', ilce: '', tip: '',
    telefon: '', email: '', aciklama: '',
    kapasite: '', basFiyat: '',
    ozellikler: [], fotograflar: []
  });

  const [errors, setErrors] = useState({});

  // Input Değişim Yöneticisi
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Checkbox array yönetimi (Özellikler)
    if (type === 'checkbox') {
      let updatedOzellikler = [...formData.ozellikler];
      if (checked) updatedOzellikler.push(value);
      else updatedOzellikler = updatedOzellikler.filter(o => o !== value);
      
      setFormData(prev => ({ ...prev, ozellikler: updatedOzellikler }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Hata varsa temizle
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // --- ADIM 1: Validasyon ---
  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.ad.trim()) newErrors.ad = 'Mekan adı zorunludur.';
    if (!formData.il) newErrors.il = 'İl seçilmelidir.';
    if (!formData.ilce.trim()) newErrors.ilce = 'İlçe zorunludur.';
    if (!formData.tip) newErrors.tip = 'Mekan tipi seçilmelidir.';
    if (!formData.telefon.trim()) newErrors.telefon = 'Telefon zorunludur.';
    else if (!/^[0-9\s+]+$/.test(formData.telefon)) newErrors.telefon = 'Geçerli bir telefon girin.';
    if (!formData.email.trim()) newErrors.email = 'E-posta zorunludur.';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Geçerli e-posta girin.';
    if (!formData.aciklama.trim() || formData.aciklama.length < 50) newErrors.aciklama = 'Açıklama en az 50 karakter olmalıdır.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- ADIM 2: Validasyon ---
  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.kapasite) newErrors.kapasite = 'Kapasite girilmelidir.';
    else if (isNaN(formData.kapasite) || Number(formData.kapasite) <= 0) newErrors.kapasite = 'Geçerli bir sayı girin.';
    
    if (!formData.basFiyat) newErrors.basFiyat = 'Fiyat girilmelidir.';
    else if (isNaN(formData.basFiyat) || Number(formData.basFiyat) <= 0) newErrors.basFiyat = 'Geçerli bir fiyat girin.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- ADIM 3: Görsel Yükleme & Validasyon ---
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    processFiles(files);
  };

  const processFiles = (files) => {
    const validFiles = [];
    const newErrors = { ...errors };
    let hasError = false;

    files.forEach(file => {
      // Sadece jpeg/png
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        newErrors.fotograflar = 'Sadece JPG ve PNG formatları kabul edilir.';
        hasError = true;
      }
      // Max 5MB
      else if (file.size > 5 * 1024 * 1024) {
        newErrors.fotograflar = 'Dosya boyutu 5MB\'dan küçük olmalıdır.';
        hasError = true;
      } else {
        // Önizleme URL'i oluştur
        const previewUrl = URL.createObjectURL(file);
        validFiles.push({ file, previewUrl, name: file.name });
      }
    });

    if (hasError) setErrors(newErrors);
    else if (errors.fotograflar) setErrors(p => ({ ...p, fotograflar: null }));

    if (validFiles.length > 0) {
      setFormData(prev => ({
        ...prev,
        fotograflar: [...prev.fotograflar, ...validFiles]
      }));
    }
  };

  const removePhoto = (index) => {
    const newPhotos = [...formData.fotograflar];
    URL.revokeObjectURL(newPhotos[index].previewUrl); // Belleği temizle
    newPhotos.splice(index, 1);
    setFormData(prev => ({ ...prev, fotograflar: newPhotos }));
  };

  const validateStep3 = () => {
    if (formData.fotograflar.length === 0) {
      setErrors({ fotograflar: 'En az 1 adet mekan görseli yüklemelisiniz.' });
      return false;
    }
    return true;
  };

  // İleri/Geri Butonları
  const handleNext = () => {
    let isValid = false;
    if (step === 1) isValid = validateStep1();
    if (step === 2) isValid = validateStep2();
    if (step === 3) isValid = validateStep3();

    if (isValid) {
      setStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => setStep(prev => prev - 1);

  // --- API GÖNDERİMİ ---
  const handleSubmit = async () => {
    setLoading(true);
    try {
      // 1. Mekan detaylarını gönder
      const payload = {
        ad: formData.ad, il: formData.il, ilce: formData.ilce, tip: formData.tip,
        telefon: formData.telefon, email: formData.email, aciklama: formData.aciklama,
        kapasite: Number(formData.kapasite), basFiyat: Number(formData.basFiyat),
        ozellikler: formData.ozellikler
      };
      
      const response = await mekanService.createMekan(payload);
      
      // 2. Fotoğrafları Multipart (FormData) ile gönder
      // Not: Gerçek backend'de dönen mekan ID'si kullanılır (response.id). Mock modunda formData çalışmayabilir ama simüle edilir.
      const idForUpload = response?.id || 999;
      
      if (formData.fotograflar.length > 0) {
        const uploadData = new FormData();
        formData.fotograflar.forEach(f => uploadData.append('fotograflar', f.file));
        await mekanService.uploadFoto(idForUpload, uploadData);
      }

      // Başarılı olursa callback'i tetikle
      if (onComplete) onComplete();
      
    } catch (err) {
      setErrors({ form: err.message || 'Mekan eklenirken bir hata oluştu.' });
    } finally {
      setLoading(false);
    }
  };

  // Wizard Adım Bileşeni
  const StepIndicator = () => (
    <div className="wizard-steps">
      {['Temel Bilgiler', 'Özellik & Fiyat', 'Görseller', 'Onay'].map((label, idx) => {
        const stepNum = idx + 1;
        const isActive = step === stepNum;
        const isCompleted = step > stepNum;
        return (
          <div key={stepNum} className={`wizard-step ${isActive ? 'wizard-step--active' : ''} ${isCompleted ? 'wizard-step--completed' : ''}`}>
            <div className="wizard-step__number">{isCompleted ? '✓' : stepNum}</div>
            <div className="wizard-step__label">{label}</div>
            {stepNum < 4 && <div className="wizard-step__line" />}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mekan-ekle-container">
      <StepIndicator />

      {errors.form && <div className="auth-error-banner" style={{ marginBottom: 16 }}>⚠️ {errors.form}</div>}

      <div className="mekan-ekle-content glass-card">
        
        {/* ADIM 1: TEMEL BİLGİLER */}
        {step === 1 && (
          <div className="wizard-panel">
            <h2 className="wizard-title">Temel Bilgiler</h2>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Mekan Adı *</label>
                <input type="text" name="ad" value={formData.ad} onChange={handleChange} className={`form-input ${errors.ad ? 'form-input--error' : ''}`} placeholder="Örn: Grand Balo Salonu" />
                {errors.ad && <span className="form-error">{errors.ad}</span>}
              </div>
              
              <div className="form-group">
                <label className="form-label">Mekan Tipi *</label>
                <select name="tip" value={formData.tip} onChange={handleChange} className={`form-input ${errors.tip ? 'form-input--error' : ''}`}>
                  <option value="">Seçiniz...</option>
                  {MEKAN_TIPLERI.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
                {errors.tip && <span className="form-error">{errors.tip}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">İl *</label>
                <select name="il" value={formData.il} onChange={handleChange} className={`form-input ${errors.il ? 'form-input--error' : ''}`}>
                  <option value="">Seçiniz...</option>
                  {IL_LISTESI.map(il => <option key={il} value={il}>{il}</option>)}
                </select>
                {errors.il && <span className="form-error">{errors.il}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">İlçe *</label>
                <input type="text" name="ilce" value={formData.ilce} onChange={handleChange} className={`form-input ${errors.ilce ? 'form-input--error' : ''}`} placeholder="Örn: Beşiktaş" />
                {errors.ilce && <span className="form-error">{errors.ilce}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Telefon *</label>
                <input type="tel" name="telefon" value={formData.telefon} onChange={handleChange} className={`form-input ${errors.telefon ? 'form-input--error' : ''}`} placeholder="05XX XXX XX XX" />
                {errors.telefon && <span className="form-error">{errors.telefon}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">E-posta *</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className={`form-input ${errors.email ? 'form-input--error' : ''}`} placeholder="info@mekan.com" />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Detaylı Açıklama *</label>
                <textarea name="aciklama" value={formData.aciklama} onChange={handleChange} rows="5" className={`form-textarea ${errors.aciklama ? 'form-input--error' : ''}`} placeholder="Mekanınızı gelin ve damat adaylarına en iyi şekilde anlatın... (En az 50 karakter)"></textarea>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', marginTop:4 }}>
                  <span className="form-error">{errors.aciklama || ''}</span>
                  <span style={{ color: formData.aciklama.length < 50 ? 'var(--color-warning)' : 'var(--color-success)' }}>{formData.aciklama.length} / 50</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ADIM 2: ÖZELLİKLER VE FİYAT */}
        {step === 2 && (
          <div className="wizard-panel">
            <h2 className="wizard-title">Kapasite ve Fiyatlandırma</h2>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Kapasite (Kişi) *</label>
                <input type="number" name="kapasite" value={formData.kapasite} onChange={handleChange} className={`form-input ${errors.kapasite ? 'form-input--error' : ''}`} placeholder="Örn: 500" min="1" />
                {errors.kapasite && <span className="form-error">{errors.kapasite}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Başlangıç Fiyatı (₺) *</label>
                <input type="number" name="basFiyat" value={formData.basFiyat} onChange={handleChange} className={`form-input ${errors.basFiyat ? 'form-input--error' : ''}`} placeholder="Örn: 150000" min="1" />
                {errors.basFiyat && <span className="form-error">{errors.basFiyat}</span>}
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1', marginTop: 16 }}>
                <label className="form-label" style={{ borderBottom: '1px solid var(--color-border-light)', paddingBottom: 8, marginBottom: 12 }}>Sunulan Özellikler</label>
                <div className="ozellikler-grid">
                  {OZELLIK_LISTESI.map(ozel => (
                    <label key={ozel.id} className="checkbox-label">
                      <input type="checkbox" name="ozellikler" value={ozel.id} checked={formData.ozellikler.includes(ozel.id)} onChange={handleChange} />
                      <span>{ozel.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ADIM 3: GÖRSELLER (Drag & Drop UI) */}
        {step === 3 && (
          <div className="wizard-panel">
            <h2 className="wizard-title">Mekan Görselleri</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 20 }}>
              Yüksek çözünürlüklü ve yatay fotoğraflar mekanınızın vitrinde öne çıkmasını sağlar. (Max 5MB, JPG/PNG)
            </p>

            {/* Sürükle Bırak Alanı */}
            <div 
              className={`upload-zone ${errors.fotograflar ? 'upload-zone--error' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }}
              onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('drag-over'); }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('drag-over');
                if (e.dataTransfer.files?.length) processFiles(Array.from(e.dataTransfer.files));
              }}
            >
              <input type="file" multiple accept="image/jpeg, image/png" ref={fileInputRef} onChange={handleFileSelect} style={{ display: 'none' }} />
              <div className="upload-icon">📸</div>
              <h3>Fotoğrafları Sürükleyip Bırakın</h3>
              <p>veya bilgisayarınızdan seçmek için tıklayın</p>
            </div>
            {errors.fotograflar && <span className="form-error" style={{ display:'block', textAlign:'center', marginTop:8 }}>{errors.fotograflar}</span>}

            {/* Önizleme Izgarası */}
            {formData.fotograflar.length > 0 && (
              <div className="preview-grid" style={{ marginTop: 24 }}>
                {formData.fotograflar.map((foto, index) => (
                  <div key={index} className="preview-item">
                    <img src={foto.previewUrl} alt="Önizleme" />
                    <button type="button" className="preview-remove" onClick={() => removePhoto(index)}>✕</button>
                    {index === 0 && <span className="preview-badge">Kapak Görseli</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADIM 4: ÖZET VE ONAY */}
        {step === 4 && (
          <div className="wizard-panel">
            <h2 className="wizard-title">Özet ve Onay</h2>
            <div className="summary-box">
              <div className="summary-row"><span>Mekan Adı:</span> <strong>{formData.ad}</strong></div>
              <div className="summary-row"><span>Konum:</span> <strong>{formData.il}, {formData.ilce}</strong></div>
              <div className="summary-row"><span>Kapasite / Fiyat:</span> <strong>{formData.kapasite} Kişi / {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(formData.basFiyat)}</strong></div>
              <div className="summary-row"><span>Özellikler:</span> <strong>{formData.ozellikler.length} adet seçildi</strong></div>
              <div className="summary-row"><span>Görseller:</span> <strong>{formData.fotograflar.length} adet fotoğraf eklendi</strong></div>
            </div>
            
            <div className="success-info-banner">
              ℹ️ Mekanınız kaydedildikten sonra moderatörlerimiz tarafından incelenecek ve en kısa sürede yayına alınacaktır. Müşteriler "Onaylandı" durumundan sonra mekanınızı görebilir.
            </div>
          </div>
        )}

        {/* BUTONLAR */}
        <div className="wizard-footer">
          <button type="button" className="btn btn--ghost" onClick={handlePrev} disabled={step === 1 || loading}>
            ← Geri
          </button>
          
          {step < 4 ? (
            <button type="button" className="btn btn--primary" onClick={handleNext}>
              İleri →
            </button>
          ) : (
            <button type="button" className="btn btn--primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Kaydediliyor...' : '✓ Mekanı Gönder'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

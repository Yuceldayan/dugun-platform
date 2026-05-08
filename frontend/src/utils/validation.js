/**
 * Validation Utilities — Client-side form doğrulama
 * Tüm formlar bu modülü kullanır.
 * Backend'e istek gitmeden önce tüm kontroller buradan geçer.
 */

/* ---- REGEX PATTERNS ---- */
export const REGEX = {
  email:    /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  telefon:  /^(\+90|0)?[5][0-9]{9}$/, // Türk cep numarası
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  tcKimlik: /^[1-9][0-9]{10}$/,
  url:      /^https?:\/\/.+/,
};

/* ---- SINGLE FIELD VALIDATORS ---- */

export const validators = {
  required: (value, label = 'Bu alan') => {
    if (!value || String(value).trim() === '') return `${label} boş bırakılamaz.`;
    return null;
  },

  email: (value) => {
    if (!value?.trim()) return 'E-posta adresi boş bırakılamaz.';
    if (!REGEX.email.test(value)) return 'Geçerli bir e-posta adresi giriniz.';
    return null;
  },

  password: (value) => {
    if (!value) return 'Şifre boş bırakılamaz.';
    if (value.length < 8) return 'Şifre en az 8 karakter olmalıdır.';
    if (!REGEX.password.test(value)) return 'Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.';
    return null;
  },

  passwordConfirm: (value, original) => {
    if (!value) return 'Şifre tekrarı boş bırakılamaz.';
    if (value !== original) return 'Şifreler eşleşmiyor.';
    return null;
  },

  telefon: (value) => {
    if (!value?.trim()) return 'Telefon numarası boş bırakılamaz.';
    const clean = value.replace(/\s|-/g, '');
    if (!REGEX.telefon.test(clean)) return 'Geçerli bir Türk cep numarası giriniz. (Örn: 05XX XXX XX XX)';
    return null;
  },

  minLength: (value, min, label = 'Bu alan') => {
    if (!value || value.length < min) return `${label} en az ${min} karakter olmalıdır.`;
    return null;
  },

  maxLength: (value, max, label = 'Bu alan') => {
    if (value && value.length > max) return `${label} en fazla ${max} karakter olabilir.`;
    return null;
  },

  minValue: (value, min, label = 'Bu alan') => {
    if (value === undefined || value === null || value === '') return null;
    if (Number(value) < min) return `${label} en az ${min} olmalıdır.`;
    return null;
  },

  maxValue: (value, max, label = 'Bu alan') => {
    if (value === undefined || value === null || value === '') return null;
    if (Number(value) > max) return `${label} en fazla ${max} olabilir.`;
    return null;
  },

  url: (value) => {
    if (value && !REGEX.url.test(value)) return 'Geçerli bir URL giriniz. (https:// ile başlamalı)';
    return null;
  },

  positiveNumber: (value, label = 'Bu alan') => {
    if (!value && value !== 0) return `${label} boş bırakılamaz.`;
    if (isNaN(Number(value)) || Number(value) <= 0) return `${label} pozitif bir sayı olmalıdır.`;
    return null;
  },

  select: (value, label = 'Bu alan') => {
    if (!value || value === '' || value === 'default') return `${label} seçilmelidir.`;
    return null;
  },

  checkbox: (value, label = 'Bu koşul') => {
    if (!value) return `${label} kabul edilmelidir.`;
    return null;
  },
};

/* ---- FORM VALIDATORS (çoklu alan doğrulama) ---- */

/**
 * validateForm(values, rules) → { isValid, errors }
 * rules: { fieldName: [(value, allValues) => errorMsg | null] }
 * Örnek:
 *   validateForm({ email, password }, {
 *     email: [validators.email],
 *     password: [validators.password],
 *   })
 */
export function validateForm(values, rules) {
  const errors = {};
  let isValid = true;

  for (const [field, fieldRules] of Object.entries(rules)) {
    for (const rule of fieldRules) {
      const error = rule(values[field], values);
      if (error) {
        errors[field] = error;
        isValid = false;
        break; // Alan için ilk hatayı göster
      }
    }
  }

  return { isValid, errors };
}

/* ---- SPESIFIK FORM ŞEMALARI ---- */

export const loginSchema = (values) => validateForm(values, {
  email:    [validators.email],
  password: [(v) => validators.required(v, 'Şifre')],
});

export const registerSchema = (values) => validateForm(values, {
  ad:              [(v) => validators.required(v, 'Ad'), (v) => validators.minLength(v, 2, 'Ad')],
  soyad:           [(v) => validators.required(v, 'Soyad'), (v) => validators.minLength(v, 2, 'Soyad')],
  email:           [validators.email],
  telefon:         [validators.telefon],
  password:        [validators.password],
  passwordConfirm: [(v, all) => validators.passwordConfirm(v, all.password)],
  kvkkOnay:        [(v) => validators.checkbox(v, 'KVKK ve gizlilik politikası')],
});

export const rezervasyonSchema = (values) => validateForm(values, {
  tarih:      [(v) => validators.required(v, 'Düğün tarihi')],
  kisiSayisi: [(v) => validators.positiveNumber(v, 'Kişi sayısı'), (v) => validators.minValue(v, 10, 'Kişi sayısı')],
  ad:         [(v) => validators.required(v, 'Ad Soyad')],
  telefon:    [validators.telefon],
  email:      [validators.email],
});

export const mekanEkleSchema = (values) => validateForm(values, {
  ad:         [(v) => validators.required(v, 'Mekan adı'), (v) => validators.minLength(v, 3, 'Mekan adı')],
  tip:        [(v) => validators.select(v, 'Mekan tipi')],
  il:         [(v) => validators.select(v, 'İl')],
  kapasite:   [(v) => validators.positiveNumber(v, 'Kapasite'), (v) => validators.minValue(v, 10, 'Kapasite')],
  basFiyat:   [(v) => validators.positiveNumber(v, 'Başlangıç fiyatı')],
  aciklama:   [(v) => validators.required(v, 'Açıklama'), (v) => validators.minLength(v, 50, 'Açıklama')],
  telefon:    [validators.telefon],
});

/* ---- YARDIMCI FONKSİYONLAR ---- */

/** Bir tarih bugün veya gelecekte mi? */
export const isFutureDate = (dateStr) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
};

/** Türk telefon numarasını formatlı göster */
export const formatTelefon = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0,4)} ${digits.slice(4)}`;
  if (digits.length <= 9) return `${digits.slice(0,4)} ${digits.slice(4,7)} ${digits.slice(7)}`;
  return `${digits.slice(0,4)} ${digits.slice(4,7)} ${digits.slice(7,9)} ${digits.slice(9)}`;
};

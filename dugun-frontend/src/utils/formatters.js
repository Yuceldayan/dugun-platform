// Fiyat formatlama: 12500 -> "12.500 ₺"
export const formatPrice = (price) => {
  if (price == null || price === '') return '—';
  return `${Number(price).toLocaleString('tr-TR')} ₺`;
};

// Fiyat aralığı: minPrice ve maxPrice'dan
export const formatPriceRange = (min, max) => {
  if (!min && !max) return 'Fiyat için iletişime geçin';
  if (min && !max) return `${formatPrice(min)}'den başlar`;
  if (!min && max) return `${formatPrice(max)}'e kadar`;
  if (min === max) return formatPrice(min);
  return `${formatPrice(min)} – ${formatPrice(max)}`;
};

// Tarih formatlama: ISO -> "5 Mayıs 2026"
export const formatDate = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('tr-TR', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
  } catch { return iso; }
};

// "X gün önce güncellendi"
export const formatRelative = (iso) => {
  if (!iso) return '';
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'bugün güncellendi';
    if (days === 1) return 'dün güncellendi';
    if (days < 7) return `${days} gün önce güncellendi`;
    if (days < 30) return `${Math.floor(days / 7)} hafta önce güncellendi`;
    return `${Math.floor(days / 30)} ay önce güncellendi`;
  } catch { return ''; }
};

// Backend'den gelen URL'i normalize et.
//
// Birincil sorumluluk: backend tam URL dönmeli (BusinessController.buildUrl() halleder).
// Bu fonksiyon sadece savunma katmanı — eski kayıtlar veya beklenmedik format için.
//
// Desteklenen formatlar:
//   ""             → ""       (boş)
//   null           → ""       (null)
//   "http://..."   → olduğu gibi (tam URL)
//   "https://..."  → olduğu gibi (tam URL)
//   "/uploads/x"   → API_BASE + "/uploads/x"  (path-only, legacy)
//   "abc123.jpg"   → API_BASE + "/uploads/abc123.jpg" (filename-only, legacy)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const resolveMediaUrl = (url) => {
  if (!url) return '';

  // Zaten tam URL
  if (url.startsWith('http://') || url.startsWith('https://')) return url;

  // Path-only: "/uploads/abc.jpg" veya "/abc.jpg"
  if (url.startsWith('/')) return `${API_BASE}${url}`;

  // Filename-only: "abc123.jpg" — backend bunu tam URL'e çevirmiş olmalı,
  // ama yine de graceful handle ediyoruz.
  return `${API_BASE}/uploads/${url}`;
};

// Metin kısaltma
export const truncate = (text, max = 120) => {
  if (!text) return '';
  if (text.length <= max) return text;
  return text.slice(0, max).trim() + '…';
};

// Slug oluşturma (basit, Türkçe karakter desteği)
export const slugify = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/ş/g, 's').replace(/ı/g, 'i').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};
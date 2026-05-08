/**
 * Düğün Platformu — API Service Layer
 * Backend: Spring Boot @ http://localhost:8080
 * Tüm API çağrıları bu modül üzerinden yapılır.
 * 401 → auth hatası → logout
 * 404 → bulunamadı
 * 500 → sunucu hatası
 */

import { MOCK_KULLANICILAR, MOCK_MEKANLAR, MOCK_REZERVASYONLAR, delay } from './mockData';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

/* ------------------------------------------------------------------ */
/*  CORE FETCH WRAPPER                                                  */
/* ------------------------------------------------------------------ */

async function request(endpoint, options = {}) {
  const method = options.method || 'GET';

  // 1. MOCK (SAHTE) VERİ KONTROLÜ
  if (USE_MOCK_DATA) {
    await delay(600); // Gerçekçilik için ağ gecikmesi simülasyonu
    console.warn(`[MOCK API AKTİF] ${method} ${endpoint}`);

    if (endpoint.includes('/auth/login')) return { token: 'mock-token-123', user: MOCK_KULLANICILAR[0] };
    if (endpoint.includes('/auth/me')) return MOCK_KULLANICILAR[0];
    if (endpoint.includes('/auth/logout')) return null;
    
    if (endpoint.match(/^\/mekanlar(\?.*)?$/) && method === 'GET') {
      return { icerik: MOCK_MEKANLAR, toplamSayfa: 1, toplamEleman: MOCK_MEKANLAR.length, mevcutSayfa: 0 };
    }
    if (endpoint.includes('/mekanlar/one-cikanlar')) return MOCK_MEKANLAR.filter(m => m.oneCikan);
    if (endpoint.match(/^\/mekanlar\/\d+$/) && method === 'GET') {
      const id = parseInt(endpoint.split('/').pop());
      return MOCK_MEKANLAR.find(m => m.id === id) || MOCK_MEKANLAR[0];
    }

    if (endpoint.includes('/rezervasyonlar/benim')) return MOCK_REZERVASYONLAR;
    if (endpoint.includes('/vendor/mekanlarim')) return MOCK_MEKANLAR;
    if (endpoint.includes('/vendor/taleplerim')) return { icerik: MOCK_REZERVASYONLAR };
    
    if (endpoint.includes('/admin/istatistikler')) {
      return { toplamKullanici: 1247, toplamMekan: 312, toplamRezervasyonBuAy: 89, bekleyenOnay: 14 };
    }
    if (endpoint.match(/^\/kullanicilar(\?.*)?$/)) return { icerik: MOCK_KULLANICILAR };
    if (endpoint.includes('/favoriler')) return MOCK_MEKANLAR;

    // Diğer tüm istekler için başarılı yanıt dön (POST, PUT, PATCH vb.)
    return { success: true, message: 'Mock işlem başarılı' };
  }

  // 2. GERÇEK API İSTEĞİ
  const token = localStorage.getItem('token');
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const config = {
    ...options,
    headers: { ...defaultHeaders, ...options.headers },
  };

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, config);

    if (res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('auth:logout'));
      throw new ApiError('Oturum süreniz doldu. Lütfen tekrar giriş yapın.', 401);
    }
    if (res.status === 403) throw new ApiError('Bu işlem için yetkiniz bulunmuyor.', 403);
    if (res.status === 404) throw new ApiError('Aradığınız kaynak bulunamadı.', 404);
    if (res.status >= 500) throw new ApiError('Sunucu hatası oluştu. Lütfen daha sonra tekrar deneyin.', res.status);
    if (res.status === 204) return null;

    const data = await res.json();
    if (!res.ok) throw new ApiError(data.message || data.error || 'Bir hata oluştu.', res.status, data);

    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new ApiError('Sunucuya bağlanılamıyor. Backend çalışıyor mu?', 0);
    }
    throw new ApiError('Beklenmeyen bir hata oluştu.', 0);
  }
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/* ------------------------------------------------------------------ */
/*  HELPERS                                                              */
/* ------------------------------------------------------------------ */

const buildQuery = (params) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      if (Array.isArray(v)) v.forEach(item => q.append(k, item));
      else q.set(k, v);
    }
  });
  const str = q.toString();
  return str ? `?${str}` : '';
};

/* ------------------------------------------------------------------ */
/*  AUTH ENDPOINTS                                                       */
/* ------------------------------------------------------------------ */

export const authService = {
  /**
   * POST /api/auth/register
   * Body: { ad, soyad, email, telefon, password }
   */
  register: (data) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  /**
   * POST /api/auth/login
   * Body: { email, password }
   * Response: { token, user: { id, ad, soyad, email, rol } }
   */
  login: (data) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  /**
   * POST /api/auth/logout
   */
  logout: () => request('/auth/logout', { method: 'POST' }),

  /**
   * GET /api/auth/me
   * Response: { id, ad, soyad, email, rol }
   */
  getMe: () => request('/auth/me'),

  /**
   * POST /api/auth/forgot-password
   * Body: { email }
   */
  forgotPassword: (email) => request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  }),
};

/* ------------------------------------------------------------------ */
/*  MEKAN (VENUE) ENDPOINTS                                             */
/* ------------------------------------------------------------------ */

export const mekanService = {
  /**
   * GET /api/mekanlar
   * Query: { il, ilce, tip, minKapasite, maxKapasite, minFiyat, maxFiyat,
   *          ozellikler[], sayfa, boyut, siralama }
   * Response: { icerik: Mekan[], toplamSayfa, toplamEleman, mevcutSayfa }
   */
  getMekanlar: (filters = {}) => request(`/mekanlar${buildQuery(filters)}`),

  /**
   * GET /api/mekanlar/:id
   * Response: Mekan (detaylı)
   */
  getMekan: (id) => request(`/mekanlar/${id}`),

  /**
   * GET /api/mekanlar/one-cikanlar
   * Response: Mekan[] (en fazla 6)
   */
  getOneCikanlar: () => request('/mekanlar/one-cikanlar'),

  /**
   * POST /api/mekanlar (VENDOR/ADMIN)
   * Body: MekanCreateRequest
   */
  createMekan: (data) => request('/mekanlar', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  /**
   * PUT /api/mekanlar/:id (VENDOR/ADMIN)
   */
  updateMekan: (id, data) => request(`/mekanlar/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  /**
   * DELETE /api/mekanlar/:id (ADMIN)
   */
  deleteMekan: (id) => request(`/mekanlar/${id}`, { method: 'DELETE' }),

  /**
   * POST /api/mekanlar/:id/fotograflar (multipart)
   */
  uploadFoto: (id, formData) => request(`/mekanlar/${id}/fotograflar`, {
    method: 'POST',
    body: formData,
    headers: { /* Content-Type multipart için silinmeli */ },
  }),

  /**
   * PATCH /api/mekanlar/:id/onayla (ADMIN)
   */
  onayla: (id) => request(`/mekanlar/${id}/onayla`, { method: 'PATCH' }),

  /**
   * PATCH /api/mekanlar/:id/reddet (ADMIN)
   */
  reddet: (id, neden) => request(`/mekanlar/${id}/reddet`, {
    method: 'PATCH',
    body: JSON.stringify({ neden }),
  }),
};

/* ------------------------------------------------------------------ */
/*  REZERVASYON ENDPOINTS                                               */
/* ------------------------------------------------------------------ */

export const rezervasyonService = {
  /**
   * POST /api/rezervasyonlar
   * Body: { mekanId, tarih, kisiSayisi, notlar, iletisimTipi }
   */
  create: (data) => request('/rezervasyonlar', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  /**
   * GET /api/rezervasyonlar/benim
   * Giriş yapmış kullanıcının rezervasyonları
   */
  getBenim: () => request('/rezervasyonlar/benim'),

  /**
   * GET /api/rezervasyonlar (ADMIN/VENDOR)
   * Query: { durum, mekanId, sayfa, boyut }
   */
  getAll: (filters = {}) => request(`/rezervasyonlar${buildQuery(filters)}`),

  /**
   * PATCH /api/rezervasyonlar/:id/durum (VENDOR/ADMIN)
   * Body: { durum: 'ONAYLANDI' | 'REDDEDILDI' | 'IPTAL' }
   */
  updateDurum: (id, durum) => request(`/rezervasyonlar/${id}/durum`, {
    method: 'PATCH',
    body: JSON.stringify({ durum }),
  }),
};

/* ------------------------------------------------------------------ */
/*  FAVORİ ENDPOINTS                                                    */
/* ------------------------------------------------------------------ */

export const favoriService = {
  /**
   * GET /api/favoriler
   */
  getFavoriler: () => request('/favoriler'),

  /**
   * POST /api/favoriler/:mekanId
   */
  ekle: (mekanId) => request(`/favoriler/${mekanId}`, { method: 'POST' }),

  /**
   * DELETE /api/favoriler/:mekanId
   */
  cikar: (mekanId) => request(`/favoriler/${mekanId}`, { method: 'DELETE' }),
};

/* ------------------------------------------------------------------ */
/*  YORUM ENDPOINTS                                                     */
/* ------------------------------------------------------------------ */

export const yorumService = {
  /**
   * GET /api/mekanlar/:mekanId/yorumlar
   * Query: { sayfa, boyut }
   */
  getYorumlar: (mekanId, params = {}) =>
    request(`/mekanlar/${mekanId}/yorumlar${buildQuery(params)}`),

  /**
   * POST /api/mekanlar/:mekanId/yorumlar
   * Body: { puan, yorum }
   */
  create: (mekanId, data) => request(`/mekanlar/${mekanId}/yorumlar`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  /**
   * DELETE /api/mekanlar/:mekanId/yorumlar/:yorumId (ADMIN)
   */
  delete: (mekanId, yorumId) =>
    request(`/mekanlar/${mekanId}/yorumlar/${yorumId}`, { method: 'DELETE' }),
};

/* ------------------------------------------------------------------ */
/*  KULLANICI (USER) ENDPOINTS — ADMIN                                  */
/* ------------------------------------------------------------------ */

export const kullaniciService = {
  /**
   * GET /api/kullanicilar (ADMIN)
   * Query: { rol, durum, sayfa, boyut, arama }
   */
  getAll: (params = {}) => request(`/kullanicilar${buildQuery(params)}`),

  /**
   * GET /api/kullanicilar/:id (ADMIN)
   */
  getOne: (id) => request(`/kullanicilar/${id}`),

  /**
   * PATCH /api/kullanicilar/:id/durum (ADMIN)
   * Body: { aktif: boolean }
   */
  toggleDurum: (id, aktif) => request(`/kullanicilar/${id}/durum`, {
    method: 'PATCH',
    body: JSON.stringify({ aktif }),
  }),
};

/* ------------------------------------------------------------------ */
/*  İSTATİSTİK ENDPOINTS — ADMIN                                        */
/* ------------------------------------------------------------------ */

export const istatistikService = {
  /**
   * GET /api/admin/istatistikler
   * Response: { toplamKullanici, toplamMekan, toplamRezervasyonBuAy,
   *             bekleyenOnay, mekanTipleri: [], aylikBuyume: [] }
   */
  getDashboard: () => request('/admin/istatistikler'),
};

/* ------------------------------------------------------------------ */
/*  VENDOR PANELİ ENDPOINTS                                             */
/* ------------------------------------------------------------------ */

export const vendorService = {
  /**
   * GET /api/vendor/mekanlarim
   */
  getMekanlarim: () => request('/vendor/mekanlarim'),

  /**
   * GET /api/vendor/taleplerim
   * Gelen rezervasyon talepleri
   */
  getTaleplerim: (params = {}) => request(`/vendor/taleplerim${buildQuery(params)}`),

  /**
   * GET /api/vendor/istatistikler
   */
  getIstatistikler: () => request('/vendor/istatistikler'),
};

/* ------------------------------------------------------------------ */
/*  GENEL YARDIMCILAR                                                   */
/* ------------------------------------------------------------------ */

export const utilService = {
  /**
   * GET /api/il-ilce
   * Response: { il: string, ilceler: string[] }[]
   */
  getIlIlce: () => request('/il-ilce'),

  /**
   * GET /health
   */
  healthCheck: () => fetch(`${BASE_URL.replace('/api', '')}/health`).then(r => r.text()),
};

export default {
  auth: authService,
  mekan: mekanService,
  rezervasyon: rezervasyonService,
  favori: favoriService,
  yorum: yorumService,
  kullanici: kullaniciService,
  istatistik: istatistikService,
  vendor: vendorService,
  util: utilService,
};

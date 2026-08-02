import api from './api';

/**
 * Frontend analytics servisi.
 *
 * track() fire-and-forget çalışır: hata olursa console'a yazar,
 * kullanıcı UI'ını asla bloke etmez, exception fırlatmaz.
 *
 * Spam koruması iki katmanda:
 *   1. Backend: AnalyticsService IP+cooldown kontrolü
 *   2. Frontend: sessionStorage'da event tipi bazlı flag (sayfa yenilemede sıfırlanır)
 *      → aynı session içinde aynı işletme için aynı event tekrar gönderilmez.
 *      Bu hem gereksiz network isteğini önler hem de backend'e yükü azaltır.
 */

const SESSION_KEY_PREFIX = 'analytics_tracked_';

function sessionKey(businessId, type) {
  return `${SESSION_KEY_PREFIX}${businessId}_${type}`;
}

function isTrackedInSession(businessId, type) {
  try {
    return !!sessionStorage.getItem(sessionKey(businessId, type));
  } catch {
    return false; // sessionStorage erişilemiyorsa (private mode vb.) geçiyoruz
  }
}

function markTrackedInSession(businessId, type) {
  try {
    sessionStorage.setItem(sessionKey(businessId, type), '1');
  } catch {
    // sessiz geç
  }
}

/**
 * @param {number|string} businessId
 * @param {'PROFILE_VIEW'|'WHATSAPP_CLICK'|'PHONE_CLICK'} type
 */
async function track(businessId, type) {
  if (!businessId || !type) return;

  // Session-level dedup
  if (isTrackedInSession(businessId, type)) {
    return;
  }

  try {
    await api.post('/analytics/track', null, {
      params: { businessId, type },
    });
    markTrackedInSession(businessId, type);
  } catch (err) {
    // Analytics hatası kullanıcıya yansıtılmaz
    console.debug('[Analytics] track failed:', err?.message);
  }
}

export const analyticsService = {
  trackProfileView:   (businessId) => track(businessId, 'PROFILE_VIEW'),
  trackWhatsappClick: (businessId) => track(businessId, 'WHATSAPP_CLICK'),
  trackPhoneClick:    (businessId) => track(businessId, 'PHONE_CLICK'),

  // Admin: tüm işletmeler özeti
  getSummary: (days = 0) =>
    api.get('/analytics/summary', { params: { days } }).then(({ data }) => data),

  // Admin: tek işletme detay
  getBusinessDetail: (id) =>
    api.get(`/analytics/business/${id}`).then(({ data }) => data),
};
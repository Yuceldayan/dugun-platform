import api from './api';

// Page wrapper'ı normalize et (içerik vs content)
function normalizePage(data) {
  if (!data) return { content: [], totalElements: 0, totalPages: 0, currentPage: 0 };
  return {
    content: data.içerik ?? data.content ?? [],
    totalElements: data.toplamöğeler ?? data.totalElements ?? 0,
    totalPages: data.toplamsayfalar ?? data.totalPages ?? 0,
    currentPage: data.mevcutsayfa ?? data.currentPage ?? 0,
    pageSize: data.sayfaboyutu ?? data.pageSize ?? 20,
    first: data.ilk ?? data.first,
    last: data.son ?? data.last,
  };
}

// Business response'unu normalize et — backend hem Türkçe hem İngilizce field
// adı kullanmış olabilir. Hepsine karşı defensive davranıyoruz.
function normalizeBusiness(b) {
  if (!b) return null;
  return {
    ...b,
    media: b.media ?? b.medya ?? [],
    serviceTypes: b.serviceTypes ?? b.hizmetTurleri ?? b.hizmetler ?? [],
    priceInfo: b.priceInfo ?? b.fiyatBilgisi ?? null,
    availability: b.availability ?? b.musaitlik ?? null,
    thumbnailUrl: b.thumbnailUrl ?? b.kapakUrl ?? b.kapakGorsel ?? b.thumbnail ?? null,
    cityName: b.cityName ?? b.sehirAdi ?? b.sehir ?? '',
    district: b.district ?? b.ilce ?? '',
    minPrice: b.minPrice ?? b.minFiyat,
    maxPrice: b.maxPrice ?? b.maxFiyat,
  };
}

export const businessService = {
  list: (params = {}) =>
    api.get('/businesses', { params }).then(({ data }) => {
      const page = normalizePage(data);
      page.content = page.content.map(normalizeBusiness);
      return page;
    }),

  getById: (id) =>
    api.get(`/businesses/${id}`).then(({ data }) => normalizeBusiness(data)),

  getFeatured: () =>
    api.get('/businesses/featured').then(({ data }) =>
      (Array.isArray(data) ? data : []).map(normalizeBusiness)
    ),

  create: (payload) =>
    api.post('/businesses', payload).then(({ data }) => data),

  update: (id, payload) =>
    api.put(`/businesses/${id}`, payload).then(({ data }) => data),

  changeStatus: (id, status) =>
    api.patch(`/businesses/${id}/status`, null, { params: { status } }).then(({ data }) => data),

  delete: (id) =>
    api.delete(`/businesses/${id}`).then(({ data }) => data),
};
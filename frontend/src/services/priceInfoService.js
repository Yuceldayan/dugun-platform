import api from './api';

export const priceInfoService = {
  // GET /api/prices/business/{businessId}
  get: async (businessId) => {
    try {
      const { data } = await api.get(`/prices/business/${businessId}`);
      return data;
    } catch (err) {
      // 204 No Content -> price info yok
      if (err.response?.status === 204) return null;
      throw err;
    }
  },

  // PUT /api/prices/business/{businessId} (upsert)
  upsert: async (businessId, payload) => {
    const { data } = await api.put(`/prices/business/${businessId}`, payload);
    return data;
  },
};

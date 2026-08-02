import api from './api';

export const serviceTypeService = {
  // GET /api/service-types/business/{businessId}
  list: async (businessId) => {
    const { data } = await api.get(`/service-types/business/${businessId}`);
    return data;
  },

  // POST /api/service-types/business/{businessId}
  add: async (businessId, payload) => {
    // payload: { name, displayOrder? }
    const { data } = await api.post(`/service-types/business/${businessId}`, payload);
    return data;
  },

  // PUT /api/service-types/business/{businessId} — toplu değişim
  replaceAll: async (businessId, items) => {
    // items: [{ name }]
    const { data } = await api.put(`/service-types/business/${businessId}`, items);
    return data;
  },

  // DELETE /api/service-types/{id}
  delete: async (id) => {
    await api.delete(`/service-types/${id}`);
  },
};

import api from './api';

export const cityService = {
  // ============ Public ============

  list: async () => {
    const { data } = await api.get('/cities');
    return data;
  },

  getDistricts: async (cityName) => {
    const { data } = await api.get(`/cities/${encodeURIComponent(cityName)}/districts`);
    return data;
  },

  // ============ Admin ============

  adminList: async () => {
    const { data } = await api.get('/admin/cities');
    return data;
  },

  adminGetById: async (id) => {
    const { data } = await api.get(`/admin/cities/${id}`);
    return data;
  },

  adminCreate: async (payload) => {
    const { data } = await api.post('/admin/cities', payload);
    return data;
  },

  adminUpdate: async (id, payload) => {
    const { data } = await api.put(`/admin/cities/${id}`, payload);
    return data;
  },

  adminDelete: async (id) => {
    await api.delete(`/admin/cities/${id}`);
  },
};
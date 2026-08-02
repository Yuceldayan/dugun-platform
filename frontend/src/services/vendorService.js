import api from './api';

export const vendorService = {
  // GET /api/vendor/me
  getMe: async () => {
    const { data } = await api.get('/vendor/me');
    return data;
  },

  // PUT /api/vendor/me
  updateMe: async (payload) => {
    const { data } = await api.put('/vendor/me', payload);
    return data;
  },

  // PUT /api/vendor/availability
  updateAvailability: async (payload) => {
    const { data } = await api.put('/vendor/availability', payload);
    return data;
  },
};

import api from './api';

export const availabilityService = {
  // GET /api/availability/{businessId} (public)
  get: async (businessId) => {
    const { data } = await api.get(`/availability/${businessId}`);
    return data;
  },

  // PUT /api/availability/{businessId} (ADMIN or self-VENDOR)
  update: async (businessId, payload) => {
    // payload: { status, busyDates }
    const { data } = await api.put(`/availability/${businessId}`, payload);
    return data;
  },
};

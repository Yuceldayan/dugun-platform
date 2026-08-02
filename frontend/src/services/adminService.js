import api from './api';

export const adminService = {
  // GET /api/admin/dashboard
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  // GET /api/admin/incomplete
  getIncompleteProfiles: async () => {
    const { data } = await api.get('/admin/incomplete');
    return data;
  },

  // GET /api/admin/vendors
  getVendors: async () => {
    const { data } = await api.get('/admin/vendors');
    return data;
  },
};

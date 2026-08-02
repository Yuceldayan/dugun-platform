import api from './api';

export const authService = {
  // POST /api/auth/login
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    // Backend response: { token, role, email, userId, businessId, expiresIn }
    return data;
  },

  // POST /api/auth/register (vendor self-register)
  register: async (payload) => {
    // payload alanları (RegisterRequest):
    // email, password, businessName, description, phone, whatsapp, category, cityId
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
};

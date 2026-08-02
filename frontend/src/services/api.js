import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// İstek interceptor — token varsa ekle
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Yanıt interceptor — 401 olunca tokenu temizle
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired veya geçersiz — login dışı sayfalardayken temizle
      const path = window.location.pathname;
      const isAuthPage = path.includes('/giris') || path.includes('/login');
      if (!isAuthPage) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

// Backend'den gelen hata mesajını ayıklayan helper
export const extractError = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.response?.data?.field) return `${err.response.data.message} (${err.response.data.field})`;
  if (err.code === 'ERR_NETWORK') return 'Sunucuya bağlanılamadı. Backend çalışıyor mu?';
  return err.message || 'Beklenmeyen bir hata oluştu.';
};

export default api;

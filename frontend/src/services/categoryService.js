import api from './api';

export const categoryService = {
  // GET /api/categories
  list: async () => {
    const { data } = await api.get('/categories');
    return data;
  },
};

import api from './api';

export const mediaService = {
  // GET /api/media/business/{businessId}
  getByBusinessId: async (businessId) => {
    const { data } = await api.get(`/media/business/${businessId}`);
    return data;
  },

  // POST /api/media/upload (multipart/form-data)
  // params: businessId, type (PHOTO|VIDEO), title (opsiyonel), file
  upload: async ({ businessId, type, title, file }, onProgress) => {
    const formData = new FormData();
    formData.append('businessId', businessId);
    formData.append('type', type);
    if (title) formData.append('title', title);
    formData.append('file', file);

    const { data } = await api.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
    return data;
  },

  // DELETE /api/media/{id}
  delete: async (id) => {
    await api.delete(`/media/${id}`);
  },
};

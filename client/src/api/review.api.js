import api from './axiosInstance';

export const submitSnippet = (data) => api.post('/api/review/snippet', data);

export const submitFile = (formData) =>
  api.post('/api/review/file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getReview = (id) => api.get(`/api/review/${id}`);

export const getHistory = (page = 1, limit = 10) =>
  api.get('/api/review/history', { params: { page, limit } });

export const deleteReview = (id) => api.delete(`/api/review/${id}`);

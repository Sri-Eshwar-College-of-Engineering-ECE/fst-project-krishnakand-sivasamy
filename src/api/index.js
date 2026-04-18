import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const queueAPI = {
  create: (data) => api.post('/queue/create', data),
  getAll: () => api.get('/queue/all'),
  getById: (id) => api.get(`/queue/${id}`),
  updateStatus: (id, status) => api.put(`/queue/${id}/status?status=${status}`),
  delete: (id) => api.delete(`/queue/${id}`),
};

export const tokenAPI = {
  join: (data) => api.post('/token/join', data),
  getStatus: (tokenId) => api.get(`/token/status/${tokenId}`),
  getUserTokens: (userId) => api.get(`/token/user/${userId}`),
  getQueueTokens: (queueId) => api.get(`/token/queue/${queueId}`),
  callNext: (queueId) => api.post(`/token/next?queueId=${queueId}`),
  cancel: (tokenId) => api.delete(`/token/cancel/${tokenId}`),
};

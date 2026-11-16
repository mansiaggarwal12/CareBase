import api from './axios';

export const patientsAPI = {
  getAll: (params) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  update: (id, data) => api.put(`/patients/${id}`, data),
  updateMyProfile: (data) => api.put('/patients/me', data),
  getMyProfile: () => api.get('/patients/me'),
  delete: (id) => api.delete(`/patients/${id}`),
};

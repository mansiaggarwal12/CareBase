import api from './axios';

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getDoctorStats: () => api.get('/dashboard/doctor-stats'),
  getPatientStats: () => api.get('/dashboard/patient-stats'),
};

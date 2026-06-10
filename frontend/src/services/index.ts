import api from './api';
import { CurriculumInput } from '../types';

export const curriculumService = {
  generate: (data: CurriculumInput) => api.post('/curriculum/generate', data),
  getAll: (params?: Record<string, string | number>) => api.get('/curriculum', { params }),
  getOne: (id: string) => api.get(`/curriculum/${id}`),
  update: (id: string, data: Partial<CurriculumInput>) => api.put(`/curriculum/${id}`, data),
  delete: (id: string) => api.delete(`/curriculum/${id}`),
  duplicate: (id: string) => api.post(`/curriculum/${id}/duplicate`),
};

export const authService = {
  register: (data: { fullName: string; email: string; password: string; confirmPassword: string }) =>
    api.post('/auth/register', data),
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  googleAuth: (credential: string) => api.post('/auth/google', { credential }),
  verifyEmail: (token: string) => api.get(`/auth/verify-email?token=${token}`),
  resendVerification: (email: string) => api.post('/auth/resend-verification', { email }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: { fullName: string }) => api.put('/auth/profile', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
  getStats: () => api.get('/auth/stats'),
};

export const assessmentService = {
  generate: (context: string, options: Record<string, unknown>, curriculumId?: string) =>
    api.post('/assessments/generate', { context, options, curriculumId }),
  getAll: () => api.get('/assessments'),
};

export const generatorService = {
  generateProjects: (context: string, curriculumId?: string) =>
    api.post('/generate/projects/generate', { context, curriculumId }),
  generateOutcomes: (context: string, curriculumId?: string) =>
    api.post('/generate/outcomes/generate', { context, curriculumId }),
  generateIndustryAlignment: (context: string) =>
    api.post('/generate/industry/generate', { context }),
};

export const exportService = {
  exportPDF: (curriculumId: string) =>
    api.post('/export/pdf', { curriculumId }, { responseType: 'blob' }),
  exportDOCX: (curriculumId: string) =>
    api.post('/export/docx', { curriculumId }, { responseType: 'blob' }),
  getExports: () => api.get('/export'),
};

export const academicService = {
  generate: (data: Record<string, unknown>) => api.post('/academic/generate', data),
  generateCourse: (data: Record<string, unknown>) => api.post('/academic/course/generate', data),
  getAll: (params?: Record<string, number>) => api.get('/academic', { params }),
  getOne: (id: string) => api.get(`/academic/${id}`),
  delete: (id: string) => api.delete(`/academic/${id}`),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: Record<string, number>) => api.get('/admin/users', { params }),
  updateUserRole: (id: string, role: string) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
};

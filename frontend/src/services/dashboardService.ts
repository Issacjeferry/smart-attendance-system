import api from './api';
import type { DashboardDTOs } from '../types'; // Assuming types are exported from index.ts

export const dashboardService = {
  // Get admin overview
  getAdminOverview: () => api.get<DashboardDTOs.AdminOverview>('/dashboard/admin/overview'),

  // Get faculty overview
  getFacultyOverview: () => api.get<DashboardDTOs.FacultyOverview>('/dashboard/faculty/overview'),

  // Get student overview
  getStudentOverview: () => api.get<DashboardDTOs.StudentOverview>('/dashboard/student/overview'),
};

export default dashboardService;

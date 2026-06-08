import api from './api';
import type { Subject } from '../types';

export const subjectService = {
  // Get all subjects
  getAllSubjects: () => api.get<Subject[]>('/subjects'),

  // Get subject by ID
  getSubjectById: (id: string | number) => api.get<Subject>(`/subjects/${id}`),

  // Get subjects by faculty
  getSubjectsByFaculty: (facultyId: string | number) =>
    api.get<Subject[]>(`/subjects/faculty/${facultyId}`),

  // Create a new subject (Admin/HOD)
  createSubject: (data: any) => api.post<Subject>('/subjects', data),

  // Update a subject (Admin/HOD)
  updateSubject: (id: string | number, data: any) =>
    api.put<Subject>(`/subjects/${id}`, data),

  // Delete a subject (Admin/HOD)
  deleteSubject: (id: string | number) => api.delete(`/subjects/${id}`),
};

export default subjectService;

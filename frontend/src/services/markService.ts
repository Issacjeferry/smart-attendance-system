import api from './api';
import type { InternalMark } from '../types';

export const markService = {
  // Add a new mark (Faculty)
  addMark: (data: {
    studentId: string | number;
    subjectId: string | number;
    examType: string;
    marksObtained: number;
    totalMarks: number;
    comments?: string;
  }) => api.post<InternalMark>('/marks', data),

  // Get marks by student
  getMarksByStudent: (studentId: string | number) =>
    api.get<InternalMark[]>(`/marks/student/${studentId}`),

  // Get marks by subject
  getMarksBySubject: (subjectId: string | number) =>
    api.get<InternalMark[]>(`/marks/subject/${subjectId}`),

  // Get mark summary for a student
  getMarkSummary: (studentId: string | number) =>
    api.get(`/marks/summary/${studentId}`),

  // Update a mark (Faculty)
  updateMark: (id: string | number, data: any) =>
    api.put<InternalMark>(`/marks/${id}`, data),

  // Delete a mark (Faculty)
  deleteMark: (id: string | number) => api.delete(`/marks/${id}`),
};

export default markService;

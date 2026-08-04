import api from './api';

export interface AcademicTerm { id: number; name: string; startDate: string; endDate: string; active: boolean }
export interface TimetableEntry { id: number; subject: { id: number; code: string; name: string }; faculty: { name: string }; dayOfWeek: string; startTime: string; endTime: string; room?: string; section?: string }
export interface AttendanceCorrection { id: number; attendance: { id: number; date: string; student: { name: string; rollNumber?: string }; subject: { code: string; name: string }; status: string }; requestedBy: { name: string }; requestedStatus: string; reason: string; status: string; createdAt: string }

export const academicOperationsService = {
  getTerms: () => api.get<AcademicTerm[]>('/academic-operations/terms'),
  createTerm: (data: Omit<AcademicTerm, 'id'>) => api.post<AcademicTerm>('/academic-operations/terms', data),
  getTimetable: () => api.get<TimetableEntry[]>('/academic-operations/timetable'),
  createTimetable: (data: { subjectId: number; dayOfWeek: string; startTime: string; endTime: string; room?: string; section?: string }) => api.post<TimetableEntry>('/academic-operations/timetable', data),
  getCorrections: (status = 'PENDING') => api.get<AttendanceCorrection[]>('/academic-operations/corrections', { params: { status } }),
  reviewCorrection: (id: number, status: 'APPROVED' | 'REJECTED', reviewNote: string) => api.put(`/academic-operations/corrections/${id}/review`, { status, reviewNote }),
};

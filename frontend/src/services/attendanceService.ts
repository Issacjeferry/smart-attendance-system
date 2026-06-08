import api from './api';
import type { AttendanceRecord, AttendanceSummary } from '../types';

export const attendanceService = {
  // Mark attendance for a student
  markAttendance: (data: {
    studentId: string | number;
    subjectId: string | number;
    date: string;
    status: string;
    remarks?: string;
  }) => api.post<AttendanceRecord>('/attendance', data),

  // Mark bulk attendance for a class
  markBulkAttendance: (data: {
    subjectId: number;
    date: string;
    attendances: {
      studentId: number;
      status: string;
      remarks?: string;
    }[];
  }) => api.post<AttendanceRecord[]>('/attendance/bulk', data),

  // Get attendance by subject (for faculty)
  getAttendanceBySubject: (subjectId: string | number, startDate?: string, endDate?: string) =>
    api.get<AttendanceRecord[]>(`/attendance/subject/${subjectId}`, {
      params: { startDate, endDate },
    }),

  // Get attendance by student (for student/faculty)
  getAttendanceByStudent: (studentId: string | number, subjectId?: string | number) =>
    api.get<AttendanceRecord[]>(`/attendance/student/${studentId}`, {
      params: { subjectId },
    }),

  // Get attendance summary for a student
  getAttendanceSummary: (studentId: string | number) =>
    api.get<AttendanceSummary[]>(`/attendance/student/${studentId}/summary`),

  // Get predictive attendance for a student/subject
  getPredictiveAttendance: (studentId: string | number, subjectId: string | number) =>
    api.get(`/attendance/predictive/${studentId}/${subjectId}`),
};

export default attendanceService;

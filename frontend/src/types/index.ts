export enum UserRole {
  STUDENT = 'STUDENT',
  FACULTY = 'FACULTY',
  ADMIN = 'ADMIN',
  HOD = 'HOD',
}

// User Type (from UserController /api/users endpoints)
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  rollNumber?: string;
  employeeId?: string;
  year?: number;
  semester?: number;
  section?: string;
  designation?: string;
  enabled?: boolean;
  profileImage?: string | null;
  createdAt?: string;
}

// Subject Type
export interface Subject {
  id: number;
  code: string;
  name: string;
  description?: string;
  faculty?: User | null;
  department: string;
  year: number;
  semester: number;
  credits: number;
  totalClasses?: number;
}

// ─── Attendance Types ──────────────────────────────────────────────────────────

/**
 * Full attendance record response (from AttendanceDTOs.AttendanceResponse)
 */
export interface AttendanceRecord {
  id: number;
  studentId: number;
  studentName: string;
  rollNumber?: string;
  subjectId: number;
  subjectName: string;
  subjectCode?: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  markedById?: number;
  markedByName?: string;
  markedAt?: string;
  remarks?: string;
}

/**
 * Per-subject attendance summary for a student
 */
export interface AttendanceSummary {
  subjectId: number;
  subjectName: string;
  subjectCode?: string;
  totalClasses: number;
  attended: number;    // present + late
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
  status: 'Safe' | 'Warning' | 'Danger';
}

/**
 * Predictive attendance for a student/subject pair
 */
export interface PredictiveAttendance {
  subjectId: number;
  subjectName: string;
  currentAttendance: number;
  totalClasses: number;
  classesAttended: number;
  classesNeeded: number;
  classesRemaining: number;
  message: string;
}

// ─── Mark Types ───────────────────────────────────────────────────────────────

/**
 * Full mark entry response (from MarkDTOs.MarkResponse)
 */
export interface InternalMark {
  id: number;
  studentId: number;
  studentName?: string;
  rollNumber?: string;
  subjectId: number;
  subjectName?: string;
  subjectCode?: string;
  examType: 'INTERNAL1' | 'INTERNAL2' | 'ASSIGNMENT' | 'PROJECT' | 'QUIZ';
  marksObtained: number;
  totalMarks: number;
  percentage?: number;
  gradedById?: number;
  gradedByName?: string;
  gradedAt?: string;
  comments?: string;
}

/**
 * Per-subject mark summary for a student
 */
export interface MarkSummary {
  subjectId: number;
  subjectName: string;
  subjectCode?: string;
  internal1: number | null;
  internal2: number | null;
  assignment: number | null;
  quiz: number | null;
  average: number | null;
  status: 'Pass' | 'Fail' | 'Pending';
}

// ─── Dashboard Types ──────────────────────────────────────────────────────────

export namespace DashboardDTOs {
  export interface AdminOverview {
    totalStudents: number;
    totalFaculty: number;
    totalSubjects: number;
    averageAttendance: number;
    averagePerformance: number;
    attendanceTrends: AttendanceTrend[];
    subjectPerformances: SubjectPerformance[];
  }

  export interface FacultyOverview {
    totalSubjects: number;
    totalStudents: number;
    averageAttendance: number;
    attendanceTrends: AttendanceTrend[];
  }

  export interface StudentOverview {
    overallAttendance: number;
    averagePerformance: number;
    attendanceSummary: AttendanceSummary[];
    markSummary: MarkSummary[];
  }

  export interface AttendanceTrend {
    label: string;
    value: number;
  }

  export interface SubjectPerformance {
    subjectName: string;
    averageMark: number;
  }
}

export interface StudentRisk {
  studentId: number;
  name: string;
  rollNumber?: string;
  department?: string;
  year?: number;
  semester?: number;
  riskScore: number;
  riskLevel: 'CRITICAL' | 'HIGH' | 'WATCH' | 'ON_TRACK';
  attendancePercentage: number;
  marksPercentage: number;
  attendanceRecords: number;
  assessments: number;
  riskFactors: string[];
  recommendedActions: string[];
}

export interface InterventionCommandCenter {
  studentsAnalysed: number;
  criticalCount: number;
  highRiskCount: number;
  watchCount: number;
  onTrackCount: number;
  students: StudentRisk[];
}

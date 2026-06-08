package com.smartattendance.dto;

import com.smartattendance.entity.Attendance;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AttendanceDTOs {

    @Data
    public static class MarkAttendanceRequest {
        private Long studentId;
        private Long subjectId;
        private LocalDate date;
        private Attendance.Status status;
        private String remarks;
    }

    @Data
    public static class BulkAttendanceRequest {
        private Long subjectId;
        private LocalDate date;
        private List<StudentAttendance> attendances;

        @Data
        public static class StudentAttendance {
            private Long studentId;
            private Attendance.Status status;
            private String remarks;
        }
    }

    @Data
    public static class AttendanceResponse {
        private Long id;
        private Long studentId;
        private String studentName;
        private String rollNumber;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private LocalDate date;
        private Attendance.Status status;
        private Long markedById;
        private String markedByName;
        private LocalDateTime markedAt;
        private String remarks;
    }

    @Data
    public static class AttendanceSummary {
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private Integer totalClasses;
        private Integer attended;   // present + late
        private Integer present;
        private Integer absent;
        private Integer late;
        private Integer excused;
        private Double percentage;
        private String status;      // "Safe" | "Warning" | "Danger"
    }

    @Data
    public static class PredictiveAttendance {
        private Long subjectId;
        private String subjectName;
        private Double currentAttendance;
        private Integer totalClasses;
        private Integer classesAttended;
        private Integer classesNeeded;
        private Integer classesRemaining;
        private String message;
    }
}

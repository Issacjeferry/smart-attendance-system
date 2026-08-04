package com.smartattendance.dto;

import com.smartattendance.entity.Attendance;
import lombok.Data;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AttendanceDTOs {

    @Data
    public static class MarkAttendanceRequest {
        @NotNull
        private Long studentId;
        @NotNull
        private Long subjectId;
        @NotNull @PastOrPresent
        private LocalDate date;
        @NotNull
        private Attendance.Status status;
        @Size(max = 255)
        private String remarks;
    }

    @Data
    public static class BulkAttendanceRequest {
        @NotNull
        private Long subjectId;
        @NotNull @PastOrPresent
        private LocalDate date;
        @NotEmpty @Size(max = 500) @Valid
        private List<StudentAttendance> attendances;

        @Data
        public static class StudentAttendance {
            @NotNull
            private Long studentId;
            @NotNull
            private Attendance.Status status;
            @Size(max = 255)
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

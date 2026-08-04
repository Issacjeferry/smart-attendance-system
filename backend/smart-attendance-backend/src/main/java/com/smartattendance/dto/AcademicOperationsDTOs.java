package com.smartattendance.dto;

import com.smartattendance.entity.Attendance;
import com.smartattendance.entity.AttendanceCorrection;
import com.smartattendance.entity.AttendanceSession;
import com.smartattendance.entity.Enrollment;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.*;

public final class AcademicOperationsDTOs {
    private AcademicOperationsDTOs() {}
    @Data public static class TermRequest { @NotBlank private String name; @NotNull private LocalDate startDate; @NotNull private LocalDate endDate; private boolean active; }
    @Data public static class EnrollmentRequest { @NotNull private Long studentId; @NotNull private Long subjectId; private Enrollment.Status status = Enrollment.Status.ACTIVE; }
    @Data public static class TimetableRequest { @NotNull private Long subjectId; @NotNull private DayOfWeek dayOfWeek; @NotNull private LocalTime startTime; @NotNull private LocalTime endTime; private String room; private String section; }
    @Data public static class SessionRequest { @NotNull private Long subjectId; @NotNull @PastOrPresent private LocalDate sessionDate; @NotBlank private String periodLabel; }
    @Data public static class CorrectionRequest { @NotNull private Long attendanceId; @NotNull private Attendance.Status requestedStatus; @NotBlank @Size(max=2000) private String reason; }
    @Data public static class CorrectionReview { @NotNull private AttendanceCorrection.Status status; @Size(max=2000) private String reviewNote; }
    @Data public static class SessionResponse { private Long id; private Long subjectId; private String subjectCode; private LocalDate sessionDate; private String periodLabel; private AttendanceSession.Status status; private String createdBy; private LocalDateTime submittedAt; private LocalDateTime lockedAt; }
}

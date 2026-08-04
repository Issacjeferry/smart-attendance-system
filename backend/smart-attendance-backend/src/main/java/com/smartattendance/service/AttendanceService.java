package com.smartattendance.service;

import com.smartattendance.dto.AttendanceDTOs;
import com.smartattendance.entity.Attendance;
import com.smartattendance.entity.Notification;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.AttendanceRepository;
import com.smartattendance.repository.SubjectRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceService {

    private static final double SAFE_ATTENDANCE_THRESHOLD = 75.0;

    private final AttendanceRepository attendanceRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AccessControlService accessControlService;
    private final AuditService auditService;

    public AttendanceDTOs.AttendanceResponse markAttendance(AttendanceDTOs.MarkAttendanceRequest request) {
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        accessControlService.requireSubjectOwnerOrAdmin(subject);
        User faculty = getCurrentUser();

        Attendance attendance = attendanceRepository.findByStudentAndSubjectAndDate(student, subject, request.getDate())
                .orElseGet(Attendance::new);
        attendance.setStudent(student);
        attendance.setSubject(subject);
        attendance.setDate(request.getDate());
        attendance.setStatus(request.getStatus());
        attendance.setRemarks(request.getRemarks());
        attendance.setMarkedBy(faculty);

        Attendance saved = attendanceRepository.save(attendance);
        auditService.record("UPSERT", "ATTENDANCE", saved.getId(), "student=" + student.getId() + ", subject=" + subject.getId() + ", date=" + request.getDate());
        notifyAttendanceRisk(student, subject);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AttendanceDTOs.AttendanceResponse> getAttendanceBySubject(Long subjectId, LocalDate startDate, LocalDate endDate) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        User viewer = accessControlService.currentUser();
        if (viewer.getRole() == User.Role.FACULTY) accessControlService.requireSubjectOwnerOrAdmin(subject);

        List<Attendance> records = (startDate != null && endDate != null)
                ? attendanceRepository.findBySubjectAndDateRange(subject, startDate, endDate)
                : attendanceRepository.findBySubject(subject);

        return records.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceDTOs.AttendanceResponse> getAttendanceByStudent(Long studentId, Long subjectId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        accessControlService.requireSelfOrStaff(studentId);

        List<Attendance> records;
        if (subjectId != null) {
            Subject subject = subjectRepository.findById(subjectId)
                    .orElseThrow(() -> new RuntimeException("Subject not found"));
            records = attendanceRepository.findByStudentAndSubject(student, subject);
        } else {
            records = attendanceRepository.findByStudent(student);
        }

        return records.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceDTOs.AttendanceSummary> getAttendanceSummary(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        accessControlService.requireSelfOrStaff(studentId);

        List<Subject> subjects = subjectRepository.findByDepartmentAndYearAndSemester(
                student.getDepartment(),
                student.getYear(),
                student.getSemester()
        );

        List<AttendanceDTOs.AttendanceSummary> summaries = new ArrayList<>();
        for (Subject subject : subjects) {
            int total = valueOrZero(attendanceRepository.countTotalByStudentAndSubject(student, subject));
            int present = valueOrZero(attendanceRepository.countPresentByStudentAndSubject(student, subject));
            int absent = valueOrZero(attendanceRepository.countAbsentByStudentAndSubject(student, subject));
            int late = valueOrZero(attendanceRepository.countLateByStudentAndSubject(student, subject));
            int excused = valueOrZero(attendanceRepository.countExcusedByStudentAndSubject(student, subject));
            int attended = present + late;

            int totalClasses = resolveTotalClasses(subject, total);
            double percentage = totalClasses > 0 ? ((double) attended / totalClasses) * 100 : 0.0;

            AttendanceDTOs.AttendanceSummary summary = new AttendanceDTOs.AttendanceSummary();
            summary.setSubjectId(subject.getId());
            summary.setSubjectName(subject.getName());
            summary.setSubjectCode(subject.getCode());
            summary.setTotalClasses(totalClasses);
            summary.setAttended(attended);
            summary.setPresent(present);
            summary.setAbsent(absent);
            summary.setLate(late);
            summary.setExcused(excused);
            summary.setPercentage(roundOneDecimal(percentage));
            summary.setStatus(resolveAttendanceStatus(percentage));
            summaries.add(summary);
        }

        return summaries;
    }

    @Transactional(readOnly = true)
    public AttendanceDTOs.PredictiveAttendance getPredictiveAttendance(Long studentId, Long subjectId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        accessControlService.requireSelfOrStaff(studentId);

        int total = valueOrZero(attendanceRepository.countTotalByStudentAndSubject(student, subject));
        int present = valueOrZero(attendanceRepository.countPresentByStudentAndSubject(student, subject));
        int late = valueOrZero(attendanceRepository.countLateByStudentAndSubject(student, subject));
        int attended = present + late;
        int totalClasses = resolveTotalClasses(subject, total);
        double percentage = totalClasses > 0 ? ((double) attended / totalClasses) * 100 : 0.0;

        int classesNeeded = 0;
        int classesRemaining = 0;
        String message;
        if (percentage < SAFE_ATTENDANCE_THRESHOLD) {
            classesNeeded = calculateClassesNeeded(attended, totalClasses);
            classesRemaining = classesNeeded;
            message = "You must attend the next " + classesNeeded + " classes to reach 75% attendance.";
        } else {
            classesRemaining = calculateSafeMisses(attended, totalClasses);
            message = "You are above 75% attendance and can miss up to " + classesRemaining + " classes safely.";
        }

        AttendanceDTOs.PredictiveAttendance predictive = new AttendanceDTOs.PredictiveAttendance();
        predictive.setSubjectId(subject.getId());
        predictive.setSubjectName(subject.getName());
        predictive.setCurrentAttendance(roundOneDecimal(percentage));
        predictive.setTotalClasses(totalClasses);
        predictive.setClassesAttended(attended);
        predictive.setClassesNeeded(classesNeeded);
        predictive.setClassesRemaining(classesRemaining);
        predictive.setMessage(message);
        return predictive;
    }

    public List<AttendanceDTOs.AttendanceResponse> markBulkAttendance(AttendanceDTOs.BulkAttendanceRequest request) {
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        accessControlService.requireSubjectOwnerOrAdmin(subject);
        User faculty = getCurrentUser();

        List<AttendanceDTOs.AttendanceResponse> responses = new ArrayList<>();
        for (AttendanceDTOs.BulkAttendanceRequest.StudentAttendance studentAttendance : request.getAttendances()) {
            User student = userRepository.findById(studentAttendance.getStudentId())
                    .orElseThrow(() -> new RuntimeException("Student not found with id: " + studentAttendance.getStudentId()));

            Optional<Attendance> existing = attendanceRepository.findByStudentAndSubjectAndDate(student, subject, request.getDate());
            Attendance attendance = existing.orElseGet(Attendance::new);
            attendance.setStudent(student);
            attendance.setSubject(subject);
            attendance.setDate(request.getDate());
            attendance.setStatus(studentAttendance.getStatus());
            attendance.setRemarks(studentAttendance.getRemarks());
            attendance.setMarkedBy(faculty);

            Attendance saved = attendanceRepository.save(attendance);
            auditService.record("UPSERT", "ATTENDANCE", saved.getId(), "bulk student=" + student.getId() + ", subject=" + subject.getId() + ", date=" + request.getDate());
            responses.add(toResponse(saved));
            notifyAttendanceRisk(student, subject);
        }

        return responses;
    }

    public AttendanceDTOs.AttendanceResponse toResponse(Attendance attendance) {
        AttendanceDTOs.AttendanceResponse response = new AttendanceDTOs.AttendanceResponse();
        response.setId(attendance.getId());
        response.setDate(attendance.getDate());
        response.setStatus(attendance.getStatus());
        response.setRemarks(attendance.getRemarks());
        response.setMarkedAt(attendance.getMarkedAt());

        if (attendance.getStudent() != null) {
            response.setStudentId(attendance.getStudent().getId());
            response.setStudentName(attendance.getStudent().getName());
            response.setRollNumber(attendance.getStudent().getRollNumber());
        }
        if (attendance.getSubject() != null) {
            response.setSubjectId(attendance.getSubject().getId());
            response.setSubjectName(attendance.getSubject().getName());
            response.setSubjectCode(attendance.getSubject().getCode());
        }
        if (attendance.getMarkedBy() != null) {
            response.setMarkedById(attendance.getMarkedBy().getId());
            response.setMarkedByName(attendance.getMarkedBy().getName());
        }

        return response;
    }

    private void notifyAttendanceRisk(User student, Subject subject) {
        try {
            int total = valueOrZero(attendanceRepository.countTotalByStudentAndSubject(student, subject));
            int present = valueOrZero(attendanceRepository.countPresentByStudentAndSubject(student, subject));
            int late = valueOrZero(attendanceRepository.countLateByStudentAndSubject(student, subject));
            int attended = present + late;
            int totalClasses = resolveTotalClasses(subject, total);
            double percentage = totalClasses > 0 ? ((double) attended / totalClasses) * 100 : 100.0;

            if (percentage < 50.0) {
                int needed = calculateClassesNeeded(attended, totalClasses);
                notificationService.createNotification(
                        student.getId(),
                        "Critical Attendance Alert",
                        "Your attendance in " + subject.getName() + " is critically low at "
                                + String.format("%.1f", percentage) + "%. Attend the next " + needed
                                + " classes to recover to 75%.",
                        Notification.Type.DANGER,
                        "/student/attendance"
                );
            } else if (percentage < SAFE_ATTENDANCE_THRESHOLD) {
                int needed = calculateClassesNeeded(attended, totalClasses);
                notificationService.createNotification(
                        student.getId(),
                        "Low Attendance Warning",
                        "Your attendance in " + subject.getName() + " is "
                                + String.format("%.1f", percentage) + "%. Attend " + needed
                                + " more classes to reach the safe threshold.",
                        Notification.Type.WARNING,
                        "/student/attendance"
                );
            }
        } catch (Exception exception) {
            System.err.println("[WARN] Failed to send attendance notification: " + exception.getMessage());
        }
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private int resolveTotalClasses(Subject subject, int recordedTotal) {
        if (subject.getTotalClasses() != null && subject.getTotalClasses() > 0) {
            return subject.getTotalClasses();
        }
        return Math.max(recordedTotal, 0);
    }

    private int calculateClassesNeeded(int attended, int totalClasses) {
        if (totalClasses <= 0) {
            return 0;
        }
        return Math.max((int) Math.ceil((0.75 * totalClasses - attended) / 0.25), 0);
    }

    private int calculateSafeMisses(int attended, int totalClasses) {
        if (totalClasses <= 0) {
            return 0;
        }
        return Math.max((int) Math.floor((attended - 0.75 * totalClasses) / 0.75), 0);
    }

    private String resolveAttendanceStatus(double percentage) {
        if (percentage >= SAFE_ATTENDANCE_THRESHOLD) {
            return "Safe";
        }
        if (percentage >= 60.0) {
            return "Warning";
        }
        return "Danger";
    }

    private int valueOrZero(Integer value) {
        return value == null ? 0 : value;
    }

    private double roundOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}

package com.smartattendance.service;

import com.smartattendance.dto.InterventionDTOs;
import com.smartattendance.entity.Attendance;
import com.smartattendance.entity.InternalMark;
import com.smartattendance.entity.Notification;
import com.smartattendance.entity.User;
import com.smartattendance.repository.AttendanceRepository;
import com.smartattendance.repository.InternalMarkRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InterventionService {
    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;
    private final InternalMarkRepository markRepository;
    private final NotificationService notificationService;

    public InterventionDTOs.CommandCenter getCommandCenter() {
        List<InterventionDTOs.StudentRisk> risks = userRepository.findByRole(User.Role.STUDENT).stream()
                .map(this::analyse)
                .sorted(Comparator.comparingDouble(InterventionDTOs.StudentRisk::getRiskScore).reversed())
                .toList();

        return new InterventionDTOs.CommandCenter(
                risks.size(),
                risks.stream().filter(r -> "CRITICAL".equals(r.getRiskLevel())).count(),
                risks.stream().filter(r -> "HIGH".equals(r.getRiskLevel())).count(),
                risks.stream().filter(r -> "WATCH".equals(r.getRiskLevel())).count(),
                risks.stream().filter(r -> "ON_TRACK".equals(r.getRiskLevel())).count(),
                risks
        );
    }

    @Transactional
    public InterventionDTOs.NotifyResponse notifyStudent(Long studentId, String customMessage) {
        User student = userRepository.findById(studentId)
                .filter(user -> user.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        InterventionDTOs.StudentRisk risk = analyse(student);
        String message = customMessage == null || customMessage.isBlank()
                ? defaultInterventionMessage(risk)
                : customMessage.trim();
        Notification notification = notificationService.createNotification(
                studentId, "Academic support plan", message, Notification.Type.WARNING, "/student/dashboard");
        return new InterventionDTOs.NotifyResponse(notification.getId(), "Support alert sent to " + student.getName());
    }

    private InterventionDTOs.StudentRisk analyse(User student) {
        List<Attendance> attendance = attendanceRepository.findByStudent(student);
        List<InternalMark> marks = markRepository.findByStudent(student);

        long attended = attendance.stream().filter(a -> a.getStatus() == Attendance.Status.PRESENT
                || a.getStatus() == Attendance.Status.LATE).count();
        double attendancePercentage = attendance.isEmpty() ? 100.0 : attended * 100.0 / attendance.size();
        double marksPercentage = marks.isEmpty() ? 100.0 : marks.stream()
                .mapToDouble(mark -> mark.getTotalMarks() > 0 ? mark.getMarksObtained() * 100.0 / mark.getTotalMarks() : 0)
                .average().orElse(100.0);

        // Explainable weighted score: attendance is the strongest leading signal, marks confirm academic impact.
        double attendanceRisk = Math.max(0, (75.0 - attendancePercentage) / 75.0 * 65.0);
        double marksRisk = Math.max(0, (50.0 - marksPercentage) / 50.0 * 35.0);
        double evidencePenalty = (attendance.isEmpty() ? 8 : 0) + (marks.isEmpty() ? 7 : 0);
        double score = Math.min(100, attendanceRisk + marksRisk + evidencePenalty);
        score = Math.round(score * 10.0) / 10.0;

        List<String> factors = new ArrayList<>();
        List<String> actions = new ArrayList<>();
        if (attendancePercentage < 75) {
            factors.add(String.format("Attendance is %.1f%%, below the 75%% requirement", attendancePercentage));
            actions.add("Create a subject-wise attendance recovery plan");
        }
        if (marksPercentage < 50) {
            factors.add(String.format("Assessment average is %.1f%%", marksPercentage));
            actions.add("Schedule a faculty mentoring and remedial-learning session");
        }
        if (attendance.isEmpty() || marks.isEmpty()) {
            factors.add("Academic evidence is incomplete");
            actions.add("Verify that attendance and assessments are being recorded");
        }
        if (factors.isEmpty()) {
            factors.add("Attendance and assessment indicators are healthy");
            actions.add("Continue current learning plan");
        }
        if (score >= 70) actions.add(0, "Contact the student within 24 hours");

        String level = score >= 70 ? "CRITICAL" : score >= 45 ? "HIGH" : score >= 20 ? "WATCH" : "ON_TRACK";
        return new InterventionDTOs.StudentRisk(student.getId(), student.getName(), student.getRollNumber(),
                student.getDepartment(), student.getYear(), student.getSemester(), score, level,
                round(attendancePercentage), round(marksPercentage), attendance.size(), marks.size(), factors, actions);
    }

    private String defaultInterventionMessage(InterventionDTOs.StudentRisk risk) {
        return String.format("We noticed that your current attendance is %.1f%% and assessment average is %.1f%%. "
                        + "This is a support alert, not a penalty. Please review your dashboard and meet your faculty mentor so we can build a recovery plan together.",
                risk.getAttendancePercentage(), risk.getMarksPercentage());
    }

    private double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}

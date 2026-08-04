package com.smartattendance.service;

import com.smartattendance.dto.AttendanceDTOs;
import com.smartattendance.dto.DashboardDTOs;
import com.smartattendance.dto.MarkDTOs;
import com.smartattendance.entity.Attendance;
import com.smartattendance.entity.InternalMark;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.AttendanceRepository;
import com.smartattendance.repository.InternalMarkRepository;
import com.smartattendance.repository.SubjectRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final AttendanceRepository attendanceRepository;
    private final InternalMarkRepository internalMarkRepository;
    private final AttendanceService attendanceService;
    private final MarkService markService;

    public DashboardDTOs.AdminOverview getAdminOverview() {
        DashboardDTOs.AdminOverview overview = new DashboardDTOs.AdminOverview();
        overview.setTotalStudents((int) userRepository.countByRole(User.Role.STUDENT));
        overview.setTotalFaculty((int) userRepository.countByRole(User.Role.FACULTY));
        overview.setTotalSubjects((int) subjectRepository.count());

        List<Attendance> allAttendance = attendanceRepository.findAll();
        long attendedCount = allAttendance.stream()
                .filter(this::isAttended)
                .count();
        double averageAttendance = allAttendance.isEmpty() ? 0.0 : ((double) attendedCount / allAttendance.size()) * 100;
        overview.setAverageAttendance(roundOneDecimal(averageAttendance));

        List<InternalMark> allMarks = internalMarkRepository.findAll();
        double averagePerformance = allMarks.stream()
                .filter(mark -> mark.getTotalMarks() != null && mark.getTotalMarks() > 0)
                .mapToDouble(mark -> (mark.getMarksObtained() / mark.getTotalMarks()) * 100)
                .average()
                .orElse(0.0);
        overview.setAveragePerformance(roundOneDecimal(averagePerformance));

        Map<String, List<Attendance>> attendanceByMonth = allAttendance.stream()
                .collect(Collectors.groupingBy(attendance -> attendance.getDate().getMonth()
                        .getDisplayName(TextStyle.SHORT, Locale.ENGLISH), LinkedHashMap::new, Collectors.toList()));

        List<DashboardDTOs.AttendanceTrend> trends = attendanceByMonth.entrySet().stream()
                .map(entry -> new DashboardDTOs.AttendanceTrend(
                        entry.getKey(),
                        roundOneDecimal(entry.getValue().stream().filter(this::isAttended).count() * 100.0 / entry.getValue().size())
                ))
                .collect(Collectors.toList());

        if (trends.isEmpty()) {
            trends.add(new DashboardDTOs.AttendanceTrend("No Data", 0.0));
        }
        overview.setAttendanceTrends(trends);

        List<DashboardDTOs.SubjectPerformance> performances = subjectRepository.findAll().stream()
                .map(subject -> {
                    List<InternalMark> subjectMarks = internalMarkRepository.findBySubject(subject);
                    double average = subjectMarks.stream()
                            .filter(mark -> mark.getTotalMarks() != null && mark.getTotalMarks() > 0)
                            .mapToDouble(mark -> (mark.getMarksObtained() / mark.getTotalMarks()) * 100)
                            .average()
                            .orElse(0.0);
                    return new DashboardDTOs.SubjectPerformance(subject.getName(), roundOneDecimal(average));
                })
                .collect(Collectors.toList());
        overview.setSubjectPerformances(performances);

        return overview;
    }

    public DashboardDTOs.FacultyOverview getFacultyOverview() {
        User faculty = getCurrentUser();
        List<Subject> subjects = subjectRepository.findByFaculty(faculty);

        DashboardDTOs.FacultyOverview overview = new DashboardDTOs.FacultyOverview();
        overview.setTotalSubjects(subjects.size());

        Set<Long> studentIds = new TreeSet<>();
        for (Subject subject : subjects) {
            userRepository.findByRoleAndDepartment(User.Role.STUDENT, subject.getDepartment()).stream()
                    .filter(student -> subject.getYear().equals(student.getYear()) && subject.getSemester().equals(student.getSemester()))
                    .forEach(student -> studentIds.add(student.getId()));
        }
        overview.setTotalStudents(studentIds.size());

        List<Attendance> facultyAttendance = new ArrayList<>();
        for (Subject subject : subjects) {
            facultyAttendance.addAll(attendanceRepository.findBySubject(subject));
        }

        long attendedCount = facultyAttendance.stream().filter(this::isAttended).count();
        double averageAttendance = facultyAttendance.isEmpty() ? 0.0 : (attendedCount * 100.0) / facultyAttendance.size();
        overview.setAverageAttendance(roundOneDecimal(averageAttendance));

        List<DashboardDTOs.AttendanceTrend> trends = facultyAttendance.stream()
                .collect(Collectors.groupingBy(Attendance::getDate))
                .entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> new DashboardDTOs.AttendanceTrend(
                        entry.getKey().toString(),
                        roundOneDecimal(entry.getValue().stream().filter(this::isAttended).count() * 100.0 / entry.getValue().size())
                ))
                .collect(Collectors.toList());

        if (trends.size() > 7) {
            trends = trends.subList(trends.size() - 7, trends.size());
        }
        if (trends.isEmpty()) {
            trends.add(new DashboardDTOs.AttendanceTrend("No Classes", 0.0));
        }
        overview.setAttendanceTrends(trends);

        return overview;
    }

    public DashboardDTOs.StudentOverview getStudentOverview() {
        User student = getCurrentUser();

        DashboardDTOs.StudentOverview overview = new DashboardDTOs.StudentOverview();
        List<AttendanceDTOs.AttendanceSummary> attendanceSummaries = attendanceService.getAttendanceSummary(student.getId());
        overview.setAttendanceSummary(attendanceSummaries);
        overview.setOverallAttendance(roundOneDecimal(attendanceSummaries.stream()
                .mapToDouble(AttendanceDTOs.AttendanceSummary::getPercentage)
                .average()
                .orElse(0.0)));

        List<MarkDTOs.MarkSummary> markSummaries = markService.getMarkSummary(student.getId());
        overview.setMarkSummary(markSummaries);
        overview.setAveragePerformance(roundOneDecimal(markSummaries.stream()
                .filter(summary -> summary.getAverage() != null)
                .mapToDouble(summary -> (summary.getAverage() / 50.0) * 100)
                .average()
                .orElse(0.0)));

        return overview;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private boolean isAttended(Attendance attendance) {
        return attendance.getStatus() == Attendance.Status.PRESENT || attendance.getStatus() == Attendance.Status.LATE;
    }

    private double roundOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}

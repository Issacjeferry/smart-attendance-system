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
import java.util.*;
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

        // Calculate average attendance from all attendance records
        List<Attendance> allAttendance = attendanceRepository.findAll();
        long totalCount = allAttendance.size();
        long attendedCount = allAttendance.stream()
                .filter(a -> a.getStatus() == Attendance.Status.PRESENT || a.getStatus() == Attendance.Status.LATE)
                .count();
        double avgAttendance = totalCount > 0 ? ((double) attendedCount / totalCount) * 100 : 0.0;
        overview.setAverageAttendance(Math.round(avgAttendance * 10.0) / 10.0);

        // Calculate average performance across all internal marks
        List<InternalMark> allMarks = internalMarkRepository.findAll();
        double avgPerformance = allMarks.stream()
                .filter(m -> m.getTotalMarks() > 0)
                .mapToDouble(m -> (m.getMarksObtained() / m.getTotalMarks()) * 100)
                .average()
                .orElse(0.0);
        overview.setAveragePerformance(Math.round(avgPerformance * 10.0) / 10.0);

        // Monthly attendance trends
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        List<DashboardDTOs.AttendanceTrend> trends = new ArrayList<>();
        for (int i = 0; i < months.length; i++) {
            final int monthIdx = i + 1; // LocalDate months are 1-based
            List<Attendance> monthAtt = allAttendance.stream()
                    .filter(a -> a.getDate().getMonthValue() == monthIdx)
                    .collect(Collectors.toList());
            if (!monthAtt.isEmpty()) {
                long total = monthAtt.size();
                long present = monthAtt.stream()
                        .filter(a -> a.getStatus() == Attendance.Status.PRESENT || a.getStatus() == Attendance.Status.LATE)
                        .count();
                trends.add(new DashboardDTOs.AttendanceTrend(months[i], Math.round(((double) present / total) * 1000.0) / 10.0));
            }
        }
        if (trends.isEmpty()) {
            trends.add(new DashboardDTOs.AttendanceTrend("No Data", 0.0));
        }
        overview.setAttendanceTrends(trends);

        // Subject performance
        List<Subject> subjects = subjectRepository.findAll();
        List<DashboardDTOs.SubjectPerformance> performances = new ArrayList<>();
        for (Subject subject : subjects) {
            List<InternalMark> subjectMarks = internalMarkRepository.findBySubject(subject);
            double subjectAvg = subjectMarks.stream()
                    .filter(m -> m.getTotalMarks() > 0)
                    .mapToDouble(m -> (m.getMarksObtained() / m.getTotalMarks()) * 100)
                    .average()
                    .orElse(0.0);
            DashboardDTOs.SubjectPerformance performance = new DashboardDTOs.SubjectPerformance();
            performance.setSubjectName(subject.getName());
            performance.setAverageMark(Math.round(subjectAvg * 10.0) / 10.0);
            performances.add(performance);
        }
        overview.setSubjectPerformances(performances);

        return overview;
    }

    public DashboardDTOs.FacultyOverview getFacultyOverview() {
        User faculty = userRepository.findByEmail(
                        SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Subject> subjects = subjectRepository.findByFaculty(faculty);

        DashboardDTOs.FacultyOverview overview = new DashboardDTOs.FacultyOverview();
        overview.setTotalSubjects(subjects.size());

        // Count distinct students across faculty's subjects
        Set<Long> studentIds = new HashSet<>();
        for (Subject subject : subjects) {
            userRepository.findByRoleAndDepartment(User.Role.STUDENT, subject.getDepartment())
                    .stream()
                    .filter(s -> s.getYear() != null && s.getYear().equals(subject.getYear())
                            && s.getSemester() != null && s.getSemester().equals(subject.getSemester()))
                    .forEach(s -> studentIds.add(s.getId()));
        }
        overview.setTotalStudents(studentIds.size());

        // Attendance across faculty's subjects
        List<Attendance> facultyAttendance = new ArrayList<>();
        for (Subject subject : subjects) {
            facultyAttendance.addAll(attendanceRepository.findBySubject(subject));
        }

        long totalAtt   = facultyAttendance.size();
        long presentAtt = facultyAttendance.stream()
                .filter(a -> a.getStatus() == Attendance.Status.PRESENT || a.getStatus() == Attendance.Status.LATE)
                .count();
        double avgAttendance = totalAtt > 0 ? Math.round(((double) presentAtt / totalAtt) * 1000.0) / 10.0 : 0.0;
        overview.setAverageAttendance(avgAttendance);

        // Last 5 class-days as trend
        List<LocalDate> dates = facultyAttendance.stream()
                .map(Attendance::getDate)
                .distinct()
                .sorted()
                .collect(Collectors.toList());

        List<DashboardDTOs.AttendanceTrend> trends = new ArrayList<>();
        for (LocalDate date : dates) {
            List<Attendance> dateAtt = facultyAttendance.stream()
                    .filter(a -> a.getDate().equals(date))
                    .collect(Collectors.toList());
            long total   = dateAtt.size();
            long present = dateAtt.stream()
                    .filter(a -> a.getStatus() == Attendance.Status.PRESENT || a.getStatus() == Attendance.Status.LATE)
                    .count();
            String label = date.getDayOfMonth() + "/" + date.getMonthValue();
            trends.add(new DashboardDTOs.AttendanceTrend(label, Math.round(((double) present / total) * 1000.0) / 10.0));
        }

        if (trends.isEmpty()) {
            trends.add(new DashboardDTOs.AttendanceTrend("No Classes", 0.0));
        } else if (trends.size() > 7) {
            trends = trends.subList(trends.size() - 7, trends.size());
        }
        overview.setAttendanceTrends(trends);

        return overview;
    }

    public DashboardDTOs.StudentOverview getStudentOverview() {
        User student = userRepository.findByEmail(
                        SecurityContextHolder.getContext().getAuthentication().getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        DashboardDTOs.StudentOverview overview = new DashboardDTOs.StudentOverview();

        // Attendance summary (now returns proper DTOs from refactored service)
        List<AttendanceDTOs.AttendanceSummary> attendanceSummaries = attendanceService.getAttendanceSummary(student.getId());
        overview.setAttendanceSummary(attendanceSummaries);

        // Overall attendance = average of all subject percentages
        double overallAttendance = attendanceSummaries.isEmpty() ? 0.0
                : attendanceSummaries.stream()
                        .mapToDouble(AttendanceDTOs.AttendanceSummary::getPercentage)
                        .average().orElse(0.0);
        overview.setOverallAttendance(Math.round(overallAttendance * 10.0) / 10.0);

        // Mark summary (now returns proper DTOs from refactored service)
        List<MarkDTOs.MarkSummary> markSummaries = markService.getMarkSummary(student.getId());
        overview.setMarkSummary(markSummaries);

        // Average performance = average of non-null averages
        double avgPerf = markSummaries.stream()
                .filter(m -> m.getAverage() != null)
                .mapToDouble(m -> (m.getAverage() / 50.0) * 100)
                .average().orElse(0.0);
        overview.setAveragePerformance(Math.round(avgPerf * 10.0) / 10.0);

        return overview;
    }
}

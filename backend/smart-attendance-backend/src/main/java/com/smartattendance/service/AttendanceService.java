package com.smartattendance.service;

import com.smartattendance.dto.AttendanceDTOs;
import com.smartattendance.entity.Attendance;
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

    private final AttendanceRepository attendanceRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;

    public AttendanceDTOs.AttendanceResponse markAttendance(AttendanceDTOs.MarkAttendanceRequest request) {
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        User faculty = userRepository.findById(getCurrentUserId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        Attendance attendance = new Attendance();
        attendance.setStudent(student);
        attendance.setSubject(subject);
        attendance.setDate(request.getDate());
        attendance.setStatus(request.getStatus());
        attendance.setRemarks(request.getRemarks());
        attendance.setMarkedBy(faculty);

        Attendance saved = attendanceRepository.save(attendance);
        return toResponse(saved);
    }

    public List<AttendanceDTOs.AttendanceResponse> getAttendanceBySubject(Long subjectId, LocalDate startDate, LocalDate endDate) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        List<Attendance> records;
        if (startDate != null && endDate != null) {
            records = attendanceRepository.findBySubjectAndDateRange(subject, startDate, endDate);
        } else {
            records = attendanceRepository.findBySubject(subject);
        }
        return records.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AttendanceDTOs.AttendanceResponse> getAttendanceByStudent(Long studentId, Long subjectId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Attendance> records;
        if (subjectId != null) {
            Subject subject = subjectRepository.findById(subjectId)
                    .orElseThrow(() -> new RuntimeException("Subject not found"));
            records = attendanceRepository.findByStudentAndSubject(student, subject);
        } else {
            records = attendanceRepository.findByStudent(student);
        }
        return records.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AttendanceDTOs.AttendanceSummary> getAttendanceSummary(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Subject> subjects = subjectRepository.findByDepartmentAndYearAndSemester(
                student.getDepartment(), student.getYear(), student.getSemester());

        List<AttendanceDTOs.AttendanceSummary> summaries = new ArrayList<>();

        for (Subject subject : subjects) {
            Integer total   = attendanceRepository.countTotalByStudentAndSubject(student, subject);
            Integer present = attendanceRepository.countPresentByStudentAndSubject(student, subject);
            Integer absent  = attendanceRepository.countAbsentByStudentAndSubject(student, subject);
            Integer late    = attendanceRepository.countLateByStudentAndSubject(student, subject);
            Integer excused = attendanceRepository.countExcusedByStudentAndSubject(student, subject);

            // Count attended = present + late (late students did attend the class)
            int attended = (present != null ? present : 0) + (late != null ? late : 0);

            double percentage = (total != null && total > 0)
                    ? ((double) attended / total) * 100
                    : 0.0;

            AttendanceDTOs.AttendanceSummary summary = new AttendanceDTOs.AttendanceSummary();
            summary.setSubjectId(subject.getId());
            summary.setSubjectName(subject.getName());
            summary.setSubjectCode(subject.getCode());
            summary.setTotalClasses(total != null ? total : 0);
            summary.setPresent(present != null ? present : 0);
            summary.setAttended(attended);
            summary.setAbsent(absent != null ? absent : 0);
            summary.setLate(late != null ? late : 0);
            summary.setExcused(excused != null ? excused : 0);
            summary.setPercentage(Math.round(percentage * 10.0) / 10.0);

            if (percentage >= 75) summary.setStatus("Safe");
            else if (percentage >= 60) summary.setStatus("Warning");
            else summary.setStatus("Danger");

            summaries.add(summary);
        }

        return summaries;
    }

    public AttendanceDTOs.PredictiveAttendance getPredictiveAttendance(Long studentId, Long subjectId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        Integer total   = attendanceRepository.countTotalByStudentAndSubject(student, subject);
        Integer present = attendanceRepository.countPresentByStudentAndSubject(student, subject);
        Integer late    = attendanceRepository.countLateByStudentAndSubject(student, subject);

        int totalCount   = total   != null ? total   : 0;
        int presentCount = present != null ? present : 0;
        int lateCount    = late    != null ? late    : 0;
        int attended     = presentCount + lateCount;

        // Use subject.totalClasses if tracked, otherwise use recorded total
        int totalClassesConducted = (subject.getTotalClasses() != null && subject.getTotalClasses() > 0)
                ? subject.getTotalClasses()
                : Math.max(totalCount, 1);

        double currentAttendance = ((double) attended / totalClassesConducted) * 100;

        int classesNeeded = 0;
        String message;

        if (currentAttendance < 75) {
            // (attended + X) / (total + X) >= 0.75  =>  X >= (0.75*total - attended) / 0.25
            double needed = Math.ceil((0.75 * totalClassesConducted - attended) / 0.25);
            classesNeeded = Math.max((int) needed, 0);
            message = "You must attend the next " + classesNeeded + " consecutive classes to reach 75% attendance.";
        } else {
            double canMiss = Math.floor((attended - 0.75 * totalClassesConducted) / 0.75);
            message = "Attendance is above 75%! You can afford to miss up to " + (int) canMiss + " more class(es).";
        }

        AttendanceDTOs.PredictiveAttendance predictive = new AttendanceDTOs.PredictiveAttendance();
        predictive.setSubjectId(subject.getId());
        predictive.setSubjectName(subject.getName());
        predictive.setCurrentAttendance(Math.round(currentAttendance * 10.0) / 10.0);
        predictive.setTotalClasses(totalClassesConducted);
        predictive.setClassesAttended(attended);
        predictive.setClassesNeeded(classesNeeded);
        predictive.setClassesRemaining(classesNeeded);
        predictive.setMessage(message);

        return predictive;
    }

    @Transactional
    public List<AttendanceDTOs.AttendanceResponse> markBulkAttendance(AttendanceDTOs.BulkAttendanceRequest request) {
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        User faculty = userRepository.findById(getCurrentUserId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        List<AttendanceDTOs.AttendanceResponse> savedRecords = new ArrayList<>();
        for (AttendanceDTOs.BulkAttendanceRequest.StudentAttendance sa : request.getAttendances()) {
            User student = userRepository.findById(sa.getStudentId())
                    .orElseThrow(() -> new RuntimeException("Student not found with id: " + sa.getStudentId()));

            Optional<Attendance> existing = attendanceRepository.findByStudentAndSubjectAndDate(
                    student, subject, request.getDate());

            Attendance attendance;
            if (existing.isPresent()) {
                attendance = existing.get();
            } else {
                attendance = new Attendance();
                attendance.setStudent(student);
                attendance.setSubject(subject);
                attendance.setDate(request.getDate());
            }

            attendance.setStatus(sa.getStatus());
            attendance.setRemarks(sa.getRemarks());
            attendance.setMarkedBy(faculty);

            savedRecords.add(toResponse(attendanceRepository.save(attendance)));
        }
        return savedRecords;
    }

    // ─── Helper: Convert entity to response DTO ────────────────────────────────
    public AttendanceDTOs.AttendanceResponse toResponse(Attendance a) {
        AttendanceDTOs.AttendanceResponse dto = new AttendanceDTOs.AttendanceResponse();
        dto.setId(a.getId());
        dto.setDate(a.getDate());
        dto.setStatus(a.getStatus());
        dto.setRemarks(a.getRemarks());
        dto.setMarkedAt(a.getMarkedAt());

        if (a.getStudent() != null) {
            dto.setStudentId(a.getStudent().getId());
            dto.setStudentName(a.getStudent().getName());
            dto.setRollNumber(a.getStudent().getRollNumber());
        }
        if (a.getSubject() != null) {
            dto.setSubjectId(a.getSubject().getId());
            dto.setSubjectName(a.getSubject().getName());
            dto.setSubjectCode(a.getSubject().getCode());
        }
        if (a.getMarkedBy() != null) {
            dto.setMarkedById(a.getMarkedBy().getId());
            dto.setMarkedByName(a.getMarkedBy().getName());
        }
        return dto;
    }

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }
}

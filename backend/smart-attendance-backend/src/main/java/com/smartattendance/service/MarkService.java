package com.smartattendance.service;

import com.smartattendance.dto.MarkDTOs;
import com.smartattendance.entity.InternalMark;
import com.smartattendance.entity.Notification;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.InternalMarkRepository;
import com.smartattendance.repository.SubjectRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MarkService {

    private final InternalMarkRepository internalMarkRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AccessControlService accessControlService;
    private final AuditService auditService;

    public MarkDTOs.MarkResponse addMark(MarkDTOs.AddMarkRequest request) {
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        accessControlService.requireSubjectOwnerOrAdmin(subject);
        validateMarks(request);
        User faculty = getCurrentUser();

        InternalMark mark = internalMarkRepository
                .findByStudentAndSubjectAndExamType(student, subject, request.getExamType())
                .orElseGet(InternalMark::new);
        mark.setStudent(student);
        mark.setSubject(subject);
        mark.setExamType(request.getExamType());
        mark.setMarksObtained(request.getMarksObtained());
        mark.setTotalMarks(request.getTotalMarks());
        mark.setComments(request.getComments());
        mark.setGradedBy(faculty);

        InternalMark saved = internalMarkRepository.save(mark);
        auditService.record("UPSERT", "MARK", saved.getId(), "student=" + student.getId() + ", subject=" + subject.getId() + ", exam=" + request.getExamType());
        notifyStudentOfPublishedMarks(student, subject, request);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MarkDTOs.MarkResponse> getMarksByStudent(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        accessControlService.requireSelfOrStaff(studentId);
        return internalMarkRepository.findByStudent(student)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MarkDTOs.MarkResponse> getMarksBySubject(Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        accessControlService.requireSubjectOwnerOrAdmin(subject);
        return internalMarkRepository.findBySubject(subject)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MarkDTOs.MarkSummary> getMarkSummary(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        accessControlService.requireSelfOrStaff(studentId);

        List<Subject> subjects = subjectRepository.findByDepartmentAndYearAndSemester(
                student.getDepartment(),
                student.getYear(),
                student.getSemester()
        );

        List<MarkDTOs.MarkSummary> summaries = new ArrayList<>();
        for (Subject subject : subjects) {
            List<InternalMark> marks = internalMarkRepository.findByStudentAndSubject(student, subject);

            Double internal1 = null;
            Double internal2 = null;
            Double assignment = null;
            Double quiz = null;
            Double average = null;

            for (InternalMark mark : marks) {
                switch (mark.getExamType()) {
                    case INTERNAL1 -> internal1 = mark.getMarksObtained();
                    case INTERNAL2 -> internal2 = mark.getMarksObtained();
                    case ASSIGNMENT -> assignment = mark.getMarksObtained();
                    case QUIZ -> quiz = mark.getMarksObtained();
                    default -> {
                    }
                }
            }

            if (internal1 != null && internal2 != null) {
                average = (internal1 + internal2) / 2.0;
            } else if (internal1 != null) {
                average = internal1;
            } else if (internal2 != null) {
                average = internal2;
            }

            MarkDTOs.MarkSummary summary = new MarkDTOs.MarkSummary();
            summary.setSubjectId(subject.getId());
            summary.setSubjectName(subject.getName());
            summary.setSubjectCode(subject.getCode());
            summary.setInternal1(internal1);
            summary.setInternal2(internal2);
            summary.setAssignment(assignment);
            summary.setQuiz(quiz);
            summary.setAverage(average == null ? null : Math.round(average * 10.0) / 10.0);
            if (average == null) {
                summary.setStatus("Pending");
            } else {
                summary.setStatus(average >= 25.0 ? "Pass" : "Fail");
            }
            summaries.add(summary);
        }

        return summaries;
    }

    public MarkDTOs.MarkResponse updateMark(Long id, MarkDTOs.AddMarkRequest request) {
        InternalMark mark = internalMarkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mark not found"));
        accessControlService.requireSubjectOwnerOrAdmin(mark.getSubject());
        validateMarks(request);
        mark.setMarksObtained(request.getMarksObtained());
        mark.setTotalMarks(request.getTotalMarks());
        mark.setComments(request.getComments());
        mark.setGradedBy(getCurrentUser());
        InternalMark saved = internalMarkRepository.save(mark);
        auditService.record("UPDATE", "MARK", saved.getId(), "marks updated");
        return toResponse(saved);
    }

    public void deleteMark(Long id) {
        InternalMark mark = internalMarkRepository.findById(id).orElseThrow(() -> new RuntimeException("Mark not found"));
        accessControlService.requireSubjectOwnerOrAdmin(mark.getSubject());
        internalMarkRepository.deleteById(id);
        auditService.record("DELETE", "MARK", id, "mark deleted");
    }

    public MarkDTOs.MarkResponse toResponse(InternalMark mark) {
        MarkDTOs.MarkResponse response = new MarkDTOs.MarkResponse();
        response.setId(mark.getId());
        response.setExamType(mark.getExamType());
        response.setMarksObtained(mark.getMarksObtained());
        response.setTotalMarks(mark.getTotalMarks());
        response.setPercentage(mark.getTotalMarks() > 0
                ? Math.round((mark.getMarksObtained() / mark.getTotalMarks()) * 1000.0) / 10.0
                : 0.0);
        response.setComments(mark.getComments());
        response.setGradedAt(mark.getGradedAt());

        if (mark.getStudent() != null) {
            response.setStudentId(mark.getStudent().getId());
            response.setStudentName(mark.getStudent().getName());
            response.setRollNumber(mark.getStudent().getRollNumber());
        }
        if (mark.getSubject() != null) {
            response.setSubjectId(mark.getSubject().getId());
            response.setSubjectName(mark.getSubject().getName());
            response.setSubjectCode(mark.getSubject().getCode());
        }
        if (mark.getGradedBy() != null) {
            response.setGradedById(mark.getGradedBy().getId());
            response.setGradedByName(mark.getGradedBy().getName());
        }

        return response;
    }

    private void notifyStudentOfPublishedMarks(User student, Subject subject, MarkDTOs.AddMarkRequest request) {
        try {
            double percentage = request.getTotalMarks() > 0
                    ? (request.getMarksObtained() / request.getTotalMarks()) * 100
                    : 0.0;
            String examLabel = request.getExamType().name().replace("_", " ");
            notificationService.createNotification(
                    student.getId(),
                    "Marks Published: " + subject.getCode(),
                    examLabel + " marks for " + subject.getName() + " have been uploaded. You scored "
                            + request.getMarksObtained() + "/" + request.getTotalMarks() + " ("
                            + String.format("%.1f", percentage) + "%).",
                    Notification.Type.SUCCESS,
                    "/student/marks"
            );
        } catch (Exception exception) {
            System.err.println("[WARN] Mark notification failed: " + exception.getMessage());
        }
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void validateMarks(MarkDTOs.AddMarkRequest request) {
        if (request.getMarksObtained() > request.getTotalMarks()) {
            throw new IllegalArgumentException("Marks obtained cannot exceed total marks");
        }
    }
}

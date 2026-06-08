package com.smartattendance.service;

import com.smartattendance.dto.MarkDTOs;
import com.smartattendance.entity.InternalMark;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.InternalMarkRepository;
import com.smartattendance.repository.SubjectRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class MarkService {

    private final InternalMarkRepository internalMarkRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;

    public MarkDTOs.MarkResponse addMark(MarkDTOs.AddMarkRequest request) {
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        User faculty = userRepository.findById(getCurrentUserId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        // Check if mark already exists
        if (internalMarkRepository.findByStudentAndSubjectAndExamType(student, subject, request.getExamType()).isPresent()) {
            throw new RuntimeException("Mark already exists for this exam type. Use update instead.");
        }

        InternalMark mark = new InternalMark();
        mark.setStudent(student);
        mark.setSubject(subject);
        mark.setExamType(request.getExamType());
        mark.setMarksObtained(request.getMarksObtained());
        mark.setTotalMarks(request.getTotalMarks());
        mark.setComments(request.getComments());
        mark.setGradedBy(faculty);

        return toResponse(internalMarkRepository.save(mark));
    }

    public List<MarkDTOs.MarkResponse> getMarksByStudent(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        return internalMarkRepository.findByStudent(student)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<MarkDTOs.MarkResponse> getMarksBySubject(Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        return internalMarkRepository.findBySubject(subject)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<MarkDTOs.MarkSummary> getMarkSummary(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Subject> subjects = subjectRepository.findByDepartmentAndYearAndSemester(
                student.getDepartment(), student.getYear(), student.getSemester());

        List<MarkDTOs.MarkSummary> summaries = new ArrayList<>();

        for (Subject subject : subjects) {
            List<InternalMark> marks = internalMarkRepository.findByStudentAndSubject(student, subject);

            Double internal1   = null;
            Double internal2   = null;
            Double assignment  = null;
            Double quiz        = null;
            Double average     = null;

            for (InternalMark mark : marks) {
                switch (mark.getExamType()) {
                    case INTERNAL1  -> internal1  = mark.getMarksObtained();
                    case INTERNAL2  -> internal2  = mark.getMarksObtained();
                    case ASSIGNMENT -> assignment = mark.getMarksObtained();
                    case QUIZ       -> quiz       = mark.getMarksObtained();
                    default -> { /* PROJECT — handled separately if needed */ }
                }
            }

            // Average of the two internal exams (both out of 50)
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
            summary.setAverage(average != null ? Math.round(average * 10.0) / 10.0 : null);

            if (average != null) {
                // Internal exams are out of 50 — pass if >= 25 (50%)
                summary.setStatus(average >= 25.0 ? "Pass" : "Fail");
            } else {
                summary.setStatus("Pending");
            }

            summaries.add(summary);
        }

        return summaries;
    }

    public MarkDTOs.MarkResponse updateMark(Long id, MarkDTOs.AddMarkRequest request) {
        InternalMark mark = internalMarkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mark not found"));

        mark.setMarksObtained(request.getMarksObtained());
        mark.setTotalMarks(request.getTotalMarks());
        mark.setComments(request.getComments());

        return toResponse(internalMarkRepository.save(mark));
    }

    public void deleteMark(Long id) {
        if (!internalMarkRepository.existsById(id)) {
            throw new RuntimeException("Mark not found");
        }
        internalMarkRepository.deleteById(id);
    }

    // ─── Helper: Convert entity to DTO ────────────────────────────────────────
    public MarkDTOs.MarkResponse toResponse(InternalMark m) {
        MarkDTOs.MarkResponse dto = new MarkDTOs.MarkResponse();
        dto.setId(m.getId());
        dto.setExamType(m.getExamType());
        dto.setMarksObtained(m.getMarksObtained());
        dto.setTotalMarks(m.getTotalMarks());
        dto.setPercentage(m.getTotalMarks() > 0
                ? Math.round((m.getMarksObtained() / m.getTotalMarks()) * 1000.0) / 10.0
                : 0.0);
        dto.setComments(m.getComments());
        dto.setGradedAt(m.getGradedAt());

        if (m.getStudent() != null) {
            dto.setStudentId(m.getStudent().getId());
            dto.setStudentName(m.getStudent().getName());
            dto.setRollNumber(m.getStudent().getRollNumber());
        }
        if (m.getSubject() != null) {
            dto.setSubjectId(m.getSubject().getId());
            dto.setSubjectName(m.getSubject().getName());
            dto.setSubjectCode(m.getSubject().getCode());
        }
        if (m.getGradedBy() != null) {
            dto.setGradedById(m.getGradedBy().getId());
            dto.setGradedByName(m.getGradedBy().getName());
        }
        return dto;
    }

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }
}

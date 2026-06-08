package com.smartattendance.dto;

import com.smartattendance.entity.InternalMark;
import lombok.Data;

import java.time.LocalDateTime;

public class MarkDTOs {

    @Data
    public static class AddMarkRequest {
        private Long studentId;
        private Long subjectId;
        private InternalMark.ExamType examType;
        private Double marksObtained;
        private Double totalMarks;
        private String comments;
    }

    /**
     * Full mark entry response (replaces raw InternalMark entity to avoid serialization issues)
     */
    @Data
    public static class MarkResponse {
        private Long id;
        private Long studentId;
        private String studentName;
        private String rollNumber;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private InternalMark.ExamType examType;
        private Double marksObtained;
        private Double totalMarks;
        private Double percentage;
        private Long gradedById;
        private String gradedByName;
        private LocalDateTime gradedAt;
        private String comments;
    }

    /**
     * Per-subject summary of all internal marks for a student
     */
    @Data
    public static class MarkSummary {
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private Double internal1;
        private Double internal2;
        private Double assignment;
        private Double quiz;
        private Double average;        // average of internal1 and internal2
        private String status;         // "Pass" | "Fail" | "Pending"
    }
}

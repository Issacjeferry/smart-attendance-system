package com.smartattendance.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "internal_marks",
        uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "subject_id", "exam_type"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InternalMark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Enumerated(EnumType.STRING)
    @Column(name = "exam_type", nullable = false)
    private ExamType examType;

    @Column(name = "marks_obtained", nullable = false)
    private Double marksObtained;

    @Column(name = "total_marks", nullable = false)
    private Double totalMarks;

    @ManyToOne
    @JoinColumn(name = "graded_by", nullable = false)
    private User gradedBy;

    @Column(name = "graded_at")
    private LocalDateTime gradedAt;

    private String comments;

    @PrePersist
    protected void onCreate() {
        gradedAt = LocalDateTime.now();
    }

    public Double getPercentage() {
        return (marksObtained / totalMarks) * 100;
    }

    public enum ExamType {
        INTERNAL1, INTERNAL2, ASSIGNMENT, PROJECT, QUIZ
    }
}
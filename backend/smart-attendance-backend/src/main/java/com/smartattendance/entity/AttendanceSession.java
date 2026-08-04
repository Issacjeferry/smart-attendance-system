package com.smartattendance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name = "attendance_sessions") @Data @NoArgsConstructor
public class AttendanceSession {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne @JoinColumn(name = "subject_id", nullable = false) private Subject subject;
    @Column(name = "session_date", nullable = false) private LocalDate sessionDate;
    @Column(name = "period_label") private String periodLabel;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Status status = Status.DRAFT;
    @ManyToOne @JoinColumn(name = "created_by", nullable = false) private User createdBy;
    @Column(name = "created_at", nullable = false) private LocalDateTime createdAt;
    @Column(name = "submitted_at") private LocalDateTime submittedAt;
    @Column(name = "locked_at") private LocalDateTime lockedAt;
    @PrePersist void created() { if (createdAt == null) createdAt = LocalDateTime.now(); }
    public enum Status { DRAFT, OPEN, SUBMITTED, LOCKED }
}

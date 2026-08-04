package com.smartattendance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity @Table(name = "attendance_corrections") @Data @NoArgsConstructor
public class AttendanceCorrection {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne @JoinColumn(name = "attendance_id", nullable = false) private Attendance attendance;
    @ManyToOne @JoinColumn(name = "requested_by", nullable = false) private User requestedBy;
    @Enumerated(EnumType.STRING) @Column(name = "requested_status", nullable = false) private Attendance.Status requestedStatus;
    @Column(nullable = false, columnDefinition = "TEXT") private String reason;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Status status = Status.PENDING;
    @ManyToOne @JoinColumn(name = "reviewed_by") private User reviewedBy;
    @Column(name = "review_note", columnDefinition = "TEXT") private String reviewNote;
    @Column(name = "created_at", nullable = false) private LocalDateTime createdAt;
    @Column(name = "reviewed_at") private LocalDateTime reviewedAt;
    @PrePersist void created() { if (createdAt == null) createdAt = LocalDateTime.now(); }
    public enum Status { PENDING, APPROVED, REJECTED }
}

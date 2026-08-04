package com.smartattendance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity @Table(name = "enrollments", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id","subject_id"}))
@Data @NoArgsConstructor
public class Enrollment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne @JoinColumn(name = "student_id", nullable = false) private User student;
    @ManyToOne @JoinColumn(name = "subject_id", nullable = false) private Subject subject;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Status status = Status.ACTIVE;
    @Column(name = "enrolled_at", nullable = false) private LocalDateTime enrolledAt;
    @PrePersist void created() { if (enrolledAt == null) enrolledAt = LocalDateTime.now(); }
    public enum Status { ACTIVE, DROPPED, COMPLETED }
}

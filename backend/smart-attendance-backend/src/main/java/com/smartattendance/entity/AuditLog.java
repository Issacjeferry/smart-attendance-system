package com.smartattendance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs", indexes = {
        @Index(name = "idx_audit_entity", columnList = "entity_type,entity_id"),
        @Index(name = "idx_audit_created", columnList = "created_at")
})
@Data
@NoArgsConstructor
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String action;
    @Column(name = "entity_type", nullable = false) private String entityType;
    @Column(name = "entity_id") private Long entityId;
    @Column(name = "actor_email", nullable = false) private String actorEmail;
    @Column(columnDefinition = "TEXT") private String details;
    @Column(name = "created_at", nullable = false) private LocalDateTime createdAt;

    @PrePersist void createTimestamp() { createdAt = LocalDateTime.now(); }
}

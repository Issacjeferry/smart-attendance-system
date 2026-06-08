package com.smartattendance.repository;

import com.smartattendance.entity.Notification;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUser(User user);
    List<Notification> findByUserAndIsRead(User user, boolean isRead); // Changed from 'read' to 'isRead'
    List<Notification> findByUserOrderByCreatedAtDesc(User user);
    Long countByUserAndIsRead(User user, boolean isRead); // Changed from 'read' to 'isRead'
}
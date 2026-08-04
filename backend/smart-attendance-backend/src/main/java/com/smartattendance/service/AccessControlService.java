package com.smartattendance.service;

import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AccessControlService {
    private final UserRepository userRepository;

    public User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new AccessDeniedException("Authenticated user not found"));
    }

    public void requireSelfOrStaff(Long userId) {
        User current = currentUser();
        if (current.getRole() == User.Role.STUDENT && !current.getId().equals(userId)) {
            throw new AccessDeniedException("Students may access only their own academic records");
        }
    }

    public void requireSubjectOwnerOrAdmin(Subject subject) {
        User current = currentUser();
        boolean admin = current.getRole() == User.Role.ADMIN || current.getRole() == User.Role.HOD;
        boolean owner = subject.getFaculty() != null && subject.getFaculty().getId().equals(current.getId());
        if (!admin && !owner) throw new AccessDeniedException("This subject is assigned to another faculty member");
    }
}

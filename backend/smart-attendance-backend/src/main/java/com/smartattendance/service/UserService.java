package com.smartattendance.service;

import com.smartattendance.entity.User;
import com.smartattendance.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAllByOrderByNameAsc();
    }

    public List<User> getUsersByRole(User.Role role) {
        return userRepository.findByRole(role);
    }

    public List<User> searchUsers(String query) {
        return userRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(query, query);
    }

    public List<User> searchUsersByRole(User.Role role, String query) {
        return userRepository.findByRoleAndNameContainingIgnoreCase(role, query);
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public User updateUser(Long id, User updatedData) {
        User user = getUserById(id);
        if (updatedData.getName() != null) user.setName(updatedData.getName());
        if (updatedData.getDepartment() != null) user.setDepartment(updatedData.getDepartment());
        if (updatedData.getRollNumber() != null) user.setRollNumber(updatedData.getRollNumber());
        if (updatedData.getYear() != null) user.setYear(updatedData.getYear());
        if (updatedData.getSemester() != null) user.setSemester(updatedData.getSemester());
        if (updatedData.getSection() != null) user.setSection(updatedData.getSection());
        if (updatedData.getEmployeeId() != null) user.setEmployeeId(updatedData.getEmployeeId());
        if (updatedData.getDesignation() != null) user.setDesignation(updatedData.getDesignation());
        return userRepository.save(user);
    }

    public void deleteUser(Long id) {
        User user = getUserById(id);
        userRepository.delete(user);
    }

    public long countByRole(User.Role role) {
        return userRepository.countByRole(role);
    }
}

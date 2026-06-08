package com.smartattendance.repository;

import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole(User.Role role);
    List<User> findByDepartment(String department);
    List<User> findByRoleAndDepartment(User.Role role, String department);
    Optional<User> findByRollNumber(String rollNumber);
    Optional<User> findByEmployeeId(String employeeId);
    long countByRole(User.Role role);
    List<User> findByRoleAndNameContainingIgnoreCase(User.Role role, String name);
    List<User> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email);
    List<User> findAllByOrderByNameAsc();
}
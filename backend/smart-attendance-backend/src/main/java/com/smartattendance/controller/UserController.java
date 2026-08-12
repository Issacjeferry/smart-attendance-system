package com.smartattendance.controller;

import com.smartattendance.entity.User;
import com.smartattendance.dto.BulkUserImportDTOs.ImportResult;
import com.smartattendance.service.BulkUserImportService;
import com.smartattendance.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService userService;
    private final BulkUserImportService bulkUserImportService;

    public UserController(UserService userService, BulkUserImportService bulkUserImportService) {
        this.userService = userService;
        this.bulkUserImportService = bulkUserImportService;
    }

    @PostMapping(value = "/bulk-import", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ImportResult> bulkImport(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(bulkUserImportService.importCsv(file));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HOD') or hasRole('FACULTY')")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String search) {
        
        List<User> users;
        if (role != null && !role.isEmpty() && search != null && !search.isEmpty()) {
            users = userService.searchUsersByRole(User.Role.valueOf(role.toUpperCase()), search);
        } else if (role != null && !role.isEmpty()) {
            users = userService.getUsersByRole(User.Role.valueOf(role.toUpperCase()));
        } else if (search != null && !search.isEmpty()) {
            users = userService.searchUsers(search);
        } else {
            users = userService.getAllUsers();
        }
        
        List<Map<String, Object>> response = users.stream()
                .map(this::toUserMap)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HOD') or hasRole('FACULTY')")
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(toUserMap(user));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getCurrentUser(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(toUserMap(user));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HOD')")
    public ResponseEntity<Map<String, Object>> updateUser(@PathVariable Long id, @RequestBody User updatedData) {
        User updated = userService.updateUser(id, updatedData);
        return ResponseEntity.ok(toUserMap(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HOD')")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "User deleted successfully");
        return ResponseEntity.ok(response);
    }

    private Map<String, Object> toUserMap(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("name", user.getName());
        map.put("email", user.getEmail());
        map.put("role", user.getRole().name());
        map.put("department", user.getDepartment());
        map.put("rollNumber", user.getRollNumber());
        map.put("year", user.getYear());
        map.put("semester", user.getSemester());
        map.put("section", user.getSection());
        map.put("employeeId", user.getEmployeeId());
        map.put("designation", user.getDesignation());
        map.put("enabled", user.isEnabled());
        map.put("profileImage", user.getProfileImage());
        if (user.getCreatedAt() != null) {
            map.put("createdAt", user.getCreatedAt().toString());
        }
        return map;
    }
}

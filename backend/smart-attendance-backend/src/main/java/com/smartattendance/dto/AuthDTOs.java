package com.smartattendance.dto;

import com.smartattendance.entity.User;
import lombok.Data;

public class AuthDTOs {

    @Data
    public static class LoginRequest {
        private String email;
        private String password;
        private String role;
    }

    @Data
    public static class RegisterRequest {
        private String email;
        private String password;
        private String name;
        private User.Role role;
        private String department;

        private String rollNumber;
        private Integer year;
        private Integer semester;
        private String section;

        private String employeeId;
        private String designation;
    }

    @Data
    public static class AuthResponse {
        private Long id;
        private String token;
        private String email;
        private String name;
        private User.Role role;
        private String department;
        private String profileImage;
        private String rollNumber;
        private String employeeId;
    }

    @Data
    public static class UserResponse {
        private Long id;
        private String email;
        private String name;
        private User.Role role;
        private String department;
        private String profileImage;
        private String rollNumber;
        private String employeeId;
        private Integer year;
        private Integer semester;
        private String section;
        private String designation;
        private boolean enabled;
    }
}

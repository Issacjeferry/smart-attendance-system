package com.smartattendance.service;

import com.smartattendance.dto.AuthDTOs;
import com.smartattendance.entity.User;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthDTOs.AuthResponse register(AuthDTOs.RegisterRequest request) {
        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Create new user
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setName(request.getName());
        user.setRole(request.getRole());
        user.setDepartment(request.getDepartment());
        user.setEnabled(true);

        // Set role-specific fields
        if (request.getRole() == User.Role.STUDENT) {
            user.setRollNumber(request.getRollNumber());
            user.setYear(request.getYear());
            user.setSemester(request.getSemester());
            user.setSection(request.getSection());
        } else if (request.getRole() == User.Role.FACULTY) {
            user.setEmployeeId(request.getEmployeeId());
            user.setDesignation(request.getDesignation());
        }

        userRepository.save(user);

        // Generate JWT token
        String jwtToken = jwtService.generateToken(user.getEmail());

        return createAuthResponse(user, jwtToken);
    }

    public AuthDTOs.AuthResponse login(AuthDTOs.LoginRequest request) {
        // Authenticate user
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // Get user from database
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check role if specified
        if (request.getRole() != null && !request.getRole().isEmpty()) {
            User.Role requestedRole = User.Role.valueOf(request.getRole().toUpperCase());
            if (user.getRole() != requestedRole) {
                throw new RuntimeException("Invalid role for this user");
            }
        }

        // Generate JWT token
        String jwtToken = jwtService.generateToken(user.getEmail());

        return createAuthResponse(user, jwtToken);
    }

    private AuthDTOs.AuthResponse createAuthResponse(User user, String jwtToken) {
        AuthDTOs.AuthResponse response = new AuthDTOs.AuthResponse();
        response.setId(user.getId());
        response.setToken(jwtToken);
        response.setEmail(user.getEmail());
        response.setName(user.getName());
        response.setRole(user.getRole());
        response.setDepartment(user.getDepartment());
        response.setProfileImage(user.getProfileImage());

        // Set role-specific info
        if (user.getRole() == User.Role.STUDENT) {
            response.setRollNumber(user.getRollNumber());
        } else if (user.getRole() == User.Role.FACULTY) {
            response.setEmployeeId(user.getEmployeeId());
        }

        return response;
    }
}
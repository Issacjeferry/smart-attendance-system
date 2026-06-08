package com.smartattendance.controller;

import com.smartattendance.dto.DashboardDTOs;
import com.smartattendance.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin/overview")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD')")
    public ResponseEntity<DashboardDTOs.AdminOverview> getAdminOverview() {
        return ResponseEntity.ok(dashboardService.getAdminOverview());
    }

    @GetMapping("/faculty/overview")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<DashboardDTOs.FacultyOverview> getFacultyOverview() {
        return ResponseEntity.ok(dashboardService.getFacultyOverview());
    }

    @GetMapping("/student/overview")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<DashboardDTOs.StudentOverview> getStudentOverview() {
        return ResponseEntity.ok(dashboardService.getStudentOverview());
    }
}

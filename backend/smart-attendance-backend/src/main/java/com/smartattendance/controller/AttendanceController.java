package com.smartattendance.controller;

import com.smartattendance.dto.AttendanceDTOs;
import com.smartattendance.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<AttendanceDTOs.AttendanceResponse> markAttendance(
            @Valid @RequestBody AttendanceDTOs.MarkAttendanceRequest request) {
        return ResponseEntity.ok(attendanceService.markAttendance(request));
    }

    @GetMapping("/subject/{subjectId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'STUDENT', 'ADMIN')")
    public ResponseEntity<List<AttendanceDTOs.AttendanceResponse>> getAttendanceBySubject(
            @PathVariable Long subjectId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        return ResponseEntity.ok(attendanceService.getAttendanceBySubject(subjectId, startDate, endDate));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN', 'STUDENT')")
    public ResponseEntity<List<AttendanceDTOs.AttendanceResponse>> getAttendanceByStudent(
            @PathVariable Long studentId,
            @RequestParam(required = false) Long subjectId) {
        return ResponseEntity.ok(attendanceService.getAttendanceByStudent(studentId, subjectId));
    }

    @GetMapping("/student/{studentId}/summary")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<List<AttendanceDTOs.AttendanceSummary>> getAttendanceSummary(
            @PathVariable Long studentId) {
        return ResponseEntity.ok(attendanceService.getAttendanceSummary(studentId));
    }

    @GetMapping("/predictive/{studentId}/{subjectId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY')")
    public ResponseEntity<AttendanceDTOs.PredictiveAttendance> getPredictiveAttendance(
            @PathVariable Long studentId,
            @PathVariable Long subjectId) {
        return ResponseEntity.ok(attendanceService.getPredictiveAttendance(studentId, subjectId));
    }

    @PostMapping("/bulk")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<List<AttendanceDTOs.AttendanceResponse>> markBulkAttendance(
            @Valid @RequestBody AttendanceDTOs.BulkAttendanceRequest request) {
        return ResponseEntity.ok(attendanceService.markBulkAttendance(request));
    }
}

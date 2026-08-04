package com.smartattendance.controller;

import com.smartattendance.dto.InterventionDTOs;
import com.smartattendance.service.InterventionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/interventions")
@RequiredArgsConstructor
public class InterventionController {
    private final InterventionService interventionService;

    @GetMapping("/command-center")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD')")
    public ResponseEntity<InterventionDTOs.CommandCenter> getCommandCenter() {
        return ResponseEntity.ok(interventionService.getCommandCenter());
    }

    @PostMapping("/students/{studentId}/notify")
    @PreAuthorize("hasAnyRole('ADMIN', 'HOD')")
    public ResponseEntity<InterventionDTOs.NotifyResponse> notifyStudent(
            @PathVariable Long studentId,
            @RequestBody(required = false) InterventionDTOs.NotifyRequest request) {
        return ResponseEntity.ok(interventionService.notifyStudent(studentId, request == null ? null : request.getMessage()));
    }
}

package com.smartattendance.controller;

import com.smartattendance.dto.MarkDTOs;
import com.smartattendance.service.MarkService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class MarkController {

    private final MarkService markService;

    @PostMapping
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<MarkDTOs.MarkResponse> addMark(@Valid @RequestBody MarkDTOs.AddMarkRequest request) {
        return ResponseEntity.ok(markService.addMark(request));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<List<MarkDTOs.MarkResponse>> getMarksByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(markService.getMarksByStudent(studentId));
    }

    @GetMapping("/subject/{subjectId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<List<MarkDTOs.MarkResponse>> getMarksBySubject(@PathVariable Long subjectId) {
        return ResponseEntity.ok(markService.getMarksBySubject(subjectId));
    }

    @GetMapping("/summary/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<List<MarkDTOs.MarkSummary>> getMarkSummary(@PathVariable Long studentId) {
        return ResponseEntity.ok(markService.getMarkSummary(studentId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<MarkDTOs.MarkResponse> updateMark(
            @PathVariable Long id,
            @Valid @RequestBody MarkDTOs.AddMarkRequest request) {
        return ResponseEntity.ok(markService.updateMark(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<Void> deleteMark(@PathVariable Long id) {
        markService.deleteMark(id);
        return ResponseEntity.ok().build();
    }
}

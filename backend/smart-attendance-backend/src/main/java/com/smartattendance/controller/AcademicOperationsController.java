package com.smartattendance.controller;

import com.smartattendance.dto.AcademicOperationsDTOs;
import com.smartattendance.entity.*;
import com.smartattendance.service.AcademicOperationsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/academic-operations") @RequiredArgsConstructor
public class AcademicOperationsController {
    private final AcademicOperationsService service;
    @GetMapping("/terms") @PreAuthorize("isAuthenticated()") public List<AcademicTerm> terms() { return service.terms(); }
    @PostMapping("/terms") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public AcademicTerm createTerm(@Valid @RequestBody AcademicOperationsDTOs.TermRequest request) { return service.saveTerm(null, request); }
    @PutMapping("/terms/{id}") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public AcademicTerm updateTerm(@PathVariable Long id, @Valid @RequestBody AcademicOperationsDTOs.TermRequest request) { return service.saveTerm(id, request); }
    @PostMapping("/enrollments") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public Enrollment enroll(@Valid @RequestBody AcademicOperationsDTOs.EnrollmentRequest request) { return service.saveEnrollment(request); }
    @GetMapping("/enrollments/me") @PreAuthorize("hasRole('STUDENT')") public List<Enrollment> myEnrollments() { return service.myEnrollments(); }
    @GetMapping("/timetable") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public List<TimetableEntry> timetable() { return service.allTimetable(); }
    @GetMapping("/timetable/me") @PreAuthorize("hasRole('FACULTY')") public List<TimetableEntry> myTimetable() { return service.myTimetable(); }
    @PostMapping("/timetable") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public TimetableEntry createTimetable(@Valid @RequestBody AcademicOperationsDTOs.TimetableRequest request) { return service.saveTimetable(null, request); }
    @PutMapping("/timetable/{id}") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public TimetableEntry updateTimetable(@PathVariable Long id, @Valid @RequestBody AcademicOperationsDTOs.TimetableRequest request) { return service.saveTimetable(id, request); }
    @PostMapping("/sessions") @PreAuthorize("hasAnyRole('FACULTY','ADMIN','HOD')") public AcademicOperationsDTOs.SessionResponse session(@Valid @RequestBody AcademicOperationsDTOs.SessionRequest request) { return service.createSession(request); }
    @PutMapping("/sessions/{id}/{status}") @PreAuthorize("hasAnyRole('FACULTY','ADMIN','HOD')") public AcademicOperationsDTOs.SessionResponse transition(@PathVariable Long id, @PathVariable AttendanceSession.Status status) { return service.transitionSession(id, status); }
    @GetMapping("/sessions/subject/{subjectId}") @PreAuthorize("hasAnyRole('FACULTY','ADMIN','HOD')") public List<AttendanceSession> sessions(@PathVariable Long subjectId) { return service.sessions(subjectId); }
    @PostMapping("/corrections") @PreAuthorize("hasAnyRole('STUDENT','FACULTY')") public AttendanceCorrection correction(@Valid @RequestBody AcademicOperationsDTOs.CorrectionRequest request) { return service.requestCorrection(request); }
    @GetMapping("/corrections/me") @PreAuthorize("hasAnyRole('STUDENT','FACULTY')") public List<AttendanceCorrection> myCorrections() { return service.myCorrections(); }
    @GetMapping("/corrections") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public List<AttendanceCorrection> corrections(@RequestParam(defaultValue="PENDING") AttendanceCorrection.Status status) { return service.corrections(status); }
    @PutMapping("/corrections/{id}/review") @PreAuthorize("hasAnyRole('ADMIN','HOD')") public AttendanceCorrection review(@PathVariable Long id, @Valid @RequestBody AcademicOperationsDTOs.CorrectionReview review) { return service.reviewCorrection(id, review); }
}

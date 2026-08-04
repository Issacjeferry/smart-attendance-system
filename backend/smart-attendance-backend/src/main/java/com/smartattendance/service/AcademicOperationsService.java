package com.smartattendance.service;

import com.smartattendance.dto.AcademicOperationsDTOs;
import com.smartattendance.entity.*;
import com.smartattendance.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor @Transactional
public class AcademicOperationsService {
    private final AcademicTermRepository termRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final TimetableEntryRepository timetableRepository;
    private final AttendanceSessionRepository sessionRepository;
    private final AttendanceCorrectionRepository correctionRepository;
    private final AttendanceRepository attendanceRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final AccessControlService access;
    private final AuditService audit;

    @Transactional(readOnly = true) public List<AcademicTerm> terms() { return termRepository.findAll(); }
    public AcademicTerm saveTerm(Long id, AcademicOperationsDTOs.TermRequest request) {
        if (request.getEndDate().isBefore(request.getStartDate())) throw new IllegalArgumentException("Term end date must follow start date");
        AcademicTerm term = id == null ? new AcademicTerm() : termRepository.findById(id).orElseThrow(() -> new RuntimeException("Academic term not found"));
        if (request.isActive()) termRepository.findByActiveTrue().filter(active -> !active.getId().equals(term.getId())).ifPresent(active -> { active.setActive(false); termRepository.save(active); });
        term.setName(request.getName().trim()); term.setStartDate(request.getStartDate()); term.setEndDate(request.getEndDate()); term.setActive(request.isActive());
        AcademicTerm saved = termRepository.save(term); audit.record("UPSERT", "ACADEMIC_TERM", saved.getId(), saved.getName()); return saved;
    }

    public Enrollment saveEnrollment(AcademicOperationsDTOs.EnrollmentRequest request) {
        User student = userRepository.findById(request.getStudentId()).filter(u -> u.getRole() == User.Role.STUDENT).orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepository.findById(request.getSubjectId()).orElseThrow(() -> new RuntimeException("Subject not found"));
        Enrollment enrollment = enrollmentRepository.findByStudentAndSubject(student, subject).orElseGet(Enrollment::new);
        enrollment.setStudent(student); enrollment.setSubject(subject); enrollment.setStatus(request.getStatus() == null ? Enrollment.Status.ACTIVE : request.getStatus());
        Enrollment saved = enrollmentRepository.save(enrollment); audit.record("UPSERT", "ENROLLMENT", saved.getId(), "student=" + student.getId() + ", subject=" + subject.getId()); return saved;
    }
    @Transactional(readOnly = true) public List<Enrollment> myEnrollments() { return enrollmentRepository.findByStudentAndStatus(access.currentUser(), Enrollment.Status.ACTIVE); }

    public TimetableEntry saveTimetable(Long id, AcademicOperationsDTOs.TimetableRequest request) {
        if (!request.getEndTime().isAfter(request.getStartTime())) throw new IllegalArgumentException("Class end time must be after start time");
        Subject subject = subjectRepository.findById(request.getSubjectId()).orElseThrow(() -> new RuntimeException("Subject not found"));
        TimetableEntry entry = id == null ? new TimetableEntry() : timetableRepository.findById(id).orElseThrow(() -> new RuntimeException("Timetable entry not found"));
        entry.setSubject(subject); entry.setFaculty(subject.getFaculty()); entry.setDayOfWeek(request.getDayOfWeek()); entry.setStartTime(request.getStartTime()); entry.setEndTime(request.getEndTime()); entry.setRoom(request.getRoom()); entry.setSection(request.getSection());
        TimetableEntry saved = timetableRepository.save(entry); audit.record("UPSERT", "TIMETABLE", saved.getId(), subject.getCode()); return saved;
    }
    @Transactional(readOnly = true) public List<TimetableEntry> myTimetable() { return timetableRepository.findByFacultyOrderByDayOfWeekAscStartTimeAsc(access.currentUser()); }
    @Transactional(readOnly = true) public List<TimetableEntry> allTimetable() { return timetableRepository.findAll(); }

    public AcademicOperationsDTOs.SessionResponse createSession(AcademicOperationsDTOs.SessionRequest request) {
        Subject subject = subjectRepository.findById(request.getSubjectId()).orElseThrow(() -> new RuntimeException("Subject not found")); access.requireSubjectOwnerOrAdmin(subject);
        AttendanceSession session = sessionRepository.findBySubjectAndSessionDateAndPeriodLabel(subject, request.getSessionDate(), request.getPeriodLabel()).orElseGet(AttendanceSession::new);
        if (session.getId() == null) { session.setSubject(subject); session.setSessionDate(request.getSessionDate()); session.setPeriodLabel(request.getPeriodLabel()); session.setCreatedBy(access.currentUser()); session.setStatus(AttendanceSession.Status.OPEN); }
        AttendanceSession saved = sessionRepository.save(session); audit.record("OPEN", "ATTENDANCE_SESSION", saved.getId(), subject.getCode()); return sessionResponse(saved);
    }
    public AcademicOperationsDTOs.SessionResponse transitionSession(Long id, AttendanceSession.Status status) {
        AttendanceSession session = sessionRepository.findById(id).orElseThrow(() -> new RuntimeException("Attendance session not found")); access.requireSubjectOwnerOrAdmin(session.getSubject());
        if (session.getStatus() == AttendanceSession.Status.LOCKED) throw new IllegalStateException("Locked attendance sessions cannot be changed");
        if (status == AttendanceSession.Status.SUBMITTED) session.setSubmittedAt(LocalDateTime.now());
        if (status == AttendanceSession.Status.LOCKED) { session.setLockedAt(LocalDateTime.now()); if (session.getSubmittedAt() == null) session.setSubmittedAt(LocalDateTime.now()); }
        session.setStatus(status); AttendanceSession saved = sessionRepository.save(session); audit.record(status.name(), "ATTENDANCE_SESSION", id, session.getSubject().getCode()); return sessionResponse(saved);
    }
    @Transactional(readOnly = true) public List<AttendanceSession> sessions(Long subjectId) { Subject subject = subjectRepository.findById(subjectId).orElseThrow(() -> new RuntimeException("Subject not found")); return sessionRepository.findBySubjectOrderBySessionDateDesc(subject); }

    public AttendanceCorrection requestCorrection(AcademicOperationsDTOs.CorrectionRequest request) {
        Attendance attendance = attendanceRepository.findById(request.getAttendanceId()).orElseThrow(() -> new RuntimeException("Attendance record not found"));
        User current = access.currentUser();
        if (current.getRole() == User.Role.STUDENT && !attendance.getStudent().getId().equals(current.getId())) throw new org.springframework.security.access.AccessDeniedException("This attendance record belongs to another student");
        AttendanceCorrection correction = new AttendanceCorrection(); correction.setAttendance(attendance); correction.setRequestedBy(current); correction.setRequestedStatus(request.getRequestedStatus()); correction.setReason(request.getReason());
        AttendanceCorrection saved = correctionRepository.save(correction); audit.record("REQUEST", "ATTENDANCE_CORRECTION", saved.getId(), request.getReason()); return saved;
    }
    @Transactional(readOnly = true) public List<AttendanceCorrection> corrections(AttendanceCorrection.Status status) { return correctionRepository.findByStatusOrderByCreatedAtAsc(status); }
    @Transactional(readOnly = true) public List<AttendanceCorrection> myCorrections() { return correctionRepository.findByRequestedByOrderByCreatedAtDesc(access.currentUser()); }
    public AttendanceCorrection reviewCorrection(Long id, AcademicOperationsDTOs.CorrectionReview review) {
        if (review.getStatus() == AttendanceCorrection.Status.PENDING) throw new IllegalArgumentException("Review must approve or reject the request");
        AttendanceCorrection correction = correctionRepository.findById(id).orElseThrow(() -> new RuntimeException("Correction request not found"));
        if (correction.getStatus() != AttendanceCorrection.Status.PENDING) throw new IllegalStateException("Correction request has already been reviewed");
        correction.setStatus(review.getStatus()); correction.setReviewedBy(access.currentUser()); correction.setReviewNote(review.getReviewNote()); correction.setReviewedAt(LocalDateTime.now());
        if (review.getStatus() == AttendanceCorrection.Status.APPROVED) { Attendance attendance = correction.getAttendance(); attendance.setStatus(correction.getRequestedStatus()); attendanceRepository.save(attendance); }
        AttendanceCorrection saved = correctionRepository.save(correction); audit.record(review.getStatus().name(), "ATTENDANCE_CORRECTION", id, review.getReviewNote()); return saved;
    }

    private AcademicOperationsDTOs.SessionResponse sessionResponse(AttendanceSession session) { AcademicOperationsDTOs.SessionResponse response = new AcademicOperationsDTOs.SessionResponse(); response.setId(session.getId()); response.setSubjectId(session.getSubject().getId()); response.setSubjectCode(session.getSubject().getCode()); response.setSessionDate(session.getSessionDate()); response.setPeriodLabel(session.getPeriodLabel()); response.setStatus(session.getStatus()); response.setCreatedBy(session.getCreatedBy().getName()); response.setSubmittedAt(session.getSubmittedAt()); response.setLockedAt(session.getLockedAt()); return response; }
}

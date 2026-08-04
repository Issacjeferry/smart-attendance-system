package com.smartattendance.repository;
import com.smartattendance.entity.AttendanceSession;
import com.smartattendance.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, Long> {
    List<AttendanceSession> findBySubjectOrderBySessionDateDesc(Subject subject);
    Optional<AttendanceSession> findBySubjectAndSessionDateAndPeriodLabel(Subject subject, LocalDate date, String periodLabel);
    List<AttendanceSession> findBySessionDateAndStatus(LocalDate date, AttendanceSession.Status status);
}

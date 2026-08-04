package com.smartattendance.repository;
import com.smartattendance.entity.AttendanceCorrection;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface AttendanceCorrectionRepository extends JpaRepository<AttendanceCorrection, Long> {
    List<AttendanceCorrection> findByStatusOrderByCreatedAtAsc(AttendanceCorrection.Status status);
    List<AttendanceCorrection> findByRequestedByOrderByCreatedAtDesc(User user);
}

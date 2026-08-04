package com.smartattendance.repository;
import com.smartattendance.entity.Enrollment;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudentAndStatus(User student, Enrollment.Status status);
    List<Enrollment> findBySubjectAndStatus(Subject subject, Enrollment.Status status);
    Optional<Enrollment> findByStudentAndSubject(User student, Subject subject);
}

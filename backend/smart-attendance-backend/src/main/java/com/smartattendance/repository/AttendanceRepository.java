package com.smartattendance.repository;

import com.smartattendance.entity.Attendance;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByStudentAndSubject(User student, Subject subject);
    List<Attendance> findByStudent(User student);
    List<Attendance> findBySubject(Subject subject);
    List<Attendance> findBySubjectAndDate(Subject subject, LocalDate date);
    Optional<Attendance> findByStudentAndSubjectAndDate(User student, Subject subject, LocalDate date);

    @Query("SELECT a FROM Attendance a WHERE a.subject.faculty = :faculty AND a.date = :date")
    List<Attendance> findByFacultyAndDate(@Param("faculty") User faculty, @Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.subject = :subject AND a.status = 'PRESENT'")
    Integer countPresentByStudentAndSubject(@Param("student") User student, @Param("subject") Subject subject);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.subject = :subject")
    Integer countTotalByStudentAndSubject(@Param("student") User student, @Param("subject") Subject subject);

    List<Attendance> findBySubjectAndDateBetween(Subject subject, LocalDate startDate, LocalDate endDate);

    @Query("SELECT a FROM Attendance a WHERE a.subject = :subject AND a.date BETWEEN :start AND :end")
    List<Attendance> findBySubjectAndDateRange(@Param("subject") Subject subject, @Param("start") LocalDate startDate, @Param("end") LocalDate endDate);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.subject = :subject AND a.status = 'ABSENT'")
    Integer countAbsentByStudentAndSubject(@Param("student") User student, @Param("subject") Subject subject);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.subject = :subject AND a.status = 'LATE'")
    Integer countLateByStudentAndSubject(@Param("student") User student, @Param("subject") Subject subject);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.subject = :subject AND a.status = 'EXCUSED'")
    Integer countExcusedByStudentAndSubject(@Param("student") User student, @Param("subject") Subject subject);
}
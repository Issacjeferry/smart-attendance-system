package com.smartattendance.repository;

import com.smartattendance.entity.InternalMark;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InternalMarkRepository extends JpaRepository<InternalMark, Long> {
    List<InternalMark> findByStudent(User student);
    List<InternalMark> findByStudentAndSubject(User student, Subject subject);
    List<InternalMark> findBySubject(Subject subject);
    Optional<InternalMark> findByStudentAndSubjectAndExamType(User student, Subject subject, InternalMark.ExamType examType);
    List<InternalMark> findBySubjectAndExamType(Subject subject, InternalMark.ExamType examType);
}
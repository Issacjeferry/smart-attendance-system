package com.smartattendance.repository;

import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findByFaculty(User faculty);
    List<Subject> findByDepartment(String department);
    List<Subject> findByDepartmentAndYearAndSemester(String department, Integer year, Integer semester);
    Optional<Subject> findByCode(String code);
    List<Subject> findByYearAndSemester(Integer year, Integer semester);
}
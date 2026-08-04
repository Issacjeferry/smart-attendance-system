package com.smartattendance.repository;
import com.smartattendance.entity.AcademicTerm;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface AcademicTermRepository extends JpaRepository<AcademicTerm, Long> { Optional<AcademicTerm> findByActiveTrue(); }

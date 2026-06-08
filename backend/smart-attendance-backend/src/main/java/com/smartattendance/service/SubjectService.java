package com.smartattendance.service;

import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.SubjectRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;

    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }

    public Subject getSubjectById(Long id) {
        return subjectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
    }

    public List<Subject> getSubjectsByFaculty(Long facultyId) {
        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        return subjectRepository.findByFaculty(faculty);
    }

    public Subject createSubject(Subject subject) {
        // Ensure faculty exists
        if (subject.getFaculty() != null && subject.getFaculty().getId() != null) {
            User faculty = userRepository.findById(subject.getFaculty().getId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            subject.setFaculty(faculty);
        }
        return subjectRepository.save(subject);
    }

    public Subject updateSubject(Long id, Subject subjectDetails) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        subject.setCode(subjectDetails.getCode());
        subject.setName(subjectDetails.getName());
        subject.setDescription(subjectDetails.getDescription());
        subject.setDepartment(subjectDetails.getDepartment());
        subject.setYear(subjectDetails.getYear());
        subject.setSemester(subjectDetails.getSemester());
        subject.setCredits(subjectDetails.getCredits());
        subject.setTotalClasses(subjectDetails.getTotalClasses());

        if (subjectDetails.getFaculty() != null && subjectDetails.getFaculty().getId() != null) {
            User faculty = userRepository.findById(subjectDetails.getFaculty().getId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            subject.setFaculty(faculty);
        }

        return subjectRepository.save(subject);
    }

    public void deleteSubject(Long id) {
        if (!subjectRepository.existsById(id)) {
            throw new RuntimeException("Subject not found");
        }
        subjectRepository.deleteById(id);
    }

    public List<Subject> getSubjectsByDepartmentAndYearAndSemester(String department, Integer year, Integer semester) {
        return subjectRepository.findByDepartmentAndYearAndSemester(department, year, semester);
    }
}

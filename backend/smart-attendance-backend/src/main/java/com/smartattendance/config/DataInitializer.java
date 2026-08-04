package com.smartattendance.config;

import com.smartattendance.entity.Attendance;
import com.smartattendance.entity.InternalMark;
import com.smartattendance.entity.Notification;
import com.smartattendance.entity.Subject;
import com.smartattendance.entity.User;
import com.smartattendance.repository.AttendanceRepository;
import com.smartattendance.repository.InternalMarkRepository;
import com.smartattendance.repository.NotificationRepository;
import com.smartattendance.repository.SubjectRepository;
import com.smartattendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true", matchIfMissing = true)
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final AttendanceRepository attendanceRepository;
    private final InternalMarkRepository internalMarkRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.demo-password:}")
    private String demoPassword;

    @Override
    public void run(String... args) {
        if (demoPassword == null || demoPassword.isBlank()) {
            throw new IllegalStateException("DEMO_PASSWORD must be set when SEED_DEMO_DATA=true");
        }
        if (userRepository.count() > 0) {
            return;
        }

        Random random = new Random(42);

        User admin = saveAdmin("admin@college.edu", "System Administrator", User.Role.ADMIN, "CSE", "ADM001", "Administrator");
        User hod = saveAdmin("hod@college.edu", "Dr. Kavita Raman", User.Role.HOD, "CSE", "HOD001", "Head of Department");

        User[] faculty = new User[]{
                saveFaculty("faculty1@college.edu", "Dr. Anil Mehta", "CSE", "FAC001", "Professor"),
                saveFaculty("faculty2@college.edu", "Prof. Nisha Kapoor", "CSE", "FAC002", "Associate Professor"),
                saveFaculty("faculty3@college.edu", "Dr. Rahul Menon", "CSE", "FAC003", "Assistant Professor"),
                saveFaculty("faculty4@college.edu", "Prof. Suman Iqbal", "CSE", "FAC004", "Assistant Professor"),
                saveFaculty("faculty5@college.edu", "Dr. Mehul Jain", "CSE", "FAC005", "Professor")
        };

        String[] studentNames = {
                "Aarav Sharma", "Priya Patel", "Rohan Gupta", "Sneha Reddy", "Vikram Singh",
                "Anjali Nair", "Karthik Menon", "Divya Joshi", "Arjun Kumar", "Meera Iyer",
                "Rahul Verma", "Pooja Desai", "Aditya Rao", "Kavya Pillai", "Siddharth Das",
                "Neha Kulkarni", "Varun Mishra", "Ananya Bhat", "Harsh Agarwal", "Ritika Saxena"
        };
        String[] sections = {"A", "A", "A", "A", "A", "B", "B", "B", "B", "B", "C", "C", "C", "C", "C", "A", "B", "C", "A", "B"};

        List<User> students = new ArrayList<>();
        for (int i = 0; i < studentNames.length; i++) {
            User student = new User();
            student.setEmail("student" + (i + 1) + "@college.edu");
            student.setPassword(passwordEncoder.encode(demoPassword));
            student.setName(studentNames[i]);
            student.setRole(User.Role.STUDENT);
            student.setDepartment("CSE");
            student.setRollNumber("23CSE" + String.format("%03d", i + 1));
            student.setYear(2);
            student.setSemester(3);
            student.setSection(sections[i]);
            student.setEnabled(true);
            students.add(userRepository.save(student));
        }

        Subject[] subjects = new Subject[]{
                saveSubject("CS201", "Data Structures", faculty[0], "CSE", 2, 3, 4, 25),
                saveSubject("CS202", "Database Management Systems", faculty[1], "CSE", 2, 3, 4, 22),
                saveSubject("CS203", "Operating Systems", faculty[2], "CSE", 2, 3, 4, 22),
                saveSubject("CS204", "Computer Networks", faculty[3], "CSE", 2, 3, 3, 21),
                saveSubject("CS205", "Object Oriented Programming", faculty[4], "CSE", 2, 3, 4, 24)
        };

        seedAttendance(random, students, subjects);
        seedMarks(random, students, subjects);
        seedNotifications(students, faculty, subjects, admin, hod);
    }

    private void seedAttendance(Random random, List<User> students, Subject[] subjects) {
        LocalDate currentDate = LocalDate.now().minusDays(55);

        for (int subjectIndex = 0; subjectIndex < subjects.length; subjectIndex++) {
            Subject subject = subjects[subjectIndex];
            int classesHeld = 0;

            while (classesHeld < subject.getTotalClasses()) {
                if (currentDate.getDayOfWeek() == DayOfWeek.SATURDAY || currentDate.getDayOfWeek() == DayOfWeek.SUNDAY) {
                    currentDate = currentDate.plusDays(1);
                    continue;
                }

                if (!hasClassToday(subjectIndex, currentDate.getDayOfWeek())) {
                    currentDate = currentDate.plusDays(1);
                    continue;
                }

                for (User student : students) {
                    int roll = random.nextInt(100);
                    Attendance.Status status = roll < 78 ? Attendance.Status.PRESENT
                            : roll < 88 ? Attendance.Status.ABSENT
                            : roll < 96 ? Attendance.Status.LATE
                            : Attendance.Status.EXCUSED;

                    Attendance attendance = new Attendance();
                    attendance.setStudent(student);
                    attendance.setSubject(subject);
                    attendance.setDate(currentDate);
                    attendance.setStatus(status);
                    attendance.setMarkedBy(subject.getFaculty());
                    attendance.setRemarks(switch (status) {
                        case ABSENT -> "Absent";
                        case LATE -> "Late by 5 minutes";
                        case EXCUSED -> "Approved leave";
                        default -> null;
                    });
                    attendanceRepository.save(attendance);
                }

                classesHeld++;
                currentDate = currentDate.plusDays(1);
            }

            currentDate = LocalDate.now().minusDays(55);
        }
    }

    private void seedMarks(Random random, List<User> students, Subject[] subjects) {
        for (Subject subject : subjects) {
            for (User student : students) {
                saveMark(student, subject, InternalMark.ExamType.INTERNAL1, 24 + random.nextInt(24), 50.0, "Internal 1 evaluated");
                saveMark(student, subject, InternalMark.ExamType.INTERNAL2, 22 + random.nextInt(26), 50.0, "Internal 2 evaluated");
                saveMark(student, subject, InternalMark.ExamType.ASSIGNMENT, 12 + random.nextInt(9), 20.0, "Assignment submitted");
                saveMark(student, subject, InternalMark.ExamType.QUIZ, 5 + random.nextInt(6), 10.0, "Quiz completed");
            }
        }
    }

    private void seedNotifications(List<User> students, User[] faculty, Subject[] subjects, User admin, User hod) {
        for (int i = 0; i < Math.min(6, students.size()); i++) {
            createNotification(
                    students.get(i),
                    "Welcome to Smart Attendance",
                    "Your account is ready. Check attendance, marks, and alerts from your dashboard.",
                    Notification.Type.INFO,
                    "/student/dashboard"
            );
        }

        createNotification(
                students.get(0),
                "Low Attendance Warning",
                "Your attendance in " + subjects[0].getName() + " has dropped below 75%. Please improve consistency.",
                Notification.Type.WARNING,
                "/student/attendance"
        );
        createNotification(
                students.get(4),
                "Marks Published",
                "Internal 2 marks for " + subjects[1].getCode() + " are now available for review.",
                Notification.Type.SUCCESS,
                "/student/marks"
        );

        for (int i = 0; i < faculty.length; i++) {
            createNotification(
                    faculty[i],
                    "Class Data Ready",
                    "Seed attendance and marks for " + subjects[i].getCode() + " are available for demo use.",
                    Notification.Type.INFO,
                    "/dashboard"
            );
        }

        createNotification(
                admin,
                "System Initialized",
                "The system is ready with 20 students, 5 faculty members, 5 subjects, attendance history, marks, and alerts.",
                Notification.Type.SUCCESS,
                "/admin/dashboard"
        );
        createNotification(
                hod,
                "Department Overview Ready",
                "Academic and attendance analytics have been prepared for the CSE department.",
                Notification.Type.INFO,
                "/admin/dashboard"
        );
    }

    private User saveAdmin(String email, String name, User.Role role, String department, String employeeId, String designation) {
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(demoPassword));
        user.setName(name);
        user.setRole(role);
        user.setDepartment(department);
        user.setEmployeeId(employeeId);
        user.setDesignation(designation);
        user.setEnabled(true);
        return userRepository.save(user);
    }

    private User saveFaculty(String email, String name, String department, String employeeId, String designation) {
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(demoPassword));
        user.setName(name);
        user.setRole(User.Role.FACULTY);
        user.setDepartment(department);
        user.setEmployeeId(employeeId);
        user.setDesignation(designation);
        user.setEnabled(true);
        return userRepository.save(user);
    }

    private Subject saveSubject(String code, String name, User faculty, String department, int year, int semester, int credits, int totalClasses) {
        Subject subject = new Subject();
        subject.setCode(code);
        subject.setName(name);
        subject.setDescription(name + " core course");
        subject.setFaculty(faculty);
        subject.setDepartment(department);
        subject.setYear(year);
        subject.setSemester(semester);
        subject.setCredits(credits);
        subject.setTotalClasses(totalClasses);
        return subjectRepository.save(subject);
    }

    private void saveMark(User student, Subject subject, InternalMark.ExamType examType, double marksObtained, double totalMarks, String comments) {
        InternalMark mark = new InternalMark();
        mark.setStudent(student);
        mark.setSubject(subject);
        mark.setExamType(examType);
        mark.setMarksObtained(marksObtained);
        mark.setTotalMarks(totalMarks);
        mark.setGradedBy(subject.getFaculty());
        mark.setComments(comments);
        internalMarkRepository.save(mark);
    }

    private void createNotification(User user, String title, String message, Notification.Type type, String link) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setLink(link);
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }

    private boolean hasClassToday(int subjectIndex, DayOfWeek dayOfWeek) {
        return switch (subjectIndex) {
            case 0 -> dayOfWeek == DayOfWeek.MONDAY || dayOfWeek == DayOfWeek.WEDNESDAY || dayOfWeek == DayOfWeek.FRIDAY;
            case 1 -> dayOfWeek == DayOfWeek.MONDAY || dayOfWeek == DayOfWeek.THURSDAY;
            case 2 -> dayOfWeek == DayOfWeek.TUESDAY || dayOfWeek == DayOfWeek.FRIDAY;
            case 3 -> dayOfWeek == DayOfWeek.TUESDAY || dayOfWeek == DayOfWeek.THURSDAY;
            default -> dayOfWeek == DayOfWeek.WEDNESDAY || dayOfWeek == DayOfWeek.FRIDAY;
        };
    }
}

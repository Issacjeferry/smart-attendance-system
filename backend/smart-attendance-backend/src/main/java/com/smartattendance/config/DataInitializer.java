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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final AttendanceRepository attendanceRepository;
    private final InternalMarkRepository internalMarkRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Check if data already exists
        if (userRepository.count() > 0) {
            System.out.println("Data already exists. Skipping initialization.");
            return;
        }

        Random random = new Random(42); // Fixed seed for reproducible data

        // ===================== STUDENTS =====================
        String[] studentNames = {
            "Aarav Sharma", "Priya Patel", "Rohan Gupta", "Sneha Reddy", "Vikram Singh",
            "Anjali Nair", "Karthik Menon", "Divya Joshi", "Arjun Kumar", "Meera Iyer",
            "Rahul Verma", "Pooja Desai", "Aditya Rao", "Kavya Pillai", "Siddharth Das",
            "Neha Kulkarni", "Varun Mishra", "Ananya Bhat", "Harsh Agarwal", "Ritika Saxena"
        };

        User[] students = new User[20];
        for (int i = 0; i < 20; i++) {
            User student = new User();
            student.setEmail("student" + (i + 1) + "@college.edu");
            student.setPassword(passwordEncoder.encode("password123"));
            student.setName(studentNames[i]);
            student.setRole(User.Role.STUDENT);
            student.setDepartment("Computer Science");
            student.setRollNumber("CS200" + String.format("%02d", i + 1));
            student.setYear(2);
            student.setSemester(3);
            student.setSection(i < 10 ? "A" : "B");
            student.setEnabled(true);
            student.setCreatedAt(LocalDateTime.now());
            student.setUpdatedAt(LocalDateTime.now());
            students[i] = userRepository.save(student);
        }
        System.out.println("Created 20 students.");

        // ===================== FACULTY =====================
        String[] facultyNames = {"Dr. Suresh Menon", "Prof. Lakshmi Iyer", "Mr. Karan Malhotra", "Ms. Pooja Sharma", "Dr. Rajesh Kumar"};
        String[] designations = {"Professor", "Associate Professor", "Assistant Professor", "Assistant Professor", "Professor"};

        User[] faculty = new User[5];
        for (int i = 0; i < 5; i++) {
            User fac = new User();
            fac.setEmail("faculty" + (i + 1) + "@college.edu");
            fac.setPassword(passwordEncoder.encode("password123"));
            fac.setName(facultyNames[i]);
            fac.setRole(User.Role.FACULTY);
            fac.setDepartment("Computer Science");
            fac.setEmployeeId("F00" + (i + 1));
            fac.setDesignation(designations[i]);
            fac.setEnabled(true);
            fac.setCreatedAt(LocalDateTime.now());
            fac.setUpdatedAt(LocalDateTime.now());
            faculty[i] = userRepository.save(fac);
        }
        System.out.println("Created 5 faculty members.");

        // ===================== ADMIN =====================
        User admin = new User();
        admin.setEmail("admin@college.edu");
        admin.setPassword(passwordEncoder.encode("password123"));
        admin.setName("System Administrator");
        admin.setRole(User.Role.ADMIN);
        admin.setDepartment("Administration");
        admin.setEmployeeId("A001");
        admin.setDesignation("System Admin");
        admin.setEnabled(true);
        admin.setCreatedAt(LocalDateTime.now());
        admin.setUpdatedAt(LocalDateTime.now());
        userRepository.save(admin);

        // ===================== HOD =====================
        User hod = new User();
        hod.setEmail("hod@college.edu");
        hod.setPassword(passwordEncoder.encode("password123"));
        hod.setName("Dr. Anita Reddy");
        hod.setRole(User.Role.HOD);
        hod.setDepartment("Computer Science");
        hod.setEmployeeId("H001");
        hod.setDesignation("Head of Department");
        hod.setEnabled(true);
        hod.setCreatedAt(LocalDateTime.now());
        hod.setUpdatedAt(LocalDateTime.now());
        userRepository.save(hod);

        System.out.println("Created admin and HOD.");

        // ===================== SUBJECTS =====================
        String[][] subjectData = {
            {"CS201", "Database Management Systems", "Introduction to DBMS, SQL, Normalization, ER Diagrams"},
            {"CS202", "Data Structures and Algorithms", "Arrays, Linked Lists, Trees, Graphs, Sorting, Searching"},
            {"CS203", "Operating Systems", "Process Management, Memory Management, File Systems, Scheduling"},
            {"CS204", "Computer Networks", "OSI Model, TCP/IP, Network Protocols, Routing, Socket Programming"},
            {"CS205", "Software Engineering", "SDLC, Agile Methodology, UML, Testing, Design Patterns"}
        };

        Subject[] subjects = new Subject[5];
        for (int i = 0; i < 5; i++) {
            Subject subject = new Subject();
            subject.setCode(subjectData[i][0]);
            subject.setName(subjectData[i][1]);
            subject.setDescription(subjectData[i][2]);
            subject.setFaculty(faculty[i]);
            subject.setDepartment("Computer Science");
            subject.setYear(2);
            subject.setSemester(3);
            subject.setCredits(4);
            subject.setTotalClasses(40 + i * 2);
            subject.setCreatedAt(LocalDateTime.now());
            subject.setUpdatedAt(LocalDateTime.now());
            subjects[i] = subjectRepository.save(subject);
        }
        System.out.println("Created 5 subjects.");

        // ===================== ATTENDANCE RECORDS =====================
        // Generate 30 days of attendance data (Mon-Fri only) for all students across all subjects
        LocalDate startDate = LocalDate.now().minusDays(45);
        int attendanceCount = 0;

        for (Subject subject : subjects) {
            LocalDate currentDate = startDate;
            int classesHeld = 0;
            int maxClasses = 25; // ~5 weeks of classes

            while (classesHeld < maxClasses) {
                // Skip weekends
                if (currentDate.getDayOfWeek().getValue() >= 6) {
                    currentDate = currentDate.plusDays(1);
                    continue;
                }

                // Each subject has class on specific days (spread across the week)
                int subjectIdx = java.util.Arrays.asList(subjects).indexOf(subject);
                int dayOfWeek = currentDate.getDayOfWeek().getValue(); // 1=Mon, 5=Fri
                
                // Each subject gets classes on 2-3 days per week
                boolean hasClassToday = false;
                switch (subjectIdx) {
                    case 0: hasClassToday = (dayOfWeek == 1 || dayOfWeek == 3 || dayOfWeek == 5); break; // Mon, Wed, Fri
                    case 1: hasClassToday = (dayOfWeek == 1 || dayOfWeek == 4); break; // Mon, Thu
                    case 2: hasClassToday = (dayOfWeek == 2 || dayOfWeek == 5); break; // Tue, Fri
                    case 3: hasClassToday = (dayOfWeek == 2 || dayOfWeek == 4); break; // Tue, Thu
                    case 4: hasClassToday = (dayOfWeek == 3 || dayOfWeek == 5); break; // Wed, Fri
                }

                if (hasClassToday) {
                    for (User student : students) {
                        // Generate realistic attendance patterns
                        // ~80% present, ~10% absent, ~7% late, ~3% excused
                        int roll = random.nextInt(100);
                        Attendance.Status status;
                        if (roll < 80) {
                            status = Attendance.Status.PRESENT;
                        } else if (roll < 90) {
                            status = Attendance.Status.ABSENT;
                        } else if (roll < 97) {
                            status = Attendance.Status.LATE;
                        } else {
                            status = Attendance.Status.EXCUSED;
                        }

                        Attendance attendance = new Attendance();
                        attendance.setStudent(student);
                        attendance.setSubject(subject);
                        attendance.setDate(currentDate);
                        attendance.setStatus(status);
                        attendance.setMarkedBy(subject.getFaculty());
                        attendance.setRemarks(status == Attendance.Status.ABSENT ? "Absent" : 
                                             status == Attendance.Status.LATE ? "Late by 10 mins" :
                                             status == Attendance.Status.EXCUSED ? "Medical leave" : null);
                        attendanceRepository.save(attendance);
                        attendanceCount++;
                    }
                    classesHeld++;
                }
                currentDate = currentDate.plusDays(1);
            }
        }
        System.out.println("Created " + attendanceCount + " attendance records.");

        // ===================== INTERNAL MARKS =====================
        int marksCount = 0;
        for (Subject subject : subjects) {
            for (User student : students) {
                // Internal Exam 1 - marks between 20-48 out of 50
                InternalMark internal1 = new InternalMark();
                internal1.setStudent(student);
                internal1.setSubject(subject);
                internal1.setExamType(InternalMark.ExamType.INTERNAL1);
                internal1.setMarksObtained((double) (20 + random.nextInt(29)));
                internal1.setTotalMarks(50.0);
                internal1.setGradedBy(subject.getFaculty());
                internal1.setComments(getGradeComment(internal1.getMarksObtained(), 50.0));
                internalMarkRepository.save(internal1);
                marksCount++;

                // Internal Exam 2 - marks between 18-50 out of 50
                InternalMark internal2 = new InternalMark();
                internal2.setStudent(student);
                internal2.setSubject(subject);
                internal2.setExamType(InternalMark.ExamType.INTERNAL2);
                internal2.setMarksObtained((double) (18 + random.nextInt(33)));
                internal2.setTotalMarks(50.0);
                internal2.setGradedBy(subject.getFaculty());
                internal2.setComments(getGradeComment(internal2.getMarksObtained(), 50.0));
                internalMarkRepository.save(internal2);
                marksCount++;

                // Assignment - marks between 12-20 out of 20
                InternalMark assignment = new InternalMark();
                assignment.setStudent(student);
                assignment.setSubject(subject);
                assignment.setExamType(InternalMark.ExamType.ASSIGNMENT);
                assignment.setMarksObtained((double) (12 + random.nextInt(9)));
                assignment.setTotalMarks(20.0);
                assignment.setGradedBy(subject.getFaculty());
                assignment.setComments("Assignment submitted");
                internalMarkRepository.save(assignment);
                marksCount++;

                // Quiz - marks between 4-10 out of 10
                InternalMark quiz = new InternalMark();
                quiz.setStudent(student);
                quiz.setSubject(subject);
                quiz.setExamType(InternalMark.ExamType.QUIZ);
                quiz.setMarksObtained((double) (4 + random.nextInt(7)));
                quiz.setTotalMarks(10.0);
                quiz.setGradedBy(subject.getFaculty());
                quiz.setComments("Quiz completed");
                internalMarkRepository.save(quiz);
                marksCount++;
            }
        }
        System.out.println("Created " + marksCount + " internal marks records.");

        // ===================== SAMPLE NOTIFICATIONS =====================
        int notifCount = 0;

        // Welcome notifications for first 5 students
        for (int i = 0; i < Math.min(5, students.length); i++) {
            Notification n = new Notification();
            n.setUser(students[i]);
            n.setTitle("Welcome to Smart Attendance System");
            n.setMessage("Your account has been set up. You can now view your attendance and internal marks.");
            n.setType(Notification.Type.INFO);
            n.setLink("/student/dashboard");
            notificationRepository.save(n);
            notifCount++;
        }

        // Low attendance warnings for students 1, 5, 10 (simulate at-risk)
        long[] atRiskIds = {students[0].getId(), students[4].getId(), students[9].getId()};
        String[] atRiskSubjects = {subjects[0].getName(), subjects[2].getName(), subjects[4].getName()};
        for (int i = 0; i < atRiskIds.length; i++) {
            Notification n = new Notification();
            n.setUser(userRepository.findById(atRiskIds[i]).get());
            n.setTitle("Low Attendance Warning");
            n.setMessage("Your attendance in " + atRiskSubjects[i] + " is below 75%. Please attend classes regularly to avoid academic penalties.");
            n.setType(Notification.Type.WARNING);
            n.setLink("/student/attendance");
            notificationRepository.save(n);
            notifCount++;
        }

        // Mark upload notifications for faculty
        for (int i = 0; i < faculty.length; i++) {
            Notification n = new Notification();
            n.setUser(faculty[i]);
            n.setTitle("Internal 1 Marks Uploaded");
            n.setMessage("Internal Exam 1 marks for " + subjects[i].getName() + " have been successfully recorded for all students.");
            n.setType(Notification.Type.SUCCESS);
            n.setLink("/faculty/marks");
            notificationRepository.save(n);
            notifCount++;
        }

        // System notification for admin
        Notification adminNotif = new Notification();
        adminNotif.setUser(admin);
        adminNotif.setTitle("System Initialized");
        adminNotif.setMessage("The Smart Attendance System has been initialized with sample data. 20 students, 5 faculty, and 5 subjects are now available.");
        adminNotif.setType(Notification.Type.INFO);
        adminNotif.setLink("/admin/dashboard");
        notificationRepository.save(adminNotif);
        notifCount++;

        System.out.println("Created " + notifCount + " sample notifications.");

        System.out.println("=================================================");
        System.out.println("  Sample data initialized successfully!");
        System.out.println("  - 20 Students (student1-20@college.edu)");
        System.out.println("  - 5 Faculty (faculty1-5@college.edu)");
        System.out.println("  - 1 Admin (admin@college.edu)");
        System.out.println("  - 1 HOD (hod@college.edu)");
        System.out.println("  - 5 Subjects (CS201-CS205)");
        System.out.println("  - " + attendanceCount + " Attendance records");
        System.out.println("  - " + marksCount + " Internal marks");
        System.out.println("  - " + notifCount + " Notifications");
        System.out.println("  Password for all accounts: password123");
        System.out.println("=================================================");
    }

    private String getGradeComment(double marks, double total) {
        double pct = (marks / total) * 100;
        if (pct >= 90) return "Outstanding performance";
        if (pct >= 80) return "Excellent work";
        if (pct >= 70) return "Good performance";
        if (pct >= 60) return "Satisfactory";
        if (pct >= 50) return "Needs improvement";
        return "Below expectations";
    }
}

-- Insert sample users (passwords are 'password123' encoded)
-- Students: 1-10
-- Faculty: 11-15
-- Admin: 16-17
-- HOD: 18

-- Students (Department: Computer Science, Year: 2, Semester: 3)
INSERT INTO users (email, password, name, role, department, roll_number, year, semester, section, enabled, created_at, updated_at) VALUES
('student1@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Rahul Sharma', 'STUDENT', 'Computer Science', 'CS2001', 2, 3, 'A', true, NOW(), NOW()),
('student2@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Priya Patel', 'STUDENT', 'Computer Science', 'CS2002', 2, 3, 'A', true, NOW(), NOW()),
('student3@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Amit Kumar', 'STUDENT', 'Computer Science', 'CS2003', 2, 3, 'B', true, NOW(), NOW()),
('student4@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Sneha Reddy', 'STUDENT', 'Computer Science', 'CS2004', 2, 3, 'B', true, NOW(), NOW()),
('student5@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Rohan Singh', 'STUDENT', 'Computer Science', 'CS2005', 2, 3, 'A', true, NOW(), NOW()),
('student6@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Ananya Gupta', 'STUDENT', 'Computer Science', 'CS2006', 2, 3, 'A', true, NOW(), NOW()),
('student7@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Vikram Joshi', 'STUDENT', 'Computer Science', 'CS2007', 2, 3, 'B', true, NOW(), NOW()),
('student8@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Ishita Mehta', 'STUDENT', 'Computer Science', 'CS2008', 2, 3, 'B', true, NOW(), NOW()),
('student9@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Arjun Nair', 'STUDENT', 'Computer Science', 'CS2009', 2, 3, 'A', true, NOW(), NOW()),
('student10@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Neha Desai', 'STUDENT', 'Computer Science', 'CS2010', 2, 3, 'B', true, NOW(), NOW());

-- Faculty
INSERT INTO users (email, password, name, role, department, employee_id, designation, enabled, created_at, updated_at) VALUES
('faculty1@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Dr. Suresh Menon', 'FACULTY', 'Computer Science', 'F001', 'Professor', true, NOW(), NOW()),
('faculty2@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Prof. Lakshmi Iyer', 'FACULTY', 'Computer Science', 'F002', 'Associate Professor', true, NOW(), NOW()),
('faculty3@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Mr. Karan Malhotra', 'FACULTY', 'Computer Science', 'F003', 'Assistant Professor', true, NOW(), NOW()),
('faculty4@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Ms. Pooja Sharma', 'FACULTY', 'Computer Science', 'F004', 'Assistant Professor', true, NOW(), NOW()),
('faculty5@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Dr. Rajesh Kumar', 'FACULTY', 'Computer Science', 'F005', 'Professor', true, NOW(), NOW());

-- Admin
INSERT INTO users (email, password, name, role, enabled, created_at, updated_at) VALUES
('admin@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'System Administrator', 'ADMIN', true, NOW(), NOW());

-- HOD
INSERT INTO users (email, password, name, role, department, employee_id, designation, enabled, created_at, updated_at) VALUES
('hod@college.edu', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9tYjKUiFjFO2/fG', 'Dr. Anita Reddy', 'HOD', 'Computer Science', 'H001', 'Head of Department', true, NOW(), NOW());

-- Subjects (Assigned to Faculty)
INSERT INTO subjects (code, name, description, faculty_id, department, year, semester, credits, total_classes, created_at, updated_at) VALUES
('CS201', 'Database Management Systems', 'Introduction to DBMS, SQL, Normalization', 11, 'Computer Science', 2, 3, 4, 45, NOW(), NOW()),
('CS202', 'Data Structures and Algorithms', 'Arrays, Linked Lists, Trees, Graphs, Sorting', 12, 'Computer Science', 2, 3, 4, 42, NOW(), NOW()),
('CS203', 'Operating Systems', 'Process Management, Memory Management, File Systems', 13, 'Computer Science', 2, 3, 4, 40, NOW(), NOW()),
('CS204', 'Computer Networks', 'OSI Model, TCP/IP, Network Protocols', 14, 'Computer Science', 2, 3, 4, 38, NOW(), NOW()),
('CS205', 'Software Engineering', 'SDLC, Agile, Testing, Project Management', 15, 'Computer Science', 2, 3, 4, 35, NOW(), NOW());

-- Attendance Records (Sample data for past dates)
-- We'll insert some sample attendance for the first 5 students and all subjects
INSERT INTO attendance (student_id, subject_id, date, status, marked_by, marked_at) VALUES
-- Student 1 - DBMS
(1, 1, '2024-01-15', 'PRESENT', 11, NOW()),
(1, 1, '2024-01-16', 'PRESENT', 11, NOW()),
(1, 1, '2024-01-17', 'ABSENT', 11, NOW()),
(1, 1, '2024-01-18', 'PRESENT', 11, NOW()),
(1, 1, '2024-01-19', 'PRESENT', 11, NOW()),
-- Student 1 - DSA
(1, 2, '2024-01-15', 'PRESENT', 12, NOW()),
(1, 2, '2024-01-16', 'PRESENT', 12, NOW()),
(1, 2, '2024-01-17', 'PRESENT', 12, NOW()),
(1, 2, '2024-01-18', 'LATE', 12, NOW()),
(1, 2, '2024-01-19', 'PRESENT', 12, NOW()),
-- Student 2 - DBMS
(2, 1, '2024-01-15', 'PRESENT', 11, NOW()),
(2, 1, '2024-01-16', 'ABSENT', 11, NOW()),
(2, 1, '2024-01-17', 'PRESENT', 11, NOW()),
(2, 1, '2024-01-18', 'PRESENT', 11, NOW()),
(2, 1, '2024-01-19', 'ABSENT', 11, NOW());

-- Internal Marks (Sample data)
INSERT INTO internal_marks (student_id, subject_id, exam_type, marks_obtained, total_marks, graded_by, graded_at) VALUES
(1, 1, 'INTERNAL1', 42, 50, 11, NOW()),
(1, 2, 'INTERNAL1', 45, 50, 12, NOW()),
(1, 3, 'INTERNAL1', 38, 50, 13, NOW()),
(2, 1, 'INTERNAL1', 35, 50, 11, NOW()),
(2, 2, 'INTERNAL1', 40, 50, 12, NOW());

-- Notifications (Sample alerts)
INSERT INTO notifications (user_id, title, message, type, is_read, created_at) VALUES
(1, 'Low Attendance Alert', 'Your attendance in DBMS is below 75%', 'WARNING', false, NOW()),
(2, 'Internal Marks Uploaded', 'Internal 1 marks for DBMS are available', 'INFO', false, NOW());

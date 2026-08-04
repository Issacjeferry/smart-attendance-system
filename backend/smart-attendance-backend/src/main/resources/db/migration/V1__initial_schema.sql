CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL CHECK (role IN ('STUDENT','FACULTY','ADMIN','HOD')),
    department VARCHAR(255), profile_image VARCHAR(255), enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP, updated_at TIMESTAMP, roll_number VARCHAR(255), year INTEGER,
    semester INTEGER, section VARCHAR(255), employee_id VARCHAR(255), designation VARCHAR(255)
);

CREATE TABLE subjects (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(255) NOT NULL UNIQUE, name VARCHAR(255) NOT NULL, description VARCHAR(255),
    faculty_id BIGINT NOT NULL REFERENCES users(id), department VARCHAR(255) NOT NULL,
    year INTEGER NOT NULL, semester INTEGER NOT NULL, credits INTEGER, total_classes INTEGER DEFAULT 0,
    created_at TIMESTAMP, updated_at TIMESTAMP
);

CREATE TABLE attendance (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id), subject_id BIGINT NOT NULL REFERENCES subjects(id),
    date DATE NOT NULL, status VARCHAR(32) NOT NULL CHECK (status IN ('PRESENT','ABSENT','LATE','EXCUSED')),
    marked_by BIGINT NOT NULL REFERENCES users(id), marked_at TIMESTAMP, remarks VARCHAR(255),
    CONSTRAINT uk_attendance_student_subject_date UNIQUE(student_id, subject_id, date)
);

CREATE TABLE internal_marks (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id), subject_id BIGINT NOT NULL REFERENCES subjects(id),
    exam_type VARCHAR(32) NOT NULL CHECK (exam_type IN ('INTERNAL1','INTERNAL2','ASSIGNMENT','PROJECT','QUIZ')),
    marks_obtained DOUBLE PRECISION NOT NULL CHECK (marks_obtained >= 0),
    total_marks DOUBLE PRECISION NOT NULL CHECK (total_marks > 0 AND marks_obtained <= total_marks),
    graded_by BIGINT NOT NULL REFERENCES users(id), graded_at TIMESTAMP, comments VARCHAR(255),
    CONSTRAINT uk_mark_student_subject_exam UNIQUE(student_id, subject_id, exam_type)
);

CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id), title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL, type VARCHAR(32) NOT NULL CHECK (type IN ('INFO','WARNING','DANGER','SUCCESS')),
    is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMP, link VARCHAR(255)
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY, action VARCHAR(255) NOT NULL, entity_type VARCHAR(255) NOT NULL,
    entity_id BIGINT, actor_email VARCHAR(255) NOT NULL, details TEXT, created_at TIMESTAMP NOT NULL
);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_marks_student ON internal_marks(student_id);

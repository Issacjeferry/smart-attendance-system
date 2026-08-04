CREATE TABLE academic_terms (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    active BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_term_dates CHECK (end_date >= start_date)
);

CREATE TABLE enrollments (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id),
    subject_id BIGINT NOT NULL REFERENCES subjects(id),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_enrollment UNIQUE(student_id, subject_id),
    CONSTRAINT chk_enrollment_status CHECK (status IN ('ACTIVE','DROPPED','COMPLETED'))
);

CREATE TABLE timetable_entries (
    id BIGSERIAL PRIMARY KEY,
    subject_id BIGINT NOT NULL REFERENCES subjects(id),
    faculty_id BIGINT NOT NULL REFERENCES users(id),
    day_of_week VARCHAR(12) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room VARCHAR(100),
    section VARCHAR(50),
    CONSTRAINT chk_timetable_time CHECK (end_time > start_time),
    CONSTRAINT uk_timetable_slot UNIQUE(subject_id, day_of_week, start_time, section)
);

CREATE TABLE attendance_sessions (
    id BIGSERIAL PRIMARY KEY,
    subject_id BIGINT NOT NULL REFERENCES subjects(id),
    session_date DATE NOT NULL,
    period_label VARCHAR(50),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_by BIGINT NOT NULL REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP,
    locked_at TIMESTAMP,
    CONSTRAINT uk_attendance_session UNIQUE(subject_id, session_date, period_label),
    CONSTRAINT chk_session_status CHECK (status IN ('DRAFT','OPEN','SUBMITTED','LOCKED'))
);

CREATE TABLE attendance_corrections (
    id BIGSERIAL PRIMARY KEY,
    attendance_id BIGINT NOT NULL REFERENCES attendance(id),
    requested_by BIGINT NOT NULL REFERENCES users(id),
    requested_status VARCHAR(20) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reviewed_by BIGINT REFERENCES users(id),
    review_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    CONSTRAINT chk_correction_attendance_status CHECK (requested_status IN ('PRESENT','ABSENT','LATE','EXCUSED')),
    CONSTRAINT chk_correction_status CHECK (status IN ('PENDING','APPROVED','REJECTED'))
);

CREATE INDEX idx_enrollment_student ON enrollments(student_id);
CREATE INDEX idx_enrollment_subject ON enrollments(subject_id);
CREATE INDEX idx_timetable_faculty_day ON timetable_entries(faculty_id, day_of_week);
CREATE INDEX idx_session_date_status ON attendance_sessions(session_date, status);
CREATE INDEX idx_correction_status ON attendance_corrections(status);

-- Preserve current behavior while introducing explicit enrollment records.
INSERT INTO enrollments(student_id, subject_id, status)
SELECT u.id, s.id, 'ACTIVE'
FROM users u
JOIN subjects s ON s.department = u.department AND s.year = u.year AND s.semester = u.semester
WHERE u.role = 'STUDENT'
ON CONFLICT (student_id, subject_id) DO NOTHING;

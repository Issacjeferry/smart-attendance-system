-- Create database
CREATE DATABASE smart_attendance_db;

-- Create user (optional, if you want a specific user)
-- CREATE USER smart_user WITH PASSWORD 'password';
-- GRANT ALL PRIVILEGES ON DATABASE smart_attendance_db TO smart_user;

-- Connect to the database
\c smart_attendance_db;

-- Note: Spring Boot will create tables automatically via hibernate ddl-auto=update
-- But for initial setup, you might want to run this script manually or let Spring Boot handle it.

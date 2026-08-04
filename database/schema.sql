-- Run this file once as the PostgreSQL superuser. Flyway creates and upgrades all tables at application startup.
CREATE USER smart_attendance WITH PASSWORD 'CHANGE_THIS_PASSWORD';
CREATE DATABASE smart_attendance_db OWNER smart_attendance;
GRANT ALL PRIVILEGES ON DATABASE smart_attendance_db TO smart_attendance;

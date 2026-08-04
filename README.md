# Smart Attendance and Academic Performance Management System

## Overview
This project is a web-based platform for managing student attendance and academic performance. It features role-based access for Students, Faculty, and Administrators.

## Technology Stack
- **Frontend**: React.js, TypeScript, Tailwind CSS, Recharts
- **Backend**: Spring Boot (Java), PostgreSQL
- **Authentication**: JWT

## Project Structure
```
smart-attendance-system/
├── backend/
│   └── smart-attendance-backend/  # Spring Boot Application
│       ├── src/main/java/com/smartattendance/
│       │   ├── controller/        # REST Controllers
│       │   ├── entity/            # JPA Entities
│       │   ├── repository/        # Spring Data Repositories
│       │   └── service/           # Business Logic
├── frontend/                      # React Application
│   ├── src/
│   │   ├── components/            # Reusable UI components
│   │   ├── pages/                 # Application pages (Student, Faculty, Admin)
│   │   ├── services/              # API service layers
│   │   └── contexts/              # React Contexts (Auth)
├── database/                      # SQL Scripts
└── README.md
```

## Setup Instructions

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL 15+
- Maven 3.6+

### 1. Database Setup
1. Install PostgreSQL and ensure it is running on port 5432.
2. Open `database/schema.sql`, replace `CHANGE_THIS_PASSWORD`, and run it once as the PostgreSQL `postgres` user.
3. Set the backend environment variables before starting it:
   ```powershell
   $env:DB_USER='smart_attendance'
   $env:DB_PASS='the_password_used_in_schema.sql'
   $env:JWT_SECRET='a-long-random-production-secret'
   ```

PostgreSQL is the default runtime database and Flyway owns schema creation/upgrades. H2 is used only by automated tests under the `test` profile. Set `SEED_DEMO_DATA=false` before using real institutional data.

### 2. Backend Setup
1. Navigate to `backend/smart-attendance-backend`.
2. Build the application:
   ```bash
   mvn clean install
   ```
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```
   The backend will start on `http://localhost:8080`.
   
   **Note**: On first run, the application will automatically create sample data (students, faculty, admin, subjects, attendance, marks).

### 3. Frontend Setup
1. Navigate to `frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will start on `http://localhost:5173`.

### Quick Start (Windows)
Run the batch file from the project root:
```bash
run.bat
```

This will start both backend and frontend automatically.

## Features
- **Student**: 
  - View subject-wise and overall attendance.
  - View internal marks (Internal 1 & Internal 2).
  - Receive alerts when attendance drops below threshold.
  - Predictive insights on attendance requirements.
- **Faculty**: 
  - Mark daily attendance.
  - Update internal exam marks.
  - View attendance summaries and generate reports.
- **Admin / HOD**: 
  - Manage users (students/faculty).
  - Manage subjects and classes.
  - View analytics dashboards.
  - Use the Student Success Command Center to detect academic risk early.
  - Review explainable attendance/marks risk factors and recommended interventions.
  - Send personalized support alerts directly to at-risk students.

## Standout Module: Student Success Command Center

Open **Admin Panel → Success Center** after signing in as Admin or HOD. The module combines attendance and normalized assessment results into a transparent 0–100 risk score, ranks the students who need attention, explains every flag, and recommends concrete next steps. Staff can send a support alert from the same screen; the student receives it through the existing notification system.

The risk model is intentionally explainable rather than a black box: attendance contributes up to 65 points, academic performance up to 35 points, and missing evidence is flagged so incomplete data cannot silently appear healthy.

## Demo Data

Demo accounts are disabled by default and credentials are never displayed in the login UI. For a fresh local demonstration database only, set `SEED_DEMO_DATA=true` and provide a private `DEMO_PASSWORD` environment variable before the first backend start. Never enable demo seeding in production.

## API Endpoints
API endpoints are available at `http://localhost:8080/api`.
- `/api/auth/login` - User login
- `/api/auth/register` - User registration
- `/api/attendance` - Mark attendance
- `/api/subjects` - Manage subjects
- `/api/marks` - Manage marks
- `/api/dashboard` - Analytics data
- `/api/interventions/command-center` - Admin/HOD early-warning queue
- `/api/interventions/students/{id}/notify` - Send a support intervention alert

## Database Schema
The system uses JPA Hibernate for automatic table creation. Key tables include:
- `users` - User credentials and roles
- `subjects` - Subject details
- `attendance` - Daily attendance records
- `internal_marks` - Exam marks
- `notifications` - User notifications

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
- Java 21+
- Node.js 18+
- PostgreSQL 15+
- Maven 3.6+

### 1. Database Setup
1. Install PostgreSQL and ensure it's running.
2. Create a database named `smart_attendance_db`:
   ```sql
   CREATE DATABASE smart_attendance_db;
   ```
3. Update `backend/smart-attendance-backend/src/main/resources/application.properties` with your PostgreSQL credentials:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/smart_attendance_db
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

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

## Demo Credentials
On the login page, select a role to auto-fill credentials:
- **Student**: `student1@college.edu` / `password123`
- **Faculty**: `faculty1@college.edu` / `password123`
- **Admin**: `admin@college.edu` / `password123`
- **HOD**: `hod@college.edu` / `password123`

## API Endpoints
API endpoints are available at `http://localhost:8080/api`.
- `/api/auth/login` - User login
- `/api/auth/register` - User registration
- `/api/attendance` - Mark attendance
- `/api/subjects` - Manage subjects
- `/api/marks` - Manage marks
- `/api/dashboard` - Analytics data

## Database Schema
The system uses JPA Hibernate for automatic table creation. Key tables include:
- `users` - User credentials and roles
- `subjects` - Subject details
- `attendance` - Daily attendance records
- `internal_marks` - Exam marks
- `notifications` - User notifications

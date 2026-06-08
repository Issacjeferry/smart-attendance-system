@echo off
echo Testing Smart Attendance System Workflow...
echo ==========================================

echo.
echo 1. Testing Backend Health Check...
curl -s http://localhost:8080/api/health > nul
if %errorlevel% equ 0 (
    echo    ✓ Backend is running
) else (
    echo    ✗ Backend is not responding
    exit /b 1
)

echo.
echo 2. Testing Login API...
curl -s -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"student1@college.edu\",\"password\":\"password123\"}" > login_response.json
findstr /C:"token" login_response.json > nul
if %errorlevel% equ 0 (
    echo    ✓ Login API working
    for /f "tokens=2 delims=:," %%a in ('findstr "role" login_response.json') do set role=%%a
    echo    ✓ User role: %role%
) else (
    echo    ✗ Login API failed
    exit /b 1
)

echo.
echo 3. Testing Frontend...
powershell -Command "Invoke-WebRequest -Uri http://localhost:5173 -UseBasicParsing | Select-Object -ExpandProperty StatusCode" > frontend_status.txt
set /p frontend_status=<frontend_status.txt
if "%frontend_status%"=="200" (
    echo    ✓ Frontend is running on http://localhost:5173
) else (
    echo    ✗ Frontend is not responding
    exit /b 1
)

echo.
echo 4. Testing Dashboard API...
curl -s -X GET http://localhost:8080/api/dashboard/student/overview -H "Authorization: Bearer %token%" > dashboard_response.json
findstr /C:"overallAttendance" dashboard_response.json > nul
if %errorlevel% equ 0 (
    echo    ✓ Dashboard API working
) else (
    echo    ✗ Dashboard API failed
)

echo.
echo ==========================================
echo Workflow test completed successfully!
echo.
echo Demo Credentials:
echo   Student: student1@college.edu / password123
echo   Faculty: faculty1@college.edu / password123
echo   Admin:   admin@college.edu / password123
echo   HOD:     hod@college.edu / password123
echo.
echo Access the application at:
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8080

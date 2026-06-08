@echo off
echo Starting Backend...
cd backend\smart-attendance-backend
start mvn spring-boot:run

timeout /t 30 /nobreak >nul

echo Starting Frontend...
cd ..\..\frontend
start npm run dev

echo Application is running!
echo Backend: http://localhost:8080
echo Frontend: http://localhost:5173
pause

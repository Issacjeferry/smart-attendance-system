@echo off
if "%DB_USER%"=="" set DB_USER=postgres
if "%DB_PASS%"=="" (
  set /p DB_PASS=Enter PostgreSQL password for %DB_USER%:
)
if "%JWT_SECRET%"=="" set JWT_SECRET=developmentOnlyChangeThisJwtSecretBeforeProduction123456789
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

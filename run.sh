#!/bin/bash

# Start Backend
echo "Starting Backend..."
cd backend/smart-attendance-backend
mvn spring-boot:run &
BACKEND_PID=$!

# Wait for backend to start
sleep 30

# Start Frontend
echo "Starting Frontend..."
cd ../../frontend
npm run dev &
FRONTEND_PID=$!

echo "Application is running!"
echo "Backend: http://localhost:8080"
echo "Frontend: http://localhost:5173"
echo "Press Ctrl+C to stop"

# Wait for user interruption
wait

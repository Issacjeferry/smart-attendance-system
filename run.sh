#!/bin/bash

export DB_USER="${DB_USER:-postgres}"
if [ -z "$DB_PASS" ]; then
  read -s -p "Enter PostgreSQL password for $DB_USER: " DB_PASS
  echo
  export DB_PASS
fi
export JWT_SECRET="${JWT_SECRET:-developmentOnlyChangeThisJwtSecretBeforeProduction123456789}"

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

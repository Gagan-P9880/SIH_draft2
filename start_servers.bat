@echo off
echo Starting SIH Timetable Scheduler...
echo =====================================

echo Starting Redis server...
start "Redis" cmd /k "redis-server"

echo Waiting for Redis to start...
timeout /t 3 /nobreak > nul

echo Starting Backend Server...
start "Backend" cmd /k "cd backend && python run_server.py"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend Server...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo =====================================
echo All servers started!
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000
echo =====================================
pause

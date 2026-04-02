@echo off
REM Start Frontend Server Only

title School Management System - Frontend (Port 3000)

echo.
echo ========================================
echo  Frontend Server Starting...
echo ========================================
echo.
echo URL: http://localhost:3000
echo.

cd /d "c:\Users\DELL\Desktop\Apexcify\Task_04\frontend"

REM Check if node_modules exists
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)

REM Create/verify .env file
echo REACT_APP_API_URL=http://localhost:5000/api > .env

echo.
echo Starting development server...
echo Press Ctrl+C to stop the server.
echo.

npm start
pause

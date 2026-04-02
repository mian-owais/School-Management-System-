@echo off
REM Start Both Backend and Frontend Servers
title School Management System - Starting...

echo.
echo ========================================
echo  School Management System Setup
echo ========================================
echo.

REM Check if Node is installed
echo Checking Node.js installation...
node --version
npm --version

if errorlevel 1 (
    echo ERROR: Node.js or npm not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo [Step 1/4] Setting up frontend...
cd "c:\Users\DELL\Desktop\Apexcify\Task_04\frontend"

if not exist node_modules (
    echo Installing frontend dependencies... (this may take 5-10 minutes)
    call npm install
) else (
    echo Frontend dependencies already installed.
)

REM Create .env file
echo REACT_APP_API_URL=http://localhost:5000/api > .env
echo Frontend .env created with API URL

echo.
echo [Step 2/4] Setting up backend...
cd "..\backend"

if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
) else (
    echo Backend dependencies already installed.
)

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating backend .env file...
    (
        echo PORT=5000
        echo NODE_ENV=development
        echo MONGODB_URI=mongodb://localhost:27017/school-management
        echo JWT_SECRET=your_jwt_secret_key_here_change_in_production
        echo CLOUDINARY_NAME=your_cloudinary_name
        echo CLOUDINARY_API_KEY=your_cloudinary_api_key
        echo CLOUDINARY_API_SECRET=your_cloudinary_api_secret  
        echo SMTP_HOST=smtp.gmail.com
        echo SMTP_PORT=587
        echo SMTP_USER=your_email@gmail.com
        echo SMTP_PASSWORD=your_email_password
    ) > .env
    echo Backend .env file created. Please update with your credentials!
)

echo.
echo ========================================
echo.
echo  SERVERS STARTING...
echo.
echo  Frontend: http://localhost:3000
echo  Backend:  http://localhost:5000/api
echo.
echo  IMPORTANT NOTES:
echo  - Both terminal windows will stay open
echo  - To stop servers, close the terminal windows
echo  - Default login: student@school.com / Student@123
echo.
echo ========================================
echo.

REM Start backend in a new window
echo Starting backend server...
start "Backend Server (Port 5000)" cmd /k "cd \"%cd%\" && npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak

REM Start frontend in a new window
echo Starting frontend server...
cd "..\frontend"
start "Frontend Server (Port 3000)" cmd /k "npm start"

echo.
echo Both servers are starting in separate windows...
echo.
pause

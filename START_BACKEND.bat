@echo off
REM Start Backend Server Only

title School Management System - Backend (Port 5000)

echo.
echo ========================================
echo  Backend Server Starting...
echo ========================================
echo.
echo URL: http://localhost:5000/api
echo.

cd /d "c:\Users\DELL\Desktop\Apexcify\Task_04\backend"

REM Check if node_modules exists
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)

REM Create/verify .env file if it doesn't exist
if not exist .env (
    echo Creating .env file with defaults...
    echo Please edit .env with your actual MongoDB, Cloudinary, and Email credentials!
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
)

echo.
echo Starting development server...
echo Press Ctrl+C to stop the server.
echo.

npm run dev
pause

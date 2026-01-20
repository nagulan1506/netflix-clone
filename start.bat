@echo off
echo ========================================
echo      Netflix Clone - Startup Script
echo ========================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

:: Check if MongoDB is needed (optional)
echo Checking MongoDB connection...
echo If you see connection errors, make sure MongoDB is running
echo Or the app will use default sample data
echo.

:: Start Backend Server
echo Starting Backend Server...
cd /d "%~dp0backend"
start "Netflix Backend" cmd /k "echo Backend Server (Port 5000) && node server.js"

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Start Frontend Server
echo Starting Frontend Server...
cd /d "%~dp0frontend"
start "Netflix Frontend" cmd /k "echo Frontend Server (Port 3000) && node server.js"

:: Wait a moment for frontend to start
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo     Netflix Clone is starting...
echo ========================================
echo.
echo Backend API:  http://localhost:5000
echo Frontend App: http://localhost:3000
echo.
echo Opening your default browser...

:: Open the application in default browser
timeout /t 3 /nobreak >nul
start http://localhost:3000

echo.
echo ========================================
echo           Login Credentials
echo ========================================
echo.
echo Admin Account:
echo   Email:    admin@netflix.com
echo   Password: admin123456
echo.
echo Regular User Account:
echo   Email:    john@example.com
echo   Password: password123
echo.
echo ========================================
echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the servers.
echo.
echo Press any key to exit this script...
pause >nul

@echo off
REM Rent Roll Management System - Windows Setup Script

echo.
echo ================================================
echo Rent Roll Management System - Setup
echo ================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js v14 or higher from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo npm version:
npm --version
echo.

REM Install server dependencies
echo Installing server dependencies...
cd server
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Error: Failed to install server dependencies
    pause
    exit /b 1
)
echo Server dependencies installed successfully!
echo.

REM Install client dependencies
echo Installing client dependencies...
cd ..\client
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Error: Failed to install client dependencies
    pause
    exit /b 1
)
echo Client dependencies installed successfully!
echo.

echo ================================================
echo Setup Complete!
echo ================================================
echo.
echo To start the application:
echo.
echo Command Prompt 1 (Backend):
echo   cd server
echo   npm start
echo.
echo Command Prompt 2 (Frontend):
echo   cd client
echo   npm start
echo.
echo The application will open at http://localhost:3000
echo API server will run on http://localhost:5000
echo.
pause

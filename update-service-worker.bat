@echo off
setlocal
title Service Worker Generator and Updater

echo ==========================================
echo   SERVICE WORKER GENERATOR - UPDATER
echo ==========================================
echo.

cd /d "%~dp0"

if not exist "update-service-worker.ps1" (
    echo ERROR: update-service-worker.ps1 not found in "%~dp0"!
    pause
    exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-service-worker.ps1"
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
    echo.
    echo Script exited with error code %EXIT_CODE%.
)

exit /b %EXIT_CODE%
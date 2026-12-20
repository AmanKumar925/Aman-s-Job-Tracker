@echo off
setlocal
title Aman's JobTracker Launcher

set "PROJECT_DIR=%~dp0"

echo.

if not exist "%PROJECT_DIR%server\package.json" (
    echo ERROR: Could not find the server folder.
    echo Put START.bat in the main job-tracker folder.
    echo.
    pause
    exit /b 1
)

if not exist "%PROJECT_DIR%client\package.json" (
    echo ERROR: Could not find the client folder.
    echo Put START.bat in the main job-tracker folder.
    echo.
    pause
    exit /b 1
)

echo Starting backend...
start "Job Tracker - Backend" cmd /k "cd /d ""%PROJECT_DIR%server"" && npm run dev"
        
timeout /t 2 /nobreak >nul

echo Starting frontend...
start "Job Tracker - Frontend" cmd /k "cd /d ""%PROJECT_DIR%client"" && npm run dev"

echo.
echo Both start commands have been launched.
echo Wait until Vite shows its Local URL, then open:
echo http://localhost:5173
echo.
echo Keep both server windows open while using Aman's JobTracker.
echo You can close this launcher window.
timeout /t 5
endlocal

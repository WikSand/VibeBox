@echo off
cd /d "%~dp0"
echo ============================================
echo   MarkupLab AI - Launch Desktop App
echo ============================================

where node >nul 2>nul
if errorlevel 1 (
  echo [Error] Node.js not found. Install Node.js 20+ from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules\.bin\vite.cmd" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [Error] npm install failed.
    pause
    exit /b 1
  )
)

echo Building and starting Electron...
call npm run desktop
pause

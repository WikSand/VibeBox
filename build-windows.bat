@echo off
cd /d "%~dp0"
echo ============================================
echo   MarkupLab AI - Build Windows .exe
echo ============================================

if not exist "node_modules\.bin\vite.cmd" (
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)

call npm run dist:win
echo Done! Check the release\ folder.
pause

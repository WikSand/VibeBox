@echo off
cd /d "%~dp0"
echo ============================================
echo   MarkupLab AI - Build Fast UI Patch (.zip)
echo ============================================

if not exist "node_modules\.bin\vite.cmd" (
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)

call npm run patch
echo.
echo Done! Apply release\markuplab-patch.zip in Settings -^> Updates.
pause

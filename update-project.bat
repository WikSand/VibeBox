@echo off
cd /d "%~dp0"
echo ============================================
echo   MarkupLab AI - Smart Update from .zip
echo   (Keeps node_modules, .env and user data)
echo ============================================

where node >nul 2>nul
if errorlevel 1 (
  echo [Error] Node.js not found. Install Node.js 20+ from https://nodejs.org/
  pause
  exit /b 1
)

node scripts/apply-source-update.mjs "%~1"
pause

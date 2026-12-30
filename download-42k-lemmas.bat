@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo [Ошибка] Node.js не найден. Установите Node.js 20+ с https://nodejs.org/
  pause
  exit /b 1
)
if "%~1"=="" (
  node scripts/build-42k-lemmas.mjs --limit=42000
) else (
  node scripts/build-42k-lemmas.mjs "%~1" --limit=42000
)
pause

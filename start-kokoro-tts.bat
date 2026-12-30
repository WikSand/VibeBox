@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "PROJ_DIR=%~dp0"
if "%PROJ_DIR:~-1%"=="\" set "PROJ_DIR=%PROJ_DIR:~0,-1%"
set "VENV_PY=%PROJ_DIR%\.kokoro-venv\Scripts\python.exe"
set "KOKORO_MODEL_DIR=%PROJ_DIR%\.kokoro-models"

"%VENV_PY%" -c "import kokoro_onnx, soundfile" >nul 2>&1
if errorlevel 1 (
  call "%PROJ_DIR%\install-kokoro-local.bat" --no-pause
  if errorlevel 1 exit /b 1
)

echo Запускаю локальный сервер Kokoro TTS (am_adam) на http://127.0.0.1:8880 ...
"%VENV_PY%" -u "%PROJ_DIR%\scripts\kokoro-tts-server.py"
pause

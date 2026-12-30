@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo ============================================================
echo   VibeBox — Локальная установка Kokoro TTS в папку проекта
echo   (Python 3.12 + .kokoro-venv + модели прямо в этой папке)
echo ============================================================

set "PROJ_DIR=%~dp0"
if "%PROJ_DIR:~-1%"=="\" set "PROJ_DIR=%PROJ_DIR:~0,-1%"

set "UV_PYTHON_INSTALL_DIR=%PROJ_DIR%\.kokoro-python"
set "UV_CACHE_DIR=%PROJ_DIR%\.kokoro-cache"
set "UV_PYTHON_PREFERENCE=only-managed"
set "KOKORO_MODEL_DIR=%PROJ_DIR%\.kokoro-models"
set "VENV_DIR=%PROJ_DIR%\.kokoro-venv"
set "VENV_PY=%VENV_DIR%\Scripts\python.exe"
set "LOCAL_UV=%PROJ_DIR%\.kokoro-tools\uv.exe"

rem 1) Check if venv is already healthy
if exist "%VENV_PY%" (
  "%VENV_PY%" -c "import kokoro_onnx, soundfile" >nul 2>&1
  if not errorlevel 1 (
    echo [OK] Локальное окружение .kokoro-venv уже готово!
    goto :DONE_INSTALL
  )
  echo [!] Найден неполный .kokoro-venv — удаляю и пересоздаю...
  rmdir /s /q "%VENV_DIR%" 2>nul
)

rem 2) Locate existing uv or download portable uv locally into .kokoro-tools
set "UV_CMD="
if exist "%LOCAL_UV%" set "UV_CMD=%LOCAL_UV%"
if not defined UV_CMD (
  where uv >nul 2>&1 && set "UV_CMD=uv"
)
if not defined UV_CMD if exist "%USERPROFILE%\.local\bin\uv.exe" set "UV_CMD=%USERPROFILE%\.local\bin\uv.exe"
if not defined UV_CMD if exist "%USERPROFILE%\.cargo\bin\uv.exe" set "UV_CMD=%USERPROFILE%\.cargo\bin\uv.exe"
if not defined UV_CMD if exist "%LOCALAPPDATA%\uv\uv.exe" set "UV_CMD=%LOCALAPPDATA%\uv\uv.exe"

if not defined UV_CMD (
  echo [1/4] Скачиваю портативный uv в .kokoro-tools ...
  mkdir "%PROJ_DIR%\.kokoro-tools" 2>nul
  powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip' -OutFile '%PROJ_DIR%\.kokoro-tools\uv.zip'; Expand-Archive -Force '%PROJ_DIR%\.kokoro-tools\uv.zip' '%PROJ_DIR%\.kokoro-tools'; Remove-Item -Force '%PROJ_DIR%\.kokoro-tools\uv.zip'"
  if not exist "%LOCAL_UV%" (
    echo [Ошибка] Не удалось скачать uv. Проверьте подключение к интернету.
    pause
    exit /b 1
  )
  set "UV_CMD=%LOCAL_UV%"
)

echo [2/4] Устанавливаю изолированный Python 3.12 в .kokoro-python ...
"%UV_CMD%" python install 3.12
if errorlevel 1 (
  echo [Ошибка] Не удалось установить Python 3.12 локально.
  pause
  exit /b 1
)

echo [3/4] Создаю .kokoro-venv на базе локального Python 3.12 ...
"%UV_CMD%" venv --python 3.12 --seed "%VENV_DIR%"
if errorlevel 1 (
  echo [Ошибка] Не удалось создать .kokoro-venv.
  pause
  exit /b 1
)

echo [4/4] Устанавливаю kokoro-onnx и soundfile в .kokoro-venv ...
"%UV_CMD%" pip install --python "%VENV_PY%" kokoro-onnx soundfile
if errorlevel 1 (
  echo [Ошибка] Установка пакетов завершилась с ошибкой.
  rmdir /s /q "%VENV_DIR%" 2>nul
  pause
  exit /b 1
)

"%VENV_PY%" -c "import kokoro_onnx, soundfile; print('[OK] kokoro-onnx и soundfile готовы!')"
if errorlevel 1 (
  echo [Ошибка] Проверка импорта kokoro_onnx не пройдена.
  pause
  exit /b 1
)

:DONE_INSTALL
echo.
echo [ГОТОВО] Всё установлено локально в папку проекта:
echo   - Python 3.12: %UV_PYTHON_INSTALL_DIR%
echo   - Venv:        %VENV_DIR%
echo   - Модели:      %KOKORO_MODEL_DIR%
echo.
if /I "%~1"=="--no-pause" exit /b 0
pause

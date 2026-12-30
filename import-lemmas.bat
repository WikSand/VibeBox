@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%~1"=="" (
  echo ============================================================
  echo   VibeBox — Сборка пакета словаря (до 42 000+ лемм)
  echo ============================================================
  echo.
  echo Перетащите файл .csv / .tsv / .txt / .json прямо на этот .bat,
  echo чтобы очистить дубликаты и собрать vibebox-lemmas-pack.json.
  echo Затем загрузите его в приложении: Языки - Словарь - Импорт.
  echo.
  pause
  exit /b 0
)
node scripts/import-lemmas-pack.mjs "%~1"
pause

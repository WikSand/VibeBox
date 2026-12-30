#!/usr/bin/env bash
set -e
echo "============================================"
echo "  MarkupLab AI — Запуск ПК-приложения"
echo "============================================"
if ! command -v node >/dev/null 2>&1; then
  echo "[Ошибка] Node.js не найден. Установите Node.js 20+ с https://nodejs.org/"
  exit 1
fi
if [ ! -d "node_modules" ]; then
  echo "Установка зависимостей (первый запуск)..."
  npm install
fi
echo "Сборка и запуск окна приложения..."
npm run desktop

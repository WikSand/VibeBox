# VibeBox — локальная платформа обучения (Code + Languages + AI)

> Текущая версия: **v2.4.0** · Подробное разделение изменений между **v2.3.1** и **v2.4.0** см. в [CHANGELOG.md](./CHANGELOG.md).

Локальное десктоп- и веб-приложение для изучения веб-разработки (HTML, CSS, JavaScript, Python и пользовательские курсы), а также иностранных языков (интерактивные уроки английского A1–A2, словарь на 42 000 лемм с IndexedDB, интервальное повторение SRS и озвучка Kokoro TTS / Web Speech API) с офлайн-наставником и опциональной интеграцией **Google Gemini API**.

## Возможности

- **Два направления обучения:** «Код» (интерактивные уроки с живым превью, автопроверками DOM/CSS/JS, песочницей, тренажёрами и справочником) и «Языки» (уроки, карточки-леммы, SRS-повторение, аудирование/практика и ИИ-диалоги).
- **Гибкое рабочее пространство:** док-режим и плавающие окна с сохранением раскладки, раздельный/нижний предпросмотр, настраиваемый редактор на базе CodeMirror 6.
- **Конструктор курсов:** создание, импорт/экспорт JSON и ИИ-генерация курсов и уроков.
- **Локальность и безопасность:** прогресс и ключи в Electron защищаются через `safeStorage` и сетевой `firewall.cjs`; облачные запросы к Gemini отправляются только при явном включении пользователем.
- **Kokoro TTS + Live-обновления:** встроенное управление локальным сервером озвучки (`127.0.0.1:8880`) и система локальных/удалённых патч-обновлений для десктоп-версии.

## Архитектура проекта

Проект организован по многослойной (Layered / Feature-Sliced) архитектуре со строгой типизацией TypeScript:

```text
shared/                # Общие CJS-контракты (IPC-каналы, прокси/TTS API)
electron/              # Главный процесс Electron (безопасность, окна, Kokoro TTS, апдейтер)
  ipc/                 # Модульные IPC-обработчики по доменам (storage, files, gemini, tts, updater)
server/                # Модули Express-сервера (конфигурация окружения, createApp, маршруты gemini/tts)
server.mjs             # Точка входа веб-сервера / продакшен-раздачи
src/
  types/               # Строгие TypeScript-интерфейсы (курсы, прогресс, AI, UI, DesktopAPI)
  platform/            # Адаптер среды выполнения (electronAdapter / webAdapter за единым API)
  domain/              # Чистые доменные функции без side-effects (SRS, safeUrl, статистика, валидатор)
  content/             # Встроенные курсы, справочник, тренажёры, стартовые леммы и шаблоны
  services/            # Браузерные/платформенные сервисы (хранилище, превью, экспорт, темы, TTS, AI)
  stores/              # Zustand-сторы (navigation, progress, ai, lessonWorkspace)
  shared/              # Переиспользуемые UI-компоненты (CodeEditor, PreviewPane, workspace/*)
  features/            # Фичи по доменам (home, courses-hub, learn, language, practice, playground, reference, progress, settings, course-builder)
  app/                 # Корневая оболочка (App, AppRouter, Topbar, Statusbar, ErrorBoundary, хуки)
  styles/              # Стили с каскадными слоями (@layer base, layout, components, features, overrides)
tests/                 # Юнит-тесты на Vitest (domain, stores, shared, server)
```

## Версии

- **`v2.3.1`** (`b1a20f7`) — исходная базовая версия VibeBox / MarkupLab AI до архитектурного рефакторинга и аудита багов.
- **`v2.4.0`** — актуальная версия: переписывание на многослойную типизированную архитектуру, исправление всех найденных багов (Electron, IPC, безопасность, Kokoro TTS, UI/CSS, доменная логика), регрессионные автотесты и сквозное версионирование. Подробности в [CHANGELOG.md](./CHANGELOG.md).

## Скрипты

- `npm run dev` — запуск Vite dev-сервера (для веб-разработки).
- `npm run server` — запуск Express API-прокси (`/api/gemini/*`, `/api/tts/*`) и раздачи `dist/`.
- `npm run desktop:dev` — параллельный запуск Vite и Electron в режиме разработки.
- `npm run build` — сборка IIFE-бандла в `dist/` (совместимо с `file://` и live-патчами Electron).
- `npm run build:web` — веб-сборка с code-splitting (`VITE_CODE_SPLIT=1`).
- `npm run typecheck` — проверка типов (`tsc --noEmit`).
- `npm run test` / `npm run test:watch` — запуск тестов Vitest.
- `npm run verify` — последовательный прогон `typecheck`, `test` и `build`.
- `npm run desktop` — сборка и запуск Electron.
- `npm run dist:win` / `dist:mac` / `dist:linux` — сборка установщиков через `electron-builder`.
- `npm run patch` — сборка live-патча интерфейса в ZIP.

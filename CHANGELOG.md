# История версий (Changelog)

## [2.4.0] — 2026-12-31

Крупное обновление: переписывание проекта на многослойную архитектуру, полный аудит и исправление багов, автотесты и сквозное версионирование.

### Архитектура и типизация (`bb99104`)
- Переход на многослойную (Layered / Feature-Sliced) архитектуру (`shared/`, `electron/ipc/`, `server/routes/`, `src/{types,platform,domain,content,services,stores,shared,features,app,styles}`).
- Полная миграция фронтенда на строгий TypeScript (`.ts` / `.tsx`, `tsc --noEmit`).
- Разделение состояния на 4 Zustand-стора (`useNavigationStore`, `useProgressStore`, `useAiStore`, `useLessonWorkspaceStore`).
- Изоляция среды выполнения через единый `PlatformAdapter` (`electronAdapter` / `webAdapter`).
- Модульные IPC-обработчики Electron (`storage`, `files`, `gemini`, `tts`, `updater`) и модульные маршруты Express (`server/createApp.mjs`, `server/routes/{gemini,tts}.mjs`).
- Двойная сборка Vite (`npm run build` в IIFE для `file://` и live-патчей Electron, `npm run build:web` с code-splitting для веб-версии) и инфраструктура тестирования на Vitest.

### Аудит кодовой базы и исправление багов (`b440bcb`)
- **Electron, IPC и безопасность:** восстановлена совместимость `electron/preload.cjs` с `sandbox: true` (удалён относительный `require`), усилена проверка URL в `firewall.cjs` и `electron/main.cjs` (блокировка userinfo-обходов, поддержка `[::1]`), добавлен реальный учёт распакованных байтов и точный счётчик EOCD в `zipSafe.cjs`, закрыта подмена `baseUrl` при использовании ключа из `safeStorage` в `geminiIpc.cjs`, исправлено разрешение относительных URL, обработка редиректов и приоритет `Setup*.exe` в `updater.cjs` и `shared/updaterUtils.cjs`.
- **Kokoro TTS и скрипты:** добавлена защита от гонок запуска/остановки (`startToken`), CORS только для loopback, ограничение размера тела запроса и потокобезопасность `pipes` через `threading.Lock()` в `kokoroManager.cjs` / `scripts/kokoro-tts-server.py`, а также исправлен запуск процессов на Windows (`shell: isWin`) в `scripts/dev-desktop.mjs`.
- **Ядро, сервисы, сторы, UI и CSS:** безопасные callback-замены и экранирование в `previewBuilder.ts`, защита от ReDoS в `validatorRules.ts`, корректная остановка аудио и работа IndexedDB/CSV в `tts.ts` и `lemmaDb.ts`, валидация бэкапов в `storage.ts`, защита от гонок проверки уроков (`checkSeq`) и flush при закрытии/смене урока в сторах, восстановлен порядок 6 каскадных слоёв CSS (`@layer`), классы оболочки и тостов, изоляция истории Undo в `CodeEditor.tsx` через `docKey`, исправления конструктора курсов, настроек и языковых вкладок.
- **Регрессионные автотесты:** 42+ тестов в `tests/` (`domain`, `electron`, `server`, `shared`, `stores`).

### Версионирование и обновления
- Сквозное прокидывание `__APP_VERSION__` в веб- и десктоп-интерфейсе, `GET /api/health`, `CHANGELOG.md`, `package.json` и `package-lock.json`.
- Корректная работа встроенного апдейтера (`compareSemver` корректно распознаёт обновление с `v2.3.1` до `v2.4.0`).

---

## [2.3.1] — Исходная базовая версия (коммит `b1a20f7`)

Исходное состояние VibeBox / MarkupLab AI до архитектурного рефакторинга и полного аудита багов:
- Курсы HTML, CSS, JS, Python и английского языка A1–A2 со словарём до 42 000 лемм (IndexedDB + SRS).
- Структурированные карточки концептов в теории (`v2.3.1`) и ветки проектов в сайдбаре (`v2.3.0`).
- Поддержка Kokoro TTS, офлайн-наставника, Google Gemini API и базового локального апдейтера.

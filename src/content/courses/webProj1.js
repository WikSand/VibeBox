/**
 * Block 3 · Branch 1 — Project 1: «Карточка меня» (Lessons 22–25, 4 progressive steps).
 * Each step continues the student's real code from the previous step (`continuesFrom`).
 */
export const WEB_PROJ1_MODULE = {
  id: 'web-b3-proj1',
  track: 'PROJECT',
  title: 'Блок 3.1 · Проект 1: «Карточка меня»',
  subtitle: 'Сквозная ветка из 4 шагов: интерактивная страница-визитка с темой, вкладками и формой',
};

const P1_HTML_COMPLETE = `<main class="card-shell" data-theme="light">
  <div class="cover">
    <button id="theme-toggle" type="button" aria-label="Переключить тему">🌙 Тёмная тема</button>
  </div>

  <header class="profile-head">
    <div class="avatar" aria-hidden="true">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r="36" fill="#4f46e5" />
        <circle cx="36" cy="28" r="13" fill="#e0e7ff" />
        <path d="M14 64c4-13 14-19 22-19s18 6 22 19" fill="#c7d2fe" />
      </svg>
    </div>
    <h1>Алекс Волков</h1>
    <p class="role">Frontend-разработчик · HTML5, CSS3 &amp; JavaScript</p>
    <p class="bio">Создаю быстрые локальные веб-приложения, аккуратные интерфейсы и интерактивные сервисы.</p>
  </header>

  <nav class="tabs" aria-label="Разделы визитки">
    <button type="button" class="tab-btn active" data-tab="skills">Навыки</button>
    <button type="button" class="tab-btn" data-tab="projects">Проекты</button>
    <button type="button" class="tab-btn" data-tab="contact">Контакты</button>
  </nav>

  <section id="panel-skills" class="tab-panel active" data-panel="skills">
    <h2>Мой стек</h2>
    <ul class="skills-list">
      <li>HTML5 &amp; Семантика</li>
      <li>CSS3 · Flexbox &amp; Grid</li>
      <li>JavaScript ES6+ &amp; DOM</li>
      <li>Local-first Web APIs</li>
    </ul>
  </section>

  <section id="panel-projects" class="tab-panel" data-panel="projects">
    <h2>Учебные проекты</h2>
    <div class="mini-grid">
      <article class="mini-proj">
        <h3>Карточка меня</h3>
        <p>Интерактивная визитка с тёмной темой и вкладками.</p>
      </article>
      <article class="mini-proj">
        <h3>Маркетплейс</h3>
        <p>Каталог, поиск, фильтры и корзина с localStorage.</p>
      </article>
    </div>
  </section>

  <section id="panel-contact" class="tab-panel" data-panel="contact">
    <h2>Связаться со мной</h2>
    <div class="copy-row">
      <code id="contact-email">alex.dev@example.com</code>
      <button id="copy-btn" type="button">Копировать</button>
      <span id="copy-status" aria-live="polite"></span>
    </div>

    <form id="contact-form" class="contact-form">
      <label for="sender-name">Ваше имя</label>
      <input id="sender-name" name="name" type="text" required minlength="2" placeholder="Мария" />
      <label for="sender-email">Ваш Email</label>
      <input id="sender-email" name="email" type="email" required placeholder="maria@example.com" />
      <label for="sender-msg">Сообщение</label>
      <textarea id="sender-msg" name="message" rows="3" required minlength="5" placeholder="Расскажите о задаче…"></textarea>
      <div class="form-foot">
        <button type="submit" class="btn-send">Отправить</button>
        <span id="sent-counter">Отправлено сообщений: 0</span>
      </div>
      <p id="form-status" class="form-status" aria-live="polite"></p>
    </form>
  </section>
</main>`;

const P1_CSS_COMPLETE = `:root {
  --bg: #f1f5f9;
  --surface: #ffffff;
  --surface-2: #f8fafc;
  --text: #0f172a;
  --muted: #475569;
  --border: #e2e8f0;
  --accent: #4f46e5;
  --accent-soft: #eef2ff;
}

.card-shell[data-theme="dark"] {
  --bg: #0b0f19;
  --surface: #111827;
  --surface-2: #1e293b;
  --text: #f8fafc;
  --muted: #94a3b8;
  --border: #334155;
  --accent: #818cf8;
  --accent-soft: rgba(129, 140, 248, 0.16);
}

* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 20px 14px;
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
}

.card-shell {
  max-width: 560px;
  margin: 0 auto;
  border-radius: 20px;
  overflow: hidden;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.14);
  transition: background 0.25s ease, color 0.25s ease;
}

.cover {
  height: 112px;
  padding: 14px 16px;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  background: linear-gradient(135deg, #0f172a 0%, #4f46e5 55%, #38bdf8 100%);
}

#theme-toggle {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(15, 23, 42, 0.55);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.profile-head {
  padding: 0 24px 20px;
  text-align: center;
}
.avatar {
  width: 80px;
  height: 80px;
  margin: -40px auto 10px;
  border-radius: 50%;
  border: 4px solid var(--surface);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface);
}
.profile-head h1 { margin: 0; font-size: 24px; }
.role { margin: 4px 0 8px; font-size: 13.5px; font-weight: 700; color: var(--accent); }
.bio { margin: 0 auto; max-width: 46ch; font-size: 14px; line-height: 1.55; color: var(--muted); }

.tabs {
  display: flex;
  gap: 6px;
  padding: 0 20px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background: var(--surface-2);
}
.tab-btn {
  flex: 1;
  padding: 11px 8px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--muted);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.18s, border-color 0.18s;
}
.tab-btn.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.tab-panel {
  display: none;
  padding: 20px 24px 24px;
}
.tab-panel.active {
  display: block;
}
.tab-panel h2 { margin: 0 0 12px; font-size: 16.5px; }

.skills-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.skills-list li {
  padding: 7px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
}

.mini-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
}
.mini-proj {
  padding: 14px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.mini-proj h3 { margin: 0 0 4px; font-size: 14.5px; }
.mini-proj p { margin: 0; font-size: 13px; color: var(--muted); }

.copy-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px 12px;
  margin-bottom: 14px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.copy-row code { font-weight: 700; color: var(--accent); }
#copy-btn {
  padding: 5px 11px;
  border: 0;
  border-radius: 7px;
  background: var(--accent);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
#copy-status { font-size: 12px; color: #10b981; font-weight: 600; }

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.contact-form label { font-size: 12.5px; font-weight: 600; color: var(--muted); }
.contact-form input,
.contact-form textarea {
  width: 100%;
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-size: 13.5px;
}
.form-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 4px;
}
.btn-send {
  padding: 9px 18px;
  border: 0;
  border-radius: 9px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}
#sent-counter { font-size: 12px; color: var(--muted); }
.form-status { margin: 4px 0 0; font-size: 13px; color: #10b981; font-weight: 600; }

@media (max-width: 480px) {
  .profile-head { padding: 0 16px 16px; }
  .tab-panel { padding: 16px; }
  .form-foot { flex-direction: column; align-items: stretch; }
}`;

const P1_JS_STEP3 = `const shell = document.querySelector('.card-shell');
const themeBtn = document.querySelector('#theme-toggle');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

// 1. Тема с сохранением в localStorage
const THEME_KEY = 'vibe_card_theme';
function applyTheme(mode) {
  if (!shell) return;
  const next = mode === 'dark' ? 'dark' : 'light';
  shell.dataset.theme = next;
  if (themeBtn) {
    themeBtn.textContent = next === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема';
  }
}

try {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) applyTheme(savedTheme);
} catch {}

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = shell?.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  });
}

// 2. Переключение вкладок секций
tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
  });
});`;

const P1_JS_STEP4 = `${P1_JS_STEP3}

// 3. Копирование контакта
const copyBtn = document.querySelector('#copy-btn');
const emailEl = document.querySelector('#contact-email');
const copyStatus = document.querySelector('#copy-status');

if (copyBtn && emailEl) {
  copyBtn.addEventListener('click', async () => {
    const text = emailEl.textContent.trim();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {}
    if (copyStatus) {
      copyStatus.textContent = 'Скопировано!';
      setTimeout(() => { copyStatus.textContent = ''; }, 2000);
    }
  });
}

// 4. Валидация и отправка формы связи со счётчиком
const form = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const sentCounter = document.querySelector('#sent-counter');
let sentCount = 0;

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const message = String(data.message || '').trim();
    if (name.length < 2 || !email.includes('@') || message.length < 5) {
      if (formStatus) formStatus.textContent = 'Заполните все поля корректно.';
      return;
    }
    sentCount += 1;
    if (sentCounter) sentCounter.textContent = \`Отправлено сообщений: \${sentCount}\`;
    if (formStatus) formStatus.textContent = \`Спасибо, \${name}! Сообщение принято.\`;
    form.reset();
  });
}`;

export const WEB_PROJ1_LESSONS = [
  // Lesson 22 — Project 1 Step 1
  {
    id: 'web-b3-p1-s1',
    moduleId: 'web-b3-proj1',
    num: 22,
    track: 'PROJECT',
    projectId: 'card-me',
    projectTitle: 'Проект 1: «Карточка меня»',
    projectStep: 1,
    projectTotalSteps: 4,
    projectFilename: 'my-profile-card',
    title: 'Проект 1 (Шаг 1/4): HTML-каркас «Карточки меня»',
    duration: '15 мин',
    xp: 90,
    level: 'Проект 1 · Шаг 1',
    summary: 'Открываем первую проектную ветку! С нуля собираем семантический HTML-каркас вашей персональной страницы-визитки: шапка, аватар, вкладки разделов, навыки, проекты и форма связи.',
    theory: [
      {
        heading: 'Как работают сквозные проектные ветки',
        paragraphs: [
          'Начиная с этого урока, каждый следующий шаг **автоматически продолжит ваш собственный код** из предыдущего шага! Вы можете писать своё реальное имя, навыки и биографию — проверки смотрят на структуру и интерактив, а не на конкретные слова.',
        ],
        bullets: [
          'Корневой `<main class="card-shell" data-theme="light">` с кнопкой `#theme-toggle` в `.cover`.',
          'Шапка `<header class="profile-head">` с аватаром (SVG или `<img>`), именем `<h1>` и должностью.',
          'Панель вкладок `<nav class="tabs">` с 3 кнопками `.tab-btn` (`data-tab="skills" / "projects" / "contact"`).',
          'Три секции `.tab-panel` (`data-panel="skills" / "projects" / "contact"`), включая список навыков `<ul>`, контактный `#contact-email` + `#copy-btn` и форму `#contact-form`.',
        ],
      },
    ],
    keyTakeaways: [
      'Договорённость об ID и `data-*` атрибутах с самого Шага 1 делает добавление CSS и JS на следующих шагах кристально чистым.',
    ],
    taskIntro:
      'Соберите HTML-каркас вашей визитки в `index.html`: `<main class="card-shell">`, кнопку `#theme-toggle`, `<header>` с `<h1>`, `<nav class="tabs">` с тремя `.tab-btn[data-tab]`, три секции `.tab-panel[data-panel]`, список навыков `<ul>` (от 3 пунктов), `#copy-btn` и форму `#contact-form`.',
    hints: [
      'Смело подставляйте своё имя, стек и реальные или учебные проекты!',
      'Обязательные атрибуты для следующих шагов JS: `#theme-toggle`, `.tab-btn[data-tab]`, `.tab-panel[data-panel]`, `#contact-email`, `#copy-btn`, `#contact-form`.',
    ],
    defaultTab: 'html',
    starterHtml: `<main class="card-shell" data-theme="light">
  <div class="cover">
    <button id="theme-toggle" type="button">🌙 Тёмная тема</button>
  </div>

  <!-- 1. <header class="profile-head">: аватар (svg/img), <h1>Ваше имя</h1>, <p class="role">, <p class="bio"> -->

  <!-- 2. <nav class="tabs">: 3 кнопки .tab-btn с data-tab="skills", "projects", "contact" -->

  <!-- 3. 3 секции .tab-panel с data-panel="skills", "projects", "contact":
       - в skills: список навыков <ul> (минимум 3 <li>)
       - в projects: 2 мини-карточки <article>
       - в contact: <code id="contact-email"> + <button id="copy-btn"> + <span id="copy-status">
         и форма <form id="contact-form"> с полями name, email, message, button[type="submit"], #sent-counter, #form-status -->
</main>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 16px; color: #0f172a; }
.card-shell { max-width: 560px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 14px; padding: 18px; }`,
    starterJs: '',
    solutionHtml: P1_HTML_COMPLETE,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 16px; color: #0f172a; }
.card-shell { max-width: 560px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 14px; padding: 18px; }`,
    solutionJs: '',
    checks: [
      { id: 'p1s1-1', label: 'Есть <main class="card-shell"> с кнопкой #theme-toggle', test: ({ doc }) => Boolean(doc.querySelector('main.card-shell #theme-toggle')), hint: 'Добавьте `<main class="card-shell">` и `#theme-toggle`.' },
      { id: 'p1s1-2', label: 'В <header> указано имя в <h1> и есть аватар (<svg> или <img>)', test: ({ doc }) => Boolean(doc.querySelector('header h1') && doc.querySelector('header svg, header img')), hint: 'Добавьте `<h1>` и `<svg>`/`<img>` в `<header>`.' },
      { id: 'p1s1-3', label: 'Есть 3 кнопки вкладок .tab-btn[data-tab] и 3 секции .tab-panel[data-panel]', test: ({ doc }) => doc.querySelectorAll('.tab-btn[data-tab]').length >= 3 && doc.querySelectorAll('.tab-panel[data-panel]').length >= 3, hint: 'Создайте по 3 кнопки и панели для `skills`, `projects` и `contact`.' },
      { id: 'p1s1-4', label: 'В карточке есть список навыков <ul> (минимум 3 <li>)', type: 'count', selector: '.card-shell ul li', min: 3, hint: 'Добавьте `<ul>` минимум с 3 навыками.' },
      { id: 'p1s1-5', label: 'Есть контакт #contact-email, кнопка #copy-btn и форма #contact-form', test: ({ doc }) => Boolean(doc.querySelector('#contact-email') && doc.querySelector('#copy-btn') && doc.querySelector('form#contact-form input[type="email"]') && doc.querySelector('form#contact-form textarea') && doc.querySelector('form#contact-form button[type="submit"]')), hint: 'Проверьте наличие `#contact-email`, `#copy-btn` и формы `#contact-form` с email, textarea и submit.' },
    ],
  },

  // Lesson 23 — Project 1 Step 2
  {
    id: 'web-b3-p1-s2',
    moduleId: 'web-b3-proj1',
    num: 23,
    track: 'PROJECT',
    projectId: 'card-me',
    projectTitle: 'Проект 1: «Карточка меня»',
    projectStep: 2,
    projectTotalSteps: 4,
    continuesFrom: 'web-b3-p1-s1',
    projectFilename: 'my-profile-card',
    title: 'Проект 1 (Шаг 2/4): CSS-стиль, темы :root и адаптив',
    duration: '15 мин',
    xp: 95,
    level: 'Проект 1 · Шаг 2',
    summary: 'Продолжаем ваш HTML из Шага 1! Оформляем визитку на уровне портфолио: градиентная обложка, `:root` + `[data-theme="dark"]`, скрытие неактивных `.tab-panel`, Flexbox/Grid и `@media`.',
    theory: [
      {
        heading: 'Дизайн визитки на переменных',
        bullets: [
          'Объявите палитру в `:root` (`--surface`, `--text`, `--accent`) и тёмную тему в `.card-shell[data-theme="dark"]`.',
          'Скройте неактивные панели вкладок: `.tab-panel { display: none; }` и `.tab-panel.active { display: block; }`.',
          'Для обложки `.cover` используйте `linear-gradient(...)`, а для карточек проектов — CSS Grid.',
        ],
      },
    ],
    keyTakeaways: [
      'Благодаря CSS-переменным смена `data-theme="dark"` на шаге 3 перекрасит всю визитку одной строкой JS.',
    ],
    taskIntro:
      'Оформите вашу визитку в **style.css**: объявите переменные в `:root` и переопределите их для `[data-theme="dark"]`, задайте градиентную обложку `.cover`, flex-панель вкладок `.tabs`, показ только `.tab-panel.active` и мобильный `@media`.',
    hints: [
      'Скройте неактивные вкладки: `.tab-panel { display: none; } .tab-panel.active { display: block; }`.',
      'Для обложки `.cover`: `background: linear-gradient(135deg, #0f172a, #4f46e5, #38bdf8);`.',
      'Добавьте `@media (max-width: 480px) { ... }` для аккуратных отступов на телефоне.',
    ],
    defaultTab: 'css',
    starterHtml: P1_HTML_COMPLETE,
    starterCss: `:root {
  /* Объявите --bg, --surface, --text, --accent */
}
/* Добавьте .card-shell[data-theme="dark"] с тёмными переменными */

* { box-sizing: border-box; }
.card-shell { max-width: 560px; margin: 0 auto; border-radius: 20px; overflow: hidden; }
.cover { height: 110px; padding: 14px; /* linear-gradient */ }
.tabs { /* display: flex */ }
.tab-panel { /* скрыть по умолчанию, показывать с .active */ }
`,
    starterJs: '',
    solutionHtml: P1_HTML_COMPLETE,
    solutionCss: P1_CSS_COMPLETE,
    solutionJs: '',
    checks: [
      { id: 'p1s2-1', label: 'В :root объявлены CSS-переменные и есть тема [data-theme="dark"]', test: ({ cleanCss }) => /:root\s*\{[^}]*--[a-z-]+/i.test(cleanCss) && /data-theme\s*=\s*["']dark["']/i.test(cleanCss), hint: 'Объявите переменные в `:root` и переопределите их в `[data-theme="dark"]`.' },
      { id: 'p1s2-2', label: 'Обложка .cover оформлена градиентом (linear-gradient)', type: 'cssRegex', regex: /\.cover\s*\{[^}]*linear-gradient\(/i, hint: 'Задайте `linear-gradient(...)` в `.cover`.' },
      { id: 'p1s2-3', label: 'Панель вкладок .tabs выстроена через Flexbox', type: 'computed', selector: '.tabs', prop: 'display', equals: 'flex', hint: 'Добавьте `display: flex;` в `.tabs`.' },
      { id: 'p1s2-4', label: 'Неактивные секции .tab-panel скрыты, а .tab-panel.active видна', test: ({ doc, win }) => {
        const active = doc.querySelector('.tab-panel.active');
        const hidden = doc.querySelector('.tab-panel:not(.active)');
        return Boolean(active && hidden && win.getComputedStyle(active).display !== 'none' && win.getComputedStyle(hidden).display === 'none');
      }, hint: 'Напишите `.tab-panel { display: none; }` и `.tab-panel.active { display: block; }`.' },
      { id: 'p1s2-5', label: 'Добавлен адаптивный медиа-запрос @media', type: 'cssRegex', regex: /@media\s*\([^)]*width/i, hint: 'Добавьте `@media (max-width: 480px) { ... }`.' },
    ],
  },

  // Lesson 24 — Project 1 Step 3
  {
    id: 'web-b3-p1-s3',
    moduleId: 'web-b3-proj1',
    num: 24,
    track: 'PROJECT',
    projectId: 'card-me',
    projectTitle: 'Проект 1: «Карточка меня»',
    projectStep: 3,
    projectTotalSteps: 4,
    continuesFrom: 'web-b3-p1-s2',
    projectFilename: 'my-profile-card',
    title: 'Проект 1 (Шаг 3/4): JS — переключение темы и вкладок',
    duration: '14 мин',
    xp: 100,
    level: 'Проект 1 · Шаг 3',
    summary: 'Оживляем вашу стилизованную визитку! Подключаем переключатель светлой/тёмной темы с сохранением в `localStorage` и интерактивные вкладки «Навыки / Проекты / Контакты».',
    theory: [
      {
        heading: 'Две функции в script.js',
        bullets: [
          '**Тема:** при клике по `#theme-toggle` меняем `shell.dataset.theme` между `"light"` и `"dark"`, обновляем текст кнопки и сохраняем в `localStorage`. При загрузке читаем сохранённую тему.',
          '**Вкладки:** по клику на любую `.tab-btn` читаем `btn.dataset.tab`, включаем класс `active` только на нажатой кнопке и на соответствующей `.tab-panel[data-panel="..."]`.',
        ],
      },
    ],
    keyTakeaways: [
      'Связка `dataset` + `classList.toggle("active", cond)` позволяет реализовать вкладки за 7 строк кода.',
    ],
    taskIntro:
      'В **script.js** оживите вашу визитку: 1) кнопка `#theme-toggle` должна переключать `data-theme` на `.card-shell` и сохранять выбор в `localStorage`; 2) кнопки `.tab-btn` должны переключать активную вкладку и видимую секцию `.tab-panel`.',
    hints: [
      '`shell.dataset.theme = shell.dataset.theme === "dark" ? "light" : "dark";`',
      '`tabPanels.forEach(p => p.classList.toggle("active", p.dataset.panel === target));`',
    ],
    defaultTab: 'js',
    starterHtml: P1_HTML_COMPLETE,
    starterCss: P1_CSS_COMPLETE,
    starterJs: `const shell = document.querySelector('.card-shell');
const themeBtn = document.querySelector('#theme-toggle');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

// 1. Восстановление и переключение темы (localStorage + shell.dataset.theme)
// 2. Переключение вкладок по клику на .tab-btn
`,
    solutionHtml: P1_HTML_COMPLETE,
    solutionCss: P1_CSS_COMPLETE,
    solutionJs: P1_JS_STEP3,
    checks: [
      { id: 'p1s3-1', label: 'Клик по #theme-toggle переключает data-theme на .card-shell', test: ({ doc }) => {
        const sh = doc.querySelector('.card-shell');
        const btn = doc.querySelector('#theme-toggle');
        if (!sh || !btn) return false;
        const t1 = sh.dataset.theme || 'light';
        btn.click();
        const t2 = sh.dataset.theme;
        return t2 && t2 !== t1;
      }, hint: 'В обработчике `#theme-toggle` меняйте `shell.dataset.theme` между `"light"` и `"dark"`.' },
      { id: 'p1s3-2', label: 'Выбранная тема сохраняется в localStorage', test: ({ cleanJs }) => /localStorage\.setItem/.test(cleanJs) && /localStorage\.getItem/.test(cleanJs), hint: 'Сохраняйте тему через `localStorage.setItem` и читайте при загрузке через `localStorage.getItem`.' },
      { id: 'p1s3-3', label: 'Клик по вкладке «Контакты» открывает панель data-panel="contact"', test: ({ doc, win }) => {
        const btn = doc.querySelector('.tab-btn[data-tab="contact"]');
        const panel = doc.querySelector('.tab-panel[data-panel="contact"]');
        const skills = doc.querySelector('.tab-panel[data-panel="skills"]');
        if (!btn || !panel || !skills) return false;
        btn.click();
        return panel.classList.contains('active') && win.getComputedStyle(panel).display !== 'none' && !skills.classList.contains('active');
      }, hint: 'По клику на `.tab-btn` обновляйте класс `active` на кнопках и панелях.' },
    ],
  },

  // Lesson 25 — Project 1 Step 4 (FINAL)
  {
    id: 'web-b3-p1-s4',
    moduleId: 'web-b3-proj1',
    num: 25,
    track: 'PROJECT',
    projectId: 'card-me',
    projectTitle: 'Проект 1: «Карточка меня»',
    projectStep: 4,
    projectTotalSteps: 4,
    continuesFrom: 'web-b3-p1-s3',
    isProjectFinal: true,
    projectFilename: 'my-profile-card',
    title: 'Проект 1 (Финал 4/4): Копирование, форма связи и экспорт',
    duration: '15 мин',
    xp: 140,
    level: 'Проект 1 · Финал',
    summary: 'Завершаем первый проект! Добавляем копирование почты с уведомлением, валидацию и отправку формы со счётчиком сообщений — и скачиваем готовую «Карточку меня» на ПК.',
    theory: [
      {
        heading: 'Финальные штрихи визитки',
        bullets: [
          'Клик по `#copy-btn` копирует текст `#contact-email` через `navigator.clipboard.writeText(...)` (в `try/catch`) и показывает уведомление в `#copy-status`.',
          'Событие `submit` на `#contact-form` вызывает `e.preventDefault()`, проверяет данные, увеличивает счётчик `#sent-counter`, выводит благодарность в `#form-status` и очищает форму (`form.reset()`).',
          'После прохождения проверок нажмите **«Скачать .html»** или **«В папку»** в шапке урока — первый проект у вас на руках!',
        ],
      },
    ],
    keyTakeaways: [
      'Проект 1 («Карточка меня») готов! Следующий урок откроет новую чистую ветку — Проект 2 («Сайт-маркетплейс»).',
    ],
    taskIntro:
      'Дополните **script.js** вашей визитки: 1) при клике на `#copy-btn` выводите подтверждение копирования в `#copy-status`; 2) при отправке `#contact-form` перехватывайте `submit` (`preventDefault`), обновляйте `#sent-counter` и `#form-status` и очищайте форму.',
    hints: [
      'В обработчике `#copy-btn`: оберните `navigator.clipboard?.writeText(text)` в `try/catch`, а затем установите `copyStatus.textContent = "Скопировано!"`.',
      'В `submit`: `e.preventDefault(); sentCount += 1; sentCounter.textContent = \`Отправлено сообщений: \${sentCount}\`; formStatus.textContent = "Сообщение отправлено!"; form.reset();`.',
    ],
    defaultTab: 'js',
    starterHtml: P1_HTML_COMPLETE,
    starterCss: P1_CSS_COMPLETE,
    starterJs: `${P1_JS_STEP3}

// 3. Добавьте копирование #contact-email по клику на #copy-btn (вывод в #copy-status)
// 4. Добавьте обработчик submit для #contact-form (preventDefault, #sent-counter, #form-status, form.reset)
`,
    solutionHtml: P1_HTML_COMPLETE,
    solutionCss: P1_CSS_COMPLETE,
    solutionJs: P1_JS_STEP4,
    checks: [
      { id: 'p1s4-1', label: 'Клик по #copy-btn показывает уведомление в #copy-status', test: ({ doc }) => {
        const btn = doc.querySelector('#copy-btn');
        const st = doc.querySelector('#copy-status');
        if (!btn || !st) return false;
        btn.click();
        return st.textContent.trim().length >= 3;
      }, hint: 'Запишите текст подтверждения (например, «Скопировано!») в `#copy-status`.' },
      { id: 'p1s4-2', label: 'Отправка #contact-form обновляет #sent-counter и #form-status и очищает форму', test: ({ doc, win }) => {
        const form = doc.querySelector('#contact-form');
        const nameEl = form?.querySelector('[name="name"]');
        const mailEl = form?.querySelector('[name="email"]');
        const msgEl = form?.querySelector('[name="message"]');
        const cntEl = doc.querySelector('#sent-counter');
        const stEl = doc.querySelector('#form-status');
        if (!form || !nameEl || !mailEl || !msgEl || !cntEl || !stEl) return false;
        nameEl.value = 'Анна';
        mailEl.value = 'anna@example.com';
        msgEl.value = 'Привет! Отличная визитка.';
        form.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        return cntEl.textContent.includes('1') && stEl.textContent.trim().length >= 4 && msgEl.value === '';
      }, hint: 'Увеличьте счётчик в `#sent-counter`, напишите статус в `#form-status` и вызовите `form.reset()`.' },
      { id: 'p1s4-3', label: 'Переключение темы и вкладок из Шага 3 продолжает работать', test: ({ doc }) => {
        const btn = doc.querySelector('.tab-btn[data-tab="projects"]');
        const panel = doc.querySelector('.tab-panel[data-panel="projects"]');
        if (!btn || !panel) return false;
        btn.click();
        return panel.classList.contains('active');
      }, hint: 'Сохраните код переключения темы и вкладок из предыдущего шага.' },
    ],
  },
];

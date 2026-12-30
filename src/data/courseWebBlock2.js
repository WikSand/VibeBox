/**
 * Block 2 of the unified Full-Stack Web Course (HTML5 + CSS3 + JavaScript):
 * 12 focused syntax micro-practice lessons (Lessons 10–21) with automated checks.
 */
export const WEB_BLOCK2_MODULES = [
  {
    id: 'web-b2-html',
    track: 'SYNTAX',
    title: 'Блок 2.1 · Практика синтаксиса: HTML5',
    subtitle: 'Семантические блоки, ссылки, доступные формы и валидация',
  },
  {
    id: 'web-b2-css',
    track: 'SYNTAX',
    title: 'Блок 2.2 · Практика синтаксиса: CSS3',
    subtitle: 'Селекторы, Box Model, Flexbox, Grid, @media, переменные и анимации',
  },
  {
    id: 'web-b2-js',
    track: 'SYNTAX',
    title: 'Блок 2.3 · Практика синтаксиса: JavaScript',
    subtitle: 'Условия, циклы, массивы, DOM, делегирование, localStorage и таймеры',
  },
];

export const WEB_BLOCK2_LESSONS = [
  // ==================== LESSON 10: HTML Семантический блок и ссылки ====================
  {
    id: 'web-b2-html-semantic',
    moduleId: 'web-b2-html',
    num: 10,
    track: 'SYNTAX',
    title: 'HTML: Семантический блок, figure и ссылки',
    duration: '10 мин',
    xp: 70,
    level: 'Блок 2 · Синтаксис',
    summary: 'Отрабатываем базовый синтаксис HTML5 на компактном блоке: `<article>`, `<header>`, `<figure>` + `<figcaption>`, якорная и безопасная внешняя ссылка.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "<article> + <header> + <figure> + <a href>",
            "tag": "HTML5",
            "subtitle": "Семантическая карточка с иллюстрацией и ссылками",
            "what": "Связка тегов для самостоятельного контентного блока (карточка статьи, заметки, товара) со встроенной иллюстрацией и безопасными ссылками.",
            "syntax": "<article>\n  <header><h2>Заголовок</h2></header>\n  <figure>\n    <svg ...>...</svg>\n    <figcaption>Подпись</figcaption>\n  </figure>\n  <a href=\"#notes\">Якорь</a>\n  <a href=\"https://...\" target=\"_blank\" rel=\"noopener noreferrer\">Внешняя</a>\n</article>",
            "where": [
              "`<article>` — любая карточка, которую можно перенести на другую страницу без потери смысла.",
              "`<figure>` + `<figcaption>` — когда у картинки, графика или `<svg>` есть текстовая подпись.",
              "`href=\"#id\"` — быстрая прокрутка к секции; `target=\"_blank\" rel=\"noopener noreferrer\"` — безопасный переход на внешний ресурс."
            ],
            "usage": {
              "lang": "html",
              "code": "<article>\n  <header><h2>Заметка</h2></header>\n  <a href=\"#notes\">К деталям</a>\n</article>\n<section id=\"notes\">Детали заметки</section>",
              "note": "Атрибут `id=\"notes\"` на целевой секции должен точно совпадать со значением после `#` в `href=\"#notes\"`."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Соблюдайте вложенность семантических тегов — стили уже подстроятся под правильную структуру.',
      'У `<img>` всегда заполняйте `alt`, а у внешних `target="_blank"` — `rel="noopener noreferrer"`.',
    ],
    taskIntro:
      'Соберите внутри `index.html` семантическую мини-карточку заметки: `<article>` с `<header>` (`<h2>`), блок `<figure>` со встроенным `<svg>` (или `<img>` с `alt`) и подписью `<figcaption>`, а также две ссылки — якорную (`href="#notes"`) к элементу с `id="notes"` и внешнюю (`https://...`) с `target="_blank"` и `rel="noopener noreferrer"`.',
    bonusChallenge: 'Добавьте дату публикации через `<time datetime="2026-12-16">` внутри `<header>`.',
    hints: [
      'Оберните весь блок в `<article class="note-card">...</article>`.',
      'Внутри `<figure>` разместите `<svg width="100" height="44">...</svg>` и `<figcaption>Схема</figcaption>`.',
      'Не забудьте создать `<section id="notes">` (или `<p id="notes">`) для якорной ссылки.',
    ],
    defaultTab: 'html',
    starterHtml: `<!-- Соберите семантическую карточку <article> здесь -->
<div class="wrap">
  
</div>`,
    starterCss: `* { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; color: #0f172a; background: #f8fafc; padding: 16px; }
article { max-width: 480px; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; }
header h2 { margin: 0 0 6px; font-size: 20px; }
figure { margin: 14px 0; padding: 12px; background: #f1f5f9; border-radius: 10px; text-align: center; }
figcaption { margin-top: 6px; font-size: 12.5px; color: #475569; }
.links { display: flex; gap: 14px; margin-top: 12px; }
a { color: #4f46e5; font-weight: 600; text-decoration: none; }
a:hover { text-decoration: underline; }
#notes { margin-top: 18px; padding: 12px; border-radius: 10px; background: #eef2ff; font-size: 13.5px; }`,
    starterJs: '',
    solutionHtml: `<div class="wrap">
  <article>
    <header>
      <h2>Семантический веб</h2>
      <time datetime="2026-12-16">16 декабря 2026</time>
    </header>
    <figure>
      <svg width="160" height="54" viewBox="0 0 160 54" role="img" aria-label="Иллюстрация HTML5">
        <rect width="160" height="54" rx="10" fill="#1e293b" />
        <circle cx="34" cy="27" r="14" fill="#f97316" />
        <rect x="60" y="18" width="80" height="8" rx="4" fill="#38bdf8" />
        <rect x="60" y="31" width="54" height="6" rx="3" fill="#94a3b8" />
      </svg>
      <figcaption>Векторный блок внутри &lt;figure&gt;</figcaption>
    </figure>
    <div class="links">
      <a href="#notes">К заметкам ↓</a>
      <a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Документация MDN ↗</a>
    </div>
  </article>
  <section id="notes">
    <strong>Заметки:</strong> якорная ссылка ведёт прямо к этому разделу.
  </section>
</div>`,
    solutionCss: `* { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; color: #0f172a; background: #f8fafc; padding: 16px; }
article { max-width: 480px; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; }
header h2 { margin: 0 0 6px; font-size: 20px; }
figure { margin: 14px 0; padding: 12px; background: #f1f5f9; border-radius: 10px; text-align: center; }
figcaption { margin-top: 6px; font-size: 12.5px; color: #475569; }
.links { display: flex; gap: 14px; margin-top: 12px; }
a { color: #4f46e5; font-weight: 600; text-decoration: none; }
a:hover { text-decoration: underline; }
#notes { margin-top: 18px; padding: 12px; border-radius: 10px; background: #eef2ff; font-size: 13.5px; }`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'Есть <article> с вложенным <header> и заголовком <h2>', type: 'text', selector: 'article header h2', minLen: 2, hint: 'Добавьте `<article><header><h2>Заголовок</h2></header>...</article>`.' },
      { id: 'c2', label: 'Внутри <article> есть <figure> с подписью <figcaption>', type: 'text', selector: 'article figure figcaption', minLen: 2, hint: 'Добавьте `<figure>...<figcaption>Подпись</figcaption></figure>`.' },
      { id: 'c3', label: 'Есть якорная ссылка href="#notes" и целевой элемент #notes', test: ({ doc }) => Boolean(doc.querySelector('a[href="#notes"]') && doc.getElementById('notes')), hint: 'Создайте `<a href="#notes">` и элемент с `id="notes"`.' },
      { id: 'c4', label: 'Есть внешняя ссылка https:// с target="_blank" и rel="noopener..."', test: ({ doc }) => {
        const a = doc.querySelector('a[href^="https://"][target="_blank"]');
        return Boolean(a && /noopener/i.test(a.getAttribute('rel') || ''));
      }, hint: 'Добавьте `<a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">MDN</a>`.' },
    ],
    quiz: [
      { q: 'Зачем нужен тег `<figure>` вокруг картинки и подписи?', options: ['Чтобы центрировать картинку', 'Чтобы семантически связать медиа и его подпись `<figcaption>`', 'Чтобы ускорить загрузку'], answer: 1, explanation: '`<figure>` + `<figcaption>` официально связывают иллюстрацию и пояснение к ней.' },
      { q: 'Какой атрибут защищает страницу при `target="_blank"`?', options: ['rel="noopener noreferrer"', 'sandbox="true"', 'secure="on"'], answer: 0, explanation: '`noopener noreferrer` закрывает доступ новой вкладке к `window.opener`.' },
    ],
  },

  // ==================== LESSON 11: HTML Доступная форма с валидацией ====================
  {
    id: 'web-b2-html-form',
    moduleId: 'web-b2-html',
    num: 11,
    track: 'SYNTAX',
    title: 'HTML: Доступная форма с валидацией',
    duration: '12 мин',
    xp: 75,
    level: 'Блок 2 · Синтаксис',
    summary: 'Собираем доступную форму заявки: связанные `<label for>`, поля `email`, `select`, `textarea`, HTML5-атрибуты `required` и `minlength` и кнопку `type="submit"`.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "<form>, <label for>, <select>, <textarea>, required",
            "tag": "HTML5",
            "subtitle": "Доступная форма с нативной проверкой браузера",
            "what": "Форма собирает структурированный ввод пользователя и сама блокирует отправку, если нарушены `type=\"email\"`, `required` или `minlength`.",
            "syntax": "<form>\n  <label for=\"email\">Email</label>\n  <input id=\"email\" name=\"email\" type=\"email\" required />\n  <label for=\"topic\">Тема</label>\n  <select id=\"topic\" name=\"topic\"><option value=\"a\">Вариант</option></select>\n  <label for=\"msg\">Текст</label>\n  <textarea id=\"msg\" name=\"message\" minlength=\"10\" required></textarea>\n  <button type=\"submit\">Отправить</button>\n</form>",
            "where": [
              "Формы заявок, обратной связи, регистрации, оформления заказов.",
              "Связь `for=\"id\"` нужна, чтобы клик по подписи переводил фокус в поле и был понятен скринридерам."
            ],
            "usage": {
              "lang": "html",
              "code": "<label for=\"mail\">Почта</label>\n<input id=\"mail\" name=\"email\" type=\"email\" required placeholder=\"you@site.ru\" />",
              "note": "Всегда задавайте `name` каждому полю — по нему JavaScript потом соберёт данные через `FormData`."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Проверьте валидацию прямо в превью — попробуйте нажать «Отправить» с пустым полем!',
      'Кнопка отправки внутри `<form>` должна иметь `type="submit"`.',
    ],
    taskIntro:
      'Сверстайте внутри `<form class="order-form">` форму обратной связи: 1) `<label for="email">` + `<input id="email" name="email" type="email" required>`; 2) `<label for="topic">` + `<select id="topic" name="topic">` (минимум 3 `<option>`); 3) `<label for="msg">` + `<textarea id="msg" name="message" required minlength="10">`; 4) `<button type="submit">`.',
    bonusChallenge: 'Оберните поля в `<fieldset>` с `<legend>Новая заявка</legend>`.',
    hints: [
      'Свяжите все 3 подписи `<label for="...">` с `id` соответствующих полей.',
      'Для `<select>` добавьте минимум 3 тега `<option value="...">...</option>`.',
      'На `<textarea>` укажите оба атрибута: `required` и `minlength="10"`.',
    ],
    defaultTab: 'html',
    starterHtml: `<form class="order-form">
  <h2>Заявка на консультацию</h2>
  <!-- Добавьте поля формы с label, email, select, textarea и button[type="submit"] -->
</form>`,
    starterCss: `* { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 16px; }
.order-form { max-width: 420px; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
h2 { margin: 0 0 4px; font-size: 19px; color: #0f172a; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input, select, textarea { width: 100%; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; font-size: 14px; }
input:focus, select:focus, textarea:focus { outline: 2px solid #6366f1; border-color: #4f46e5; }
button { margin-top: 4px; padding: 10px 16px; border: 0; border-radius: 9px; background: #4f46e5; color: #fff; font-weight: 700; cursor: pointer; }`,
    starterJs: '',
    solutionHtml: `<form class="order-form">
  <h2>Заявка на консультацию</h2>

  <label for="email">Ваш Email</label>
  <input id="email" name="email" type="email" required placeholder="dev@example.com" />

  <label for="topic">Тема обращения</label>
  <select id="topic" name="topic" required>
    <option value="">Выберите тему…</option>
    <option value="layout">Вёрстка HTML/CSS</option>
    <option value="js">JavaScript и DOM</option>
    <option value="project">Помощь с проектом</option>
  </select>

  <label for="msg">Комментарий</label>
  <textarea id="msg" name="message" rows="3" required minlength="10" placeholder="Минимум 10 символов…"></textarea>

  <button type="submit">Отправить заявку</button>
</form>`,
    solutionCss: `* { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 16px; }
.order-form { max-width: 420px; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
h2 { margin: 0 0 4px; font-size: 19px; color: #0f172a; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input, select, textarea { width: 100%; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; font-size: 14px; }
input:focus, select:focus, textarea:focus { outline: 2px solid #6366f1; border-color: #4f46e5; }
button { margin-top: 4px; padding: 10px 16px; border: 0; border-radius: 9px; background: #4f46e5; color: #fff; font-weight: 700; cursor: pointer; }`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'Есть обязательное поле email (input[type="email"][required])', type: 'exists', selector: 'form input[type="email"][required]', hint: 'Добавьте `<input id="email" name="email" type="email" required>`.' },
      { id: 'c2', label: 'Есть список <select> с минимум 3 вариантами <option>', type: 'count', selector: 'form select option', min: 3, hint: 'Добавьте `<select>` с тремя `<option>`.' },
      { id: 'c3', label: 'Есть <textarea> с required и minlength', type: 'exists', selector: 'form textarea[required][minlength]', hint: 'Укажите `required minlength="10"` на `<textarea>`.' },
      { id: 'c4', label: 'Минимум 3 элемента <label for="..."> связаны с полями по id', test: ({ doc }) => Array.from(doc.querySelectorAll('label[for]')).filter((l) => l.getAttribute('for') && doc.getElementById(l.getAttribute('for'))).length >= 3, hint: 'Свяжите `email`, `select` и `textarea` через `<label for="...">`.' },
      { id: 'c5', label: 'Есть кнопка отправки <button type="submit">', type: 'exists', selector: 'form button[type="submit"]', hint: 'Добавьте `<button type="submit">Отправить</button>`.' },
    ],
    quiz: [
      { q: 'Зачем полю формы атрибут `name`?', options: ['Только для CSS', 'Под этим ключом данные попадут в `FormData` и при отправке формы', 'Для отображения подсказки'], answer: 1, explanation: 'Без `name` поле не включается в отправляемые данные формы.' },
      { q: 'Какой тег задаёт заголовок для `<fieldset>`?', options: ['<legend>', '<caption>', '<label>'], answer: 0, explanation: '`<legend>` всегда идёт первым дочерним тегом `<fieldset>`.' },
    ],
  },

  // ==================== LESSON 12: CSS Селекторы, псевдоклассы и псевдоэлементы ====================
  {
    id: 'web-b2-css-selectors',
    moduleId: 'web-b2-css',
    num: 12,
    track: 'SYNTAX',
    title: 'CSS: Селекторы, комбинаторы, :nth-child и ::before',
    duration: '12 мин',
    xp: 75,
    level: 'Блок 2 · Синтаксис',
    summary: 'Точечно стилизуем элементы без правок HTML: прямой потомок `>`, следующий сосед `+`, зебра `:nth-child(even)`, наведение `:hover` и иконка через `::before`.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "A > B, A + B, :nth-child(even), ::before, :hover",
            "tag": "CSS3",
            "subtitle": "Точечная стилизация без лишних классов в HTML",
            "what": "Комбинаторы и псевдо-селекторы позволяют оформлять конкретные элементы по их положению в дереве и состоянию курсора.",
            "syntax": "h2 + p { font-weight: 700; }               /* первый p после h2 */\n.tasks > li { padding: 9px 12px; }         /* прямые дети .tasks */\n.tasks > li:nth-child(even) { ... }        /* чётные строки */\n.tasks > li::before { content: \"✓ \"; }     /* маркер до текста */\n.action:hover { background: #3730a3; }     /* при наведении */",
            "where": [
              "`h2 + p` — выделить лид-абзац сразу под заголовком.",
              "`:nth-child(even)` — полосатая «зебра» в списках и таблицах.",
              "`::before` — декоративные иконки и галочки без добавления лишних `<span>` в HTML."
            ],
            "usage": {
              "lang": "css",
              "code": ".tasks > li::before {\n  content: \"✓ \";\n  color: #10b981;\n  font-weight: 700;\n}",
              "note": "Обязательно укажите `content` внутри `::before`, иначе псевдоэлемент не отрендерится."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Сильные селекторы позволяют оформлять чистый HTML без добавления десятков лишних классов.',
      'Не забывайте `content` внутри `::before` / `::after`.',
    ],
    taskIntro:
      'На вкладке **style.css** напишите 5 правил (не меняя HTML): 1) `h2 + p` сделайте жирным (`font-weight: 700`); 2) `.tasks > li` задайте внутренний отступ `padding`; 3) `.tasks > li:nth-child(even)` задайте светлый фон; 4) `.tasks > li::before` вставьте галочку через `content`; 5) `.action:hover` измените фон кнопки при наведении.',
    bonusChallenge: 'Стилизуйте только внешнюю ссылку через `a[href^="https://"]`.',
    hints: [
      '`h2 + p { font-weight: 700; }` выделит только первый абзац.',
      '`.tasks > li:nth-child(even) { background: #eef2ff; }`.',
      '`.tasks > li::before { content: "✓ "; color: #10b981; font-weight: 700; }`.',
    ],
    defaultTab: 'css',
    starterHtml: `<section class="panel">
  <h2>План на сегодня</h2>
  <p>Этот первый абзац сразу после h2 станет лидом (жирным).</p>
  <p>А второй абзац останется обычным текстом.</p>

  <ul class="tasks">
    <li>Повторить комбинаторы CSS</li>
    <li>Сделать зебру через :nth-child</li>
    <li>Добавить галочку в ::before</li>
    <li>Настроить :hover для кнопки</li>
  </ul>

  <button class="action" type="button">Готово</button>
</section>`,
    starterCss: `.panel { max-width: 440px; padding: 18px; border: 1px solid #cbd5e1; border-radius: 12px; background: #fff; font-family: system-ui, sans-serif; }
.tasks { list-style: none; padding: 0; margin: 14px 0; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
.action { padding: 9px 16px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; transition: background 0.2s; }

/* 1. h2 + p */

/* 2. .tasks > li */

/* 3. .tasks > li:nth-child(even) */

/* 4. .tasks > li::before */

/* 5. .action:hover */
`,
    starterJs: '',
    solutionHtml: `<section class="panel">
  <h2>План на сегодня</h2>
  <p>Этот первый абзац сразу после h2 станет лидом (жирным).</p>
  <p>А второй абзац останется обычным текстом.</p>

  <ul class="tasks">
    <li>Повторить комбинаторы CSS</li>
    <li>Сделать зебру через :nth-child</li>
    <li>Добавить галочку в ::before</li>
    <li>Настроить :hover для кнопки</li>
  </ul>

  <button class="action" type="button">Готово</button>
</section>`,
    solutionCss: `.panel { max-width: 440px; padding: 18px; border: 1px solid #cbd5e1; border-radius: 12px; background: #fff; font-family: system-ui, sans-serif; }
.tasks { list-style: none; padding: 0; margin: 14px 0; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
.action { padding: 9px 16px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; transition: background 0.2s; }

h2 + p {
  font-weight: 700;
  color: #0f172a;
}
.tasks > li {
  padding: 9px 12px;
}
.tasks > li:nth-child(even) {
  background-color: #eef2ff;
}
.tasks > li::before {
  content: "✓ ";
  color: #10b981;
  font-weight: 700;
}
.action:hover {
  background-color: #3730a3;
}`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'h2 + p делает только первый абзац жирным', test: ({ doc, win, cleanCss }) => {
        const ps = doc.querySelectorAll('.panel p');
        if (ps.length < 2) return false;
        return /h2\s*\+\s*p/i.test(cleanCss) && parseInt(win.getComputedStyle(ps[0]).fontWeight, 10) >= 600 && parseInt(win.getComputedStyle(ps[1]).fontWeight, 10) < 600;
      }, hint: 'Напишите `h2 + p { font-weight: 700; }`.' },
      { id: 'c2', label: 'Для .tasks > li задан padding (от 6px)', test: ({ doc, win, cleanCss }) => {
        const li = doc.querySelector('.tasks > li');
        return Boolean(li && /\.tasks\s*>\s*li/.test(cleanCss) && parseFloat(win.getComputedStyle(li).paddingTop) >= 6);
      }, hint: 'Добавьте `.tasks > li { padding: 9px 12px; }`.' },
      { id: 'c3', label: 'Чётные пункты выделены фоном через :nth-child(even)', test: ({ doc, win, cleanCss }) => {
        const lis = doc.querySelectorAll('.tasks > li');
        if (lis.length < 2) return false;
        return /:nth-child\(\s*(even|2n)\s*\)/i.test(cleanCss) && win.getComputedStyle(lis[1]).backgroundColor !== win.getComputedStyle(lis[0]).backgroundColor;
      }, hint: 'Добавьте `.tasks > li:nth-child(even) { background: #eef2ff; }`.' },
      { id: 'c4', label: 'Добавлен ::before со свойством content', type: 'cssRegex', regex: /::before\s*\{[^}]*content\s*:/i, hint: 'Добавьте `.tasks > li::before { content: "✓ "; }`.' },
      { id: 'c5', label: 'Оформлено состояние .action:hover', type: 'cssRegex', regex: /\.action:hover\s*\{[^}]+\}/i, hint: 'Добавьте `.action:hover { background: #3730a3; }`.' },
    ],
    quiz: [
      { q: 'Сколько двоеточий принято ставить перед псевдоэлементом `before` в CSS3?', options: ['Одно (`:`)', 'Два (`::`)', 'Ни одного'], answer: 1, explanation: 'Псевдоклассы пишутся с `:`, псевдоэлементы (`::before`, `::after`) — с `::`.' },
      { q: 'Что выберет `:nth-child(odd)`?', options: ['Чётные элементы', 'Нечётные элементы (1, 3, 5...)', 'Только последний элемент'], answer: 1, explanation: '`odd` = нечётные, `even` = чётные.' },
    ],
  },

  // ==================== LESSON 13: CSS Блочная модель, тени и градиенты ====================
  {
    id: 'web-b2-css-box',
    moduleId: 'web-b2-css',
    num: 13,
    track: 'SYNTAX',
    title: 'CSS: Блочная модель (border-box), тени и градиенты',
    duration: '10 мин',
    xp: 70,
    level: 'Блок 2 · Синтаксис',
    summary: 'Закрепляем расчёт размеров через `box-sizing: border-box`, центрирование `margin: 0 auto`, градиенты `linear-gradient`, скругления `border-radius` и объёмные тени `box-shadow`.',
    widget: 'box-model',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "box-sizing: border-box, linear-gradient, box-shadow",
            "tag": "CSS3",
            "subtitle": "Предсказуемый размер коробки и объёмный стиль",
            "what": "`border-box` фиксирует внешнюю ширину блока независимо от `padding` и `border`, а градиент и тень задают визуальную глубину карточки.",
            "syntax": ".vip-card {\n  box-sizing: border-box;\n  width: 320px;\n  padding: 24px;\n  margin: 16px auto;\n  background: linear-gradient(135deg, #0f172a, #4f46e5);\n  border-radius: 18px;\n  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.25);\n}",
            "where": [
              "`box-sizing: border-box` — в начале каждого проекта, чтобы карточки с `padding` не ломали сетку.",
              "`margin: 16px auto` — горизонтальное центрирование блока с фиксированной шириной."
            ],
            "usage": {
              "lang": "css",
              "code": "*, *::before, *::after { box-sizing: border-box; }",
              "note": "Сравните ширину `.vip-card` с линейкой `.ruler` (`320px`) в превью — они должны совпасть до пикселя."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Всегда начинайте стили с `*, *::before, *::after { box-sizing: border-box; }`.',
      'Для круга задайте равные `width`/`height` и `border-radius: 50%`.',
    ],
    taskIntro:
      'Оформите премиум-бейдж `.vip-card` в **style.css**: включите `box-sizing: border-box`, задайте `width: 320px`, `padding: 24px`, `margin: 16px auto`, `background: linear-gradient(...)`, `border-radius` от `16px` и тень `box-shadow`.',
    bonusChallenge: 'Сделайте иконку `.orb` идеальным кругом (`border-radius: 50%`).',
    hints: [
      'В `.vip-card`: `box-sizing: border-box; width: 320px; padding: 24px; margin: 16px auto;`.',
      'Градиент: `background: linear-gradient(135deg, #0f172a, #4f46e5);`.',
      'Тень: `box-shadow: 0 16px 32px rgba(15, 23, 42, 0.25);`.',
    ],
    defaultTab: 'css',
    starterHtml: `<div class="ruler">Эталонная ширина: 320px</div>
<div class="vip-card">
  <div class="orb">★</div>
  <h2>VibeBox Pass</h2>
  <p>Точная блочная модель + градиент и мягкая тень.</p>
</div>`,
    starterCss: `.ruler {
  width: 320px;
  margin: 0 auto 12px;
  padding: 5px 0;
  text-align: center;
  border-radius: 6px;
  background: #1e293b;
  color: #38bdf8;
  font-size: 12px;
  font-weight: 700;
}
.vip-card {
  width: 320px;
  color: #fff;
  background: #334155;
  /* border-box, padding, margin auto, linear-gradient, border-radius, box-shadow */
}
.orb {
  width: 42px;
  height: 42px;
  background: #f59e0b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-bottom: 10px;
  border-radius: 50%;
}`,
    starterJs: '',
    solutionHtml: `<div class="ruler">Эталонная ширина: 320px</div>
<div class="vip-card">
  <div class="orb">★</div>
  <h2>VibeBox Pass</h2>
  <p>Точная блочная модель + градиент и мягкая тень.</p>
</div>`,
    solutionCss: `* { box-sizing: border-box; }
.ruler {
  width: 320px;
  margin: 0 auto 12px;
  padding: 5px 0;
  text-align: center;
  border-radius: 6px;
  background: #1e293b;
  color: #38bdf8;
  font-size: 12px;
  font-weight: 700;
}
.vip-card {
  box-sizing: border-box;
  width: 320px;
  padding: 24px;
  margin: 16px auto;
  color: #fff;
  background: linear-gradient(135deg, #0f172a 0%, #4f46e5 100%);
  border-radius: 18px;
  box-shadow: 0 18px 36px rgba(79, 70, 229, 0.28);
}
.vip-card h2 { margin: 0 0 6px; }
.vip-card p { margin: 0; color: #e2e8f0; font-size: 14px; }
.orb {
  width: 42px;
  height: 42px;
  background: #f59e0b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-bottom: 10px;
  border-radius: 50%;
}`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'Включён box-sizing: border-box и ширина равна ровно 320px', test: ({ doc, win }) => {
        const el = doc.querySelector('.vip-card');
        return Boolean(el && win.getComputedStyle(el).boxSizing === 'border-box' && Math.round(el.getBoundingClientRect().width) === 320);
      }, hint: 'Добавьте `box-sizing: border-box;` и `width: 320px;`.' },
      { id: 'c2', label: 'Задан padding от 18px', type: 'computed', selector: '.vip-card', prop: 'padding-top', minPx: 18, hint: 'Добавьте `padding: 24px;`.' },
      { id: 'c3', label: 'Задан градиентный фон linear-gradient(...)', type: 'cssRegex', regex: /\.vip-card\s*\{[^}]*linear-gradient\(/i, hint: 'Добавьте `background: linear-gradient(135deg, #0f172a, #4f46e5);`.' },
      { id: 'c4', label: 'Заданы border-radius (>= 14px) и box-shadow', test: ({ doc, win }) => {
        const el = doc.querySelector('.vip-card');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return parseFloat(cs.borderTopLeftRadius) >= 14 && cs.boxShadow !== 'none';
      }, hint: 'Добавьте `border-radius: 18px;` и `box-shadow: ...;`.' },
      { id: 'c5', label: 'Карточка отцентрирована через margin: ... auto', type: 'cssRegex', regex: /\.vip-card\s*\{[^}]*margin(?:-(?:left|right|inline))?\s*:[^;]*auto/i, hint: 'Добавьте `margin: 16px auto;`.' },
    ],
    quiz: [
      { q: 'Окрашивается ли `margin` фоном элемента `background`?', options: ['Да', 'Нет, `margin` всегда прозрачный; фоном окрашивается `padding`', 'Только при `border-box`'], answer: 1, explanation: '`padding` — внутренний отступ с фоном, `margin` — прозрачный внешний зазор.' },
      { q: 'Какой параметр идёт третьим в `box-shadow: 0 12px 24px rgba(0,0,0,0.2)`?', options: ['Сдвиг по X', 'Сдвиг по Y', 'Радиус размытия (blur)'], answer: 2, explanation: 'Порядок: X, Y, blur, [spread], color.' },
    ],
  },

  // ==================== LESSON 14: CSS Навигация и карточки на Flexbox ====================
  {
    id: 'web-b2-css-flex',
    moduleId: 'web-b2-css',
    num: 14,
    track: 'SYNTAX',
    title: 'CSS: Навигация и карточки равной высоты на Flexbox',
    duration: '12 мин',
    xp: 80,
    level: 'Блок 2 · Синтаксис',
    summary: 'Две самые частые задачи Flexbox: шапка сайта (`space-between` + `center`) и ряд карточек с кнопками, прижатыми к одной нижней линии (`flex-direction: column` + `margin-top: auto`).',
    widget: 'flexbox',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "Flexbox: space-between + column + margin-top: auto",
            "tag": "CSS3",
            "subtitle": "Шапка сайта и кнопки на одной нижней линии",
            "what": "Комбинация горизонтального Flexbox для шапки и вертикального Flexbox внутри карточек, чтобы при разной длине текста все нижние кнопки стояли ровно.",
            "syntax": ".topbar { display: flex; justify-content: space-between; align-items: center; }\n.row { display: flex; flex-wrap: wrap; gap: 14px; }\n.card { flex: 1; display: flex; flex-direction: column; }\n.card-btn { margin-top: auto; }",
            "where": [
              "Верхние панели навигации и тулбары с элементами по краям.",
              "Тарифные планы и карточки товаров в маркетплейсах, где описания разной длины."
            ],
            "usage": {
              "lang": "css",
              "code": ".card { flex: 1; display: flex; flex-direction: column; }\n.card-btn { margin-top: auto; }",
              "note": "`margin-top: auto` забирает всё свободное вертикальное пространство над кнопкой и прижимает её к низу."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Комбинация `justify-content: space-between; align-items: center;` решает 90% шапок сайтов.',
      '`margin-top: auto` внутри вертикального flex-контейнера выравнивает нижние кнопки карточек в линию.',
    ],
    taskIntro:
      'В **style.css**: 1) превратите `.topbar` в flex-шапку (`space-between`, `align-items: center`), а `.links` — в flex-ряд с `gap: 14px`; 2) превратите `.row` в flex-ряд с `flex-wrap: wrap` и `gap: 14px`; 3) сделайте `.card` вертикальным flex-контейнером (`flex: 1; display: flex; flex-direction: column`) и прижмите `.card-btn` к низу (`margin-top: auto`).',
    bonusChallenge: 'Добавьте `min-width: 170px` для `.card`, чтобы на узком телефоне карточки сами переносились в 1 колонку.',
    hints: [
      '`.topbar { display: flex; justify-content: space-between; align-items: center; }`.',
      '`.row { display: flex; flex-wrap: wrap; gap: 14px; }`.',
      '`.card { flex: 1; display: flex; flex-direction: column; }` и `.card-btn { margin-top: auto; }`.',
    ],
    defaultTab: 'css',
    starterHtml: `<header class="topbar">
  <strong class="brand">VibeShop</strong>
  <nav class="links">
    <a href="#new">Новинки</a>
    <a href="#sale">Скидки</a>
    <a href="#cart">Корзина</a>
  </nav>
</header>

<section class="row">
  <article class="card">
    <h3>Старт</h3>
    <p>Короткое описание.</p>
    <button class="card-btn" type="button">Выбрать</button>
  </article>
  <article class="card">
    <h3>Профи</h3>
    <p>Очень подробное описание тарифа, которое занимает три или четыре строки текста в карточке, растягивая её по высоте.</p>
    <button class="card-btn" type="button">Выбрать</button>
  </article>
  <article class="card">
    <h3>Команда</h3>
    <p>Для групп до 10 человек.</p>
    <button class="card-btn" type="button">Выбрать</button>
  </article>
</section>`,
    starterCss: `* { box-sizing: border-box; }
.topbar { padding: 12px 18px; border-radius: 10px; background: #0f172a; color: #fff; /* flex */ }
.links { /* flex + gap */ }
.links a { color: #cbd5e1; text-decoration: none; font-size: 14px; }
.row { margin-top: 16px; /* flex + wrap + gap */ }
.card {
  min-width: 160px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #fff;
  /* flex: 1; display: flex; flex-direction: column; */
}
.card h3 { margin: 0 0 6px; }
.card p { margin: 0 0 14px; font-size: 13.5px; color: #475569; }
.card-btn {
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: #4f46e5;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  /* margin-top: auto */
}`,
    starterJs: '',
    solutionHtml: `<header class="topbar">
  <strong class="brand">VibeShop</strong>
  <nav class="links">
    <a href="#new">Новинки</a>
    <a href="#sale">Скидки</a>
    <a href="#cart">Корзина</a>
  </nav>
</header>

<section class="row">
  <article class="card">
    <h3>Старт</h3>
    <p>Короткое описание.</p>
    <button class="card-btn" type="button">Выбрать</button>
  </article>
  <article class="card">
    <h3>Профи</h3>
    <p>Очень подробное описание тарифа, которое занимает три или четыре строки текста в карточке, растягивая её по высоте.</p>
    <button class="card-btn" type="button">Выбрать</button>
  </article>
  <article class="card">
    <h3>Команда</h3>
    <p>Для групп до 10 человек.</p>
    <button class="card-btn" type="button">Выбрать</button>
  </article>
</section>`,
    solutionCss: `* { box-sizing: border-box; }
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-radius: 10px;
  background: #0f172a;
  color: #fff;
}
.links {
  display: flex;
  gap: 14px;
}
.links a { color: #cbd5e1; text-decoration: none; font-size: 14px; }
.row {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 160px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #fff;
}
.card h3 { margin: 0 0 6px; }
.card p { margin: 0 0 14px; font-size: 13.5px; color: #475569; }
.card-btn {
  margin-top: auto;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: #4f46e5;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'Шапка .topbar использует flex + space-between + align-items: center', test: ({ doc, win }) => {
        const el = doc.querySelector('.topbar');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && cs.justifyContent === 'space-between' && cs.alignItems === 'center';
      }, hint: 'Добавьте `display: flex; justify-content: space-between; align-items: center;` в `.topbar`.' },
      { id: 'c2', label: 'Ссылки .links выстроены через flex с gap >= 10px', test: ({ doc, win }) => {
        const el = doc.querySelector('.links');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && parseFloat(cs.columnGap || cs.gap) >= 10;
      }, hint: 'Добавьте `display: flex; gap: 14px;` в `.links`.' },
      { id: 'c3', label: 'Ряд .row использует flex + flex-wrap: wrap + gap', test: ({ doc, win }) => {
        const el = doc.querySelector('.row');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && cs.flexWrap === 'wrap' && parseFloat(cs.gap || cs.columnGap) >= 10;
      }, hint: 'Добавьте `display: flex; flex-wrap: wrap; gap: 14px;` в `.row`.' },
      { id: 'c4', label: 'Все кнопки .card-btn стоят на одной нижней линии (margin-top: auto)', test: ({ doc, win, cleanCss }) => {
        const btns = Array.from(doc.querySelectorAll('.card-btn'));
        if (btns.length < 3) return false;
        const b0 = Math.round(btns[0].getBoundingClientRect().bottom);
        const b1 = Math.round(btns[1].getBoundingClientRect().bottom);
        return /margin-top\s*:\s*auto/i.test(cleanCss) && win.getComputedStyle(doc.querySelector('.card')).flexDirection === 'column' && Math.abs(b0 - b1) <= 2;
      }, hint: 'Задайте `.card { flex: 1; display: flex; flex-direction: column; }` и `.card-btn { margin-top: auto; }`.' },
    ],
    quiz: [
      { q: 'Зачем указывать `flex-wrap: wrap` на контейнере карточек?', options: ['Чтобы скрыть лишние карточки', 'Чтобы карточки переносились на новую строку на узких экранах вместо сжатия', 'Чтобы сделать все карточки одной высоты'], answer: 1, explanation: 'Без `flex-wrap: wrap` Flexbox пытается втиснуть все карточки в один ряд.' },
    ],
  },

  // ==================== LESSON 15: CSS Адаптивная сетка на Grid + @media ====================
  {
    id: 'web-b2-css-grid',
    moduleId: 'web-b2-css',
    num: 15,
    track: 'SYNTAX',
    title: 'CSS: Адаптивная сетка на Grid и медиа-запрос @media',
    duration: '12 мин',
    xp: 80,
    level: 'Блок 2 · Синтаксис',
    summary: 'Создаём Bento-сетку на CSS Grid с `repeat(auto-fit, minmax(...))`, выделяем главную ячейку `grid-column: span 2` и добавляем адаптацию `@media` под узкий экран.',
    widget: 'grid',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "CSS Grid: repeat(auto-fit, minmax()) + span 2 + @media",
            "tag": "CSS3",
            "subtitle": "Адаптивная Bento-сетка с акцентным блоком",
            "what": "`auto-fit` + `minmax()` автоматически рассчитывает число колонок, `grid-column: span 2` выделяет главный блок на десктопе, а `@media` возвращает ему `span 1` на смартфоне.",
            "syntax": ".bento {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));\n  gap: 14px;\n}\n.featured { grid-column: span 2; }\n@media (max-width: 560px) { .featured { grid-column: span 1; } }",
            "where": [
              "Дашборды, витрины курсов, каталоги товаров и галереи.",
              "Обязательно сбрасывайте `span 2` в `span 1` на узких экранах, чтобы избежать горизонтального скролла."
            ],
            "usage": {
              "lang": "css",
              "code": "@media (max-width: 560px) {\n  .featured { grid-column: span 1; }\n}",
              "note": "Переключите превью на Mobile (375px), чтобы увидеть, как срабатывает `@media`."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      '`repeat(auto-fit, minmax(180px, 1fr))` — адаптивность без лишнего кода.',
      'Сбрасывайте `grid-column: span 1` в мобильном `@media`, если на десктопе карточка шире 1 колонки.',
    ],
    taskIntro:
      'В **style.css**: 1) задайте `.bento` сетку `display: grid`, `grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))` и `gap: 14px`; 2) растяните `.featured` на 2 столбца (`grid-column: span 2`); 3) добавьте `@media (max-width: 560px)`, где `.featured` сбрасывается в `grid-column: span 1`.',
    bonusChallenge: 'Переключите превью на Mobile (375px) сверху и проверьте, что горизонтального скролла нет.',
    hints: [
      '`.bento { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }`.',
      '`.featured { grid-column: span 2; }`.',
      '`@media (max-width: 560px) { .featured { grid-column: span 1; } }`.',
    ],
    defaultTab: 'css',
    starterHtml: `<div class="bento">
  <article class="box featured"><h3>Главный блок</h3><p>Занимает 2 колонки на десктопе и 1 на телефоне.</p></article>
  <article class="box"><h3>HTML5</h3><p>Семантика</p></article>
  <article class="box"><h3>CSS3</h3><p>Grid + Flex</p></article>
  <article class="box"><h3>JavaScript</h3><p>DOM + API</p></article>
  <article class="box"><h3>3 проекта</h3><p>В портфолио</p></article>
</div>`,
    starterCss: `* { box-sizing: border-box; }
.bento {
  /* Включите Grid + repeat(auto-fit, minmax(180px, 1fr)) + gap */
}
.box {
  padding: 18px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
}
.box h3 { margin: 0 0 6px; }
.box p { margin: 0; font-size: 13.5px; color: #475569; }
.featured {
  background: #0f172a;
  color: #fff;
  /* Растяните на 2 колонки */
}
.featured p { color: #38bdf8; }

/* Добавьте @media (max-width: 560px) для .featured */
`,
    starterJs: '',
    solutionHtml: `<div class="bento">
  <article class="box featured"><h3>Главный блок</h3><p>Занимает 2 колонки на десктопе и 1 на телефоне.</p></article>
  <article class="box"><h3>HTML5</h3><p>Семантика</p></article>
  <article class="box"><h3>CSS3</h3><p>Grid + Flex</p></article>
  <article class="box"><h3>JavaScript</h3><p>DOM + API</p></article>
  <article class="box"><h3>3 проекта</h3><p>В портфолио</p></article>
</div>`,
    solutionCss: `* { box-sizing: border-box; }
.bento {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
}
.box {
  padding: 18px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
}
.box h3 { margin: 0 0 6px; }
.box p { margin: 0; font-size: 13.5px; color: #475569; }
.featured {
  grid-column: span 2;
  background: #0f172a;
  color: #fff;
}
.featured p { color: #38bdf8; }

@media (max-width: 560px) {
  .featured {
    grid-column: span 1;
  }
}`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'Для .bento включён Grid с auto-fit и minmax()', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('.bento');
        return Boolean(el && win.getComputedStyle(el).display === 'grid' && /auto-(fit|fill)/i.test(cleanCss) && /minmax\(/i.test(cleanCss));
      }, hint: 'Используйте `grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));`.' },
      { id: 'c2', label: 'Задан gap >= 10px', test: ({ doc, win }) => {
        const el = doc.querySelector('.bento');
        return Boolean(el && parseFloat(win.getComputedStyle(el).columnGap || win.getComputedStyle(el).gap) >= 10);
      }, hint: 'Добавьте `gap: 14px;`.' },
      { id: 'c3', label: 'Карточка .featured занимает 2 колонки на широком экране', test: ({ doc }) => {
        const f = doc.querySelector('.featured');
        const b = doc.querySelector('.box:not(.featured)');
        return Boolean(f && b && f.getBoundingClientRect().width > b.getBoundingClientRect().width * 1.5);
      }, hint: 'Добавьте `grid-column: span 2;` в `.featured`.' },
      { id: 'c4', label: 'Добавлен медиа-запрос @media для мобильного экрана', type: 'cssRegex', regex: /@media\s*\([^)]*width/i, hint: 'Добавьте `@media (max-width: 560px) { .featured { grid-column: span 1; } }`.' },
    ],
    quiz: [
      { q: 'Что произойдёт на экране `375px`, если оставить `grid-column: span 2` при `minmax(180px, 1fr)`?', options: ['Сетка сожмётся красиво', 'Появится принудительная 2-я колонка и горизонтальный скролл', 'Блок исчезнет'], answer: 1, explanation: 'Явный `span 2` заставляет Grid создать минимум 2 дорожки даже на узком экране.' },
    ],
  },

  // ==================== LESSON 16: CSS Переменные :root, темы и анимации ====================
  {
    id: 'web-b2-css-vars-anim',
    moduleId: 'web-b2-css',
    num: 16,
    track: 'SYNTAX',
    title: 'CSS: Переменные :root, переключение тем и @keyframes',
    duration: '12 мин',
    xp: 80,
    level: 'Блок 2 · Синтаксис',
    summary: 'Настраиваем палитру через `:root`, переопределяем её для `.card.dark`, добавляем плавный `transition` и бесконечную `@keyframes`-анимацию пульсации.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": ":root / var() + transition + @keyframes",
            "tag": "CSS3",
            "subtitle": "Светлая/тёмная тема на переменных и живые эффекты",
            "what": "Глобальные CSS-переменные в `:root` переопределяются внутри `.card.dark` без дублирования стилей, а `transition` и `@keyframes` добавляют плавный отклик и пульсацию.",
            "syntax": ":root { --surface: #fff; --ink: #0f172a; --accent: #4f46e5; }\n.card.dark { --surface: #0f172a; --ink: #f8fafc; --accent: #f97316; }\n@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.4); } }\n.dot { animation: pulse 1.5s ease-in-out infinite; }",
            "where": [
              "Переключение тем в Проекте 1 (Визитка) и Проекте 3 (Письмо Деду Морозу).",
              "Индикаторы статуса, плавные hover-подъёмы кнопок и фоновые анимации."
            ],
            "usage": {
              "lang": "css",
              "code": ".pill-btn { background: var(--accent); transition: transform 0.2s ease; }\n.pill-btn:hover { transform: translateY(-2px); }",
              "note": "Этот же приём используется в самом интерфейсе VibeBox для переключения всех тем!"
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Переопределение `--surface` и `--ink` внутри `.dark` мгновенно меняет тему целого компонента.',
      '`animation: pulse 1.5s ease-in-out infinite` создаёт живой индикатор статуса.',
    ],
    taskIntro:
      'В **style.css**: 1) объявите в `:root` переменные `--surface`, `--ink`, `--accent`; 2) используйте их через `var(...)` в `.card` и `.pill-btn`; 3) переопределите переменные внутри `.card.dark`; 4) добавьте `transition` + `:hover` с `transform` на `.pill-btn`; 5) создайте `@keyframes pulse` и примените его бесконечно (`infinite`) к `.dot`.',
    bonusChallenge: 'Добавьте `@media (prefers-reduced-motion: reduce)` для отключения анимаций.',
    hints: [
      '`:root { --surface: #fff; --ink: #0f172a; --accent: #4f46e5; }`.',
      '`.card.dark { --surface: #0f172a; --ink: #f8fafc; --accent: #f97316; }`.',
      '`@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.4); opacity: 0.5; } }`.',
    ],
    defaultTab: 'css',
    starterHtml: `<div class="pair">
  <div class="card">
    <div class="status"><span class="dot"></span> Светлая тема</div>
    <p>Цвета берутся из переменных <code>:root</code>.</p>
    <button class="pill-btn" type="button">Действие</button>
  </div>
  <div class="card dark">
    <div class="status"><span class="dot"></span> Тёмная тема</div>
    <p>Переменные переопределены классом <code>.dark</code>.</p>
    <button class="pill-btn" type="button">Действие</button>
  </div>
</div>`,
    starterCss: `:root {
  /* Объявите --surface, --ink, --accent */
}
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
.card {
  padding: 18px;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  /* Используйте var(--surface) и var(--ink) */
}
.card.dark {
  /* Переопределите --surface, --ink, --accent */
  border-color: #334155;
}
.status { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; }
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #10b981;
  /* Подключите бесконечную анимацию pulse */
}
.pill-btn {
  margin-top: 10px;
  padding: 8px 16px;
  border: 0;
  border-radius: 999px;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  /* background: var(--accent) и transition */
}
/* Добавьте .pill-btn:hover с transform и @keyframes pulse */
`,
    starterJs: '',
    solutionHtml: `<div class="pair">
  <div class="card">
    <div class="status"><span class="dot"></span> Светлая тема</div>
    <p>Цвета берутся из переменных <code>:root</code>.</p>
    <button class="pill-btn" type="button">Действие</button>
  </div>
  <div class="card dark">
    <div class="status"><span class="dot"></span> Тёмная тема</div>
    <p>Переменные переопределены классом <code>.dark</code>.</p>
    <button class="pill-btn" type="button">Действие</button>
  </div>
</div>`,
    solutionCss: `:root {
  --surface: #ffffff;
  --ink: #0f172a;
  --accent: #4f46e5;
}
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
.card {
  padding: 18px;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  background-color: var(--surface);
  color: var(--ink);
}
.card.dark {
  --surface: #0f172a;
  --ink: #f8fafc;
  --accent: #f97316;
  border-color: #334155;
}
.status { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; }
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.45); opacity: 0.45; }
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #10b981;
  animation: pulse 1.5s ease-in-out infinite;
}
.pill-btn {
  margin-top: 10px;
  padding: 8px 16px;
  border: 0;
  border-radius: 999px;
  background-color: var(--accent);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.pill-btn:hover {
  transform: translateY(-2px) scale(1.03);
}`,
    solutionJs: '',
    checks: [
      { id: 'c1', label: 'В :root объявлены --surface, --ink и --accent', test: ({ cleanCss }) => {
        const m = cleanCss.match(/:root\s*\{([^}]+)\}/i);
        return Boolean(m && /--surface\s*:/.test(m[1]) && /--ink\s*:/.test(m[1]) && /--accent\s*:/.test(m[1]));
      }, hint: 'Объявите все 3 переменные внутри `:root { ... }`.' },
      { id: 'c2', label: 'Карточка .card.dark отличается фоном и цветом текста через переменные', test: ({ doc, win, cleanCss }) => {
        const cards = doc.querySelectorAll('.card');
        if (cards.length < 2) return false;
        const c1 = win.getComputedStyle(cards[0]);
        const c2 = win.getComputedStyle(cards[1]);
        return (cleanCss.match(/var\(--/g) || []).length >= 3 && c1.backgroundColor !== c2.backgroundColor && c1.color !== c2.color;
      }, hint: 'Переопределите `--surface` и `--ink` внутри `.card.dark`.' },
      { id: 'c3', label: 'У кнопки .pill-btn есть transition и transform при :hover', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('.pill-btn');
        return Boolean(el && parseFloat(win.getComputedStyle(el).transitionDuration) > 0 && /\.pill-btn:hover\s*\{[^}]*transform\s*:/i.test(cleanCss));
      }, hint: 'Добавьте `transition` в `.pill-btn` и `transform` в `.pill-btn:hover`.' },
      { id: 'c4', label: 'К .dot подключена бесконечная анимация @keyframes', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('.dot');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return /@keyframes\s+/i.test(cleanCss) && cs.animationName !== 'none' && cs.animationIterationCount === 'infinite';
      }, hint: 'Опишите `@keyframes pulse` и добавьте `animation: pulse 1.5s infinite;` в `.dot`.' },
    ],
    quiz: [
      { q: 'Зачем в `:root` хранить цвета, если можно писать `#4f46e5` напрямую?', options: ['Браузер иначе не покажет цвет', 'Чтобы менять тему и палитру всего сайта в одном месте без правок десятков правил', 'Переменные ускоряют интернет'], answer: 1, explanation: 'Один источник правды упрощает поддержку и переключение тем.' },
    ],
  },

  // ==================== LESSON 17: JS Переменные, условия и циклы ====================
  {
    id: 'web-b2-js-flow',
    moduleId: 'web-b2-js',
    num: 17,
    track: 'SYNTAX',
    title: 'JS: Переменные, условия (if/else) и циклы (for...of)',
    duration: '12 мин',
    xp: 80,
    level: 'Блок 2 · Синтаксис',
    summary: 'Первая практика на JavaScript с живой консолью: расчёт скидки через `if / else`, шаблонные строки и цикл `for...of` для подсчёта суммы чека.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "for...of + if/else (или ?:) + textContent",
            "tag": "JS",
            "subtitle": "Подсчёт суммы чека и применение скидки",
            "what": "Цикл `for...of` складывает все цены из массива в переменную `let total`, условие проверяет порог скидки, а `textContent` выводит итог пользователю.",
            "syntax": "let total = 0;\nfor (const price of cartPrices) {\n  total += price;\n}\nconst finalPrice = total >= 2000 ? total * 0.9 : total;\nconsole.log(finalPrice);\ndocument.querySelector('#result').textContent = `К оплате: ${finalPrice} ₽`;",
            "where": [
              "Любые расчёты корзин, скидок, промокодов, статистики и итогов.",
              "Откройте панель «Консоль» внизу превью, чтобы видеть все `console.log()`."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const prices = [1200, 850, 450]; // сумма 2500 → со скидкой 10% = 2250",
              "note": "Для накапливаемой суммы обязательно используйте `let`, а для неизменяемого итога — `const`."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Откройте вкладку «Консоль» под превью — там в реальном времени видны все `console.log()`.',
      'Используйте `let` для накапливаемой суммы `total`, и `const` для массива `prices` и итоговых строк.',
    ],
    taskIntro:
      'В файле **script.js**: 1) в цикле (`for` или `for...of`) посчитайте сумму массива `cartPrices = [1200, 850, 450]` в переменную `let total`; 2) с помощью `if / else` (или тернарного оператора) примените скидку 10% (`total * 0.9`), если `total >= 2000`; 3) выведите итоговую сумму (`2250`) в `console.log` и в элемент `#result` через `textContent`.',
    bonusChallenge: 'Добавьте проверку, сколько не хватает до бесплатной доставки от `3000 ₽`.',
    hints: [
      'Сумма `[1200, 850, 450]` равна `2500`. Так как `2500 >= 2000`, со скидкой 10% получится `2250`.',
      'Запишите результат: `document.querySelector("#result").textContent = \`К оплате: ${finalPrice} ₽\`;`.',
    ],
    defaultTab: 'js',
    starterHtml: `<div class="receipt">
  <h3>Расчёт заказа</h3>
  <p id="result">Запустите скрипт в script.js…</p>
</div>`,
    starterCss: `.receipt { max-width: 360px; padding: 18px; border-radius: 12px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; }
#result { font-size: 18px; font-weight: 700; color: #fbbf24; margin: 8px 0 0; }`,
    starterJs: `const cartPrices = [1200, 850, 450];
let total = 0;

// 1. Посчитайте сумму в цикле for или for...of
// 2. Если total >= 2000, примените скидку 10% (finalPrice = total * 0.9)
// 3. Выведите finalPrice в console.log() и в #result
`,
    solutionHtml: `<div class="receipt">
  <h3>Расчёт заказа</h3>
  <p id="result">Запустите скрипт в script.js…</p>
</div>`,
    solutionCss: `.receipt { max-width: 360px; padding: 18px; border-radius: 12px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; }
#result { font-size: 18px; font-weight: 700; color: #fbbf24; margin: 8px 0 0; }`,
    solutionJs: `const cartPrices = [1200, 850, 450];
let total = 0;

for (const price of cartPrices) {
  total += price;
}

const finalPrice = total >= 2000 ? total * 0.9 : total;
console.log(\`Сумма: \${total} ₽, со скидкой: \${finalPrice} ₽\`);

const out = document.querySelector('#result');
if (out) {
  out.textContent = \`К оплате: \${finalPrice} ₽\`;
}`,
    checks: [
      { id: 'c1', label: 'Использован цикл for / for...of', type: 'jsRegex', pattern: '\\bfor\\s*\\(', hint: 'Переберите `cartPrices` в цикле `for (const price of cartPrices)`.' },
      { id: 'c2', label: 'Есть условие проверки порога скидки (if или тернарный оператор)', type: 'jsRegex', pattern: '(\\bif\\s*\\(|\\?[^:]+:)', hint: 'Проверьте `total >= 2000`.' },
      { id: 'c3', label: 'В консоль выведена итоговая сумма 2250', type: 'consoleIncludes', includes: '2250', hint: '`2500 * 0.9 = 2250`. Выведите её через `console.log(...)`.' },
      { id: 'c4', label: 'Элемент #result обновлён и содержит 2250', type: 'text', selector: '#result', includes: '2250', hint: 'Обновите `document.querySelector("#result").textContent`.' },
    ],
    quiz: [
      { q: 'Почему для `total` нужно использовать `let`, а не `const`?', options: ['`const` не поддерживает числа', 'Потому что значение `total` переназначается на каждом шаге цикла', 'Разницы нет'], answer: 1, explanation: 'Переназначаемые переменные-аккумуляторы всегда объявляются через `let`.' },
    ],
  },

  // ==================== LESSON 18: JS Функции, объекты и map / filter / reduce ====================
  {
    id: 'web-b2-js-arrays',
    moduleId: 'web-b2-js',
    num: 18,
    track: 'SYNTAX',
    title: 'JS: Функции, объекты и цепочка filter → map → reduce',
    duration: '14 мин',
    xp: 85,
    level: 'Блок 2 · Синтаксис',
    summary: 'Обрабатываем реальный массив объектов-товаров функциональным стилем: отбираем товары в наличии (`.filter`), применяем скидку (`.map`) и считаем общую стоимость склада (`.reduce`).',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": ".filter() → .map() → .reduce()",
            "tag": "JS",
            "subtitle": "Функциональный конвейер обработки списка товаров",
            "what": "Три главных метода массивов: `.filter()` отбирает нужные объекты, `.map()` превращает каждый объект в HTML-строку, `.reduce(..., 0)` считает итоговую сумму.",
            "syntax": "const available = list.filter((p) => p.inStock);\nconst html = available.map((p) => `<li>${p.title}</li>`).join('');\nconst total = available.reduce((sum, p) => sum + p.price, 0);",
            "where": [
              "В Проекте 2 (Маркетплейс) этот конвейер отвечает за поиск, фильтрацию категорий, рендер каталога и сумму корзины."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const sum = available.reduce((acc, item) => acc + item.price, 0);",
              "note": "Второй аргумент `0` в `.reduce()` обязателен — с него начинается сложение чисел."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Точно так же в **Проекте 2 (Маркетплейс)** мы будем фильтровать каталог, рендерить карточки через `.map()` и считать сумму корзины через `.reduce()`.',
    ],
    taskIntro:
      'В **script.js** дан массив `products`. Напишите функцию `getCatalogStats(list)`: 1) через `.filter()` оставьте только товары с `inStock: true`; 2) через `.map()` создайте массив названий `titles`; 3) через `.reduce()` посчитайте их общую сумму `total` (должно получиться `6500`); 4) выведите `total` в `console.log()` и отобразите названия в `#list`.',
    bonusChallenge: 'Отсортируйте отфильтрованные товары по возрастанию цены через `[...inStock].sort((a, b) => a.price - b.price)`.',
    hints: [
      '`const available = list.filter((p) => p.inStock);`',
      '`const total = available.reduce((sum, p) => sum + p.price, 0);` (3500 + 1800 + 1200 = 6500).',
      'Отрендерите в `#list`: `listEl.innerHTML = available.map((p) => \`<li>\${p.title} — \${p.price} ₽</li>\`).join("");`.',
    ],
    defaultTab: 'js',
    starterHtml: `<div class="box">
  <h3>Товары в наличии</h3>
  <ul id="list"></ul>
  <strong id="sum">Итого: 0 ₽</strong>
</div>`,
    starterCss: `.box { max-width: 380px; padding: 18px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; font-family: system-ui, sans-serif; }
#list { padding-left: 18px; line-height: 1.7; }
#sum { color: #059669; font-size: 16px; }`,
    starterJs: `const products = [
  { id: 1, title: 'Механическая клавиатура', price: 3500, inStock: true },
  { id: 2, title: 'Игровая мышь', price: 1800, inStock: true },
  { id: 3, title: 'Монитор 4K', price: 29000, inStock: false },
  { id: 4, title: 'Коврик XL', price: 1200, inStock: true },
];

// Напишите функцию с .filter(), .map() и .reduce()
`,
    solutionHtml: `<div class="box">
  <h3>Товары в наличии</h3>
  <ul id="list"></ul>
  <strong id="sum">Итого: 0 ₽</strong>
</div>`,
    solutionCss: `.box { max-width: 380px; padding: 18px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; font-family: system-ui, sans-serif; }
#list { padding-left: 18px; line-height: 1.7; }
#sum { color: #059669; font-size: 16px; }`,
    solutionJs: `const products = [
  { id: 1, title: 'Механическая клавиатура', price: 3500, inStock: true },
  { id: 2, title: 'Игровая мышь', price: 1800, inStock: true },
  { id: 3, title: 'Монитор 4K', price: 29000, inStock: false },
  { id: 4, title: 'Коврик XL', price: 1200, inStock: true },
];

function getCatalogStats(list) {
  const available = list.filter((p) => p.inStock);
  const itemsHtml = available.map((p) => \`<li>\${p.title} — \${p.price} ₽</li>\`).join('');
  const total = available.reduce((acc, p) => acc + p.price, 0);
  return { available, itemsHtml, total };
}

const stats = getCatalogStats(products);
console.log('Итого в наличии:', stats.total);

document.querySelector('#list').innerHTML = stats.itemsHtml;
document.querySelector('#sum').textContent = \`Итого: \${stats.total} ₽\`;`,
    checks: [
      { id: 'c1', label: 'Использованы .filter(), .map() и .reduce()', test: ({ cleanJs }) => /\.filter\s*\(/.test(cleanJs) && /\.map\s*\(/.test(cleanJs) && /\.reduce\s*\(/.test(cleanJs), hint: 'Примените все три метода массивов.' },
      { id: 'c2', label: 'В #list отрендерены ровно 3 товара в наличии', test: ({ doc }) => doc.querySelectorAll('#list li').length === 3, hint: 'Товар с `inStock: false` не должен попасть в список.' },
      { id: 'c3', label: 'В #sum и в консоли указана верная сумма 6500', test: ({ doc, logs }) => (doc.querySelector('#sum')?.textContent || '').includes('6500') && logs.some((l) => String(l).includes('6500')), hint: 'Сумма `3500 + 1800 + 1200 = 6500`.' },
    ],
    quiz: [
      { q: 'Зачем передавать `0` вторым аргументом в `.reduce((acc, p) => acc + p.price, 0)`?', options: ['Чтобы начать счёт с 0 и не упасть на пустом массиве', 'Это необязательно при работе с объектами', 'Чтобы округлять сумму'], answer: 0, explanation: 'Без начального значения `0` на первой итерации `acc` окажется объектом, а не числом!' },
    ],
  },

  // ==================== LESSON 19: JS DOM и события клика ====================
  {
    id: 'web-b2-js-dom-click',
    moduleId: 'web-b2-js',
    num: 19,
    track: 'SYNTAX',
    title: 'JS: DOM, addEventListener и classList.toggle',
    duration: '12 мин',
    xp: 85,
    level: 'Блок 2 · Синтаксис',
    summary: 'Оживляем интерфейс кликами: счётчик лайков с `+` / `−` и мгновенное переключение тёмной темы через `classList.toggle()`.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "addEventListener('click') + classList.toggle()",
            "tag": "DOM",
            "subtitle": "Обработка кликов, защита от минуса и переключение темы",
            "what": "`addEventListener` реагирует на нажатия кнопок, `Math.max(0, count - 1)` не пускает счётчик ниже нуля, а `classList.toggle('dark')` мгновенно включает/выключает тёмную тему.",
            "syntax": "plusBtn.addEventListener('click', () => {\n  count += 1;\n  countEl.textContent = count;\n});\nminusBtn.addEventListener('click', () => {\n  count = Math.max(0, count - 1);\n  countEl.textContent = count;\n});\nthemeBtn.addEventListener('click', () => widget.classList.toggle('dark'));",
            "where": [
              "Кнопки `+` / `−` количества товаров в корзине (Проект 2).",
              "Переключатели темы и вкладок (Проект 1 и Проект 3)."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const isDark = widget.classList.toggle('dark');\nthemeBtn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';",
              "note": "`classList.toggle()` возвращает `true`, если класс добавился, и `false`, если удалился."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      '`addEventListener("click", ...)` не перезаписывает другие обработчики, в отличие от `onclick`.',
      '`classList.toggle()` возвращает `true`, если класс добавлен, и `false`, если удалён.',
    ],
    taskIntro:
      'В **script.js**: 1) повесьте `click` на `#plus` и `#minus`, чтобы менять счётчик в `#count` (не опуская ниже `0`); 2) повесьте `click` на `#theme-btn`, чтобы переключать класс `dark` на `.widget` через `classList.toggle("dark")`.',
    bonusChallenge: 'Меняйте текст кнопки `#theme-btn` между «Тёмная тема» и «Светлая тема» в зависимости от наличия класса `dark`.',
    hints: [
      '`count = Math.max(0, count - 1);` не даст счётчику уйти в минус.',
      '`widget.classList.toggle("dark");` переключит тему мгновенно.',
    ],
    defaultTab: 'js',
    starterHtml: `<div class="widget">
  <div class="top">
    <strong>Интерактивный виджет</strong>
    <button id="theme-btn" type="button">Сменить тему</button>
  </div>
  <div class="counter">
    <button id="minus" type="button">−</button>
    <span id="count">0</span>
    <button id="plus" type="button">+</button>
  </div>
</div>`,
    starterCss: `.widget { max-width: 340px; padding: 20px; border-radius: 14px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; transition: background 0.2s, color 0.2s; font-family: system-ui, sans-serif; }
.widget.dark { background: #0f172a; color: #f8fafc; border-color: #334155; }
.top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
.counter { display: flex; align-items: center; justify-content: center; gap: 16px; }
#count { font-size: 32px; font-weight: 800; min-width: 44px; text-align: center; }
button { padding: 7px 14px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 700; cursor: pointer; }`,
    starterJs: `const widget = document.querySelector('.widget');
const countEl = document.querySelector('#count');
const plusBtn = document.querySelector('#plus');
const minusBtn = document.querySelector('#minus');
const themeBtn = document.querySelector('#theme-btn');
let count = 0;

// Добавьте обработчики click для plusBtn, minusBtn и themeBtn
`,
    solutionHtml: `<div class="widget">
  <div class="top">
    <strong>Интерактивный виджет</strong>
    <button id="theme-btn" type="button">Сменить тему</button>
  </div>
  <div class="counter">
    <button id="minus" type="button">−</button>
    <span id="count">0</span>
    <button id="plus" type="button">+</button>
  </div>
</div>`,
    solutionCss: `.widget { max-width: 340px; padding: 20px; border-radius: 14px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; transition: background 0.2s, color 0.2s; font-family: system-ui, sans-serif; }
.widget.dark { background: #0f172a; color: #f8fafc; border-color: #334155; }
.top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
.counter { display: flex; align-items: center; justify-content: center; gap: 16px; }
#count { font-size: 32px; font-weight: 800; min-width: 44px; text-align: center; }
button { padding: 7px 14px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 700; cursor: pointer; }`,
    solutionJs: `const widget = document.querySelector('.widget');
const countEl = document.querySelector('#count');
const plusBtn = document.querySelector('#plus');
const minusBtn = document.querySelector('#minus');
const themeBtn = document.querySelector('#theme-btn');
let count = 0;

plusBtn.addEventListener('click', () => {
  count += 1;
  countEl.textContent = count;
});

minusBtn.addEventListener('click', () => {
  count = Math.max(0, count - 1);
  countEl.textContent = count;
});

themeBtn.addEventListener('click', () => {
  const isDark = widget.classList.toggle('dark');
  themeBtn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
});`,
    checks: [
      { id: 'c1', label: 'Клик по #plus увеличивает значение #count', test: ({ doc }) => {
        const plus = doc.querySelector('#plus');
        const out = doc.querySelector('#count');
        if (!plus || !out) return false;
        plus.click(); plus.click();
        return out.textContent.trim() === '2';
      }, hint: 'Увеличивайте `count` и обновляйте `countEl.textContent` по клику на `#plus`.' },
      { id: 'c2', label: 'Клик по #minus уменьшает значение и не уходит ниже 0', test: ({ doc }) => {
        const minus = doc.querySelector('#minus');
        const out = doc.querySelector('#count');
        if (!minus || !out) return false;
        minus.click(); minus.click(); minus.click(); minus.click();
        return out.textContent.trim() === '0';
      }, hint: 'Используйте `Math.max(0, count - 1)` в обработчике `#minus`.' },
      { id: 'c3', label: 'Клик по #theme-btn переключает класс .dark на .widget', test: ({ doc }) => {
        const btn = doc.querySelector('#theme-btn');
        const w = doc.querySelector('.widget');
        if (!btn || !w) return false;
        const before = w.classList.contains('dark');
        btn.click();
        const after = w.classList.contains('dark');
        btn.click();
        return before !== after && w.classList.contains('dark') === before;
      }, hint: 'Вызовите `widget.classList.toggle("dark")` в обработчике `#theme-btn`.' },
    ],
    quiz: [
      { q: 'Какой метод безопасно проверяет, есть ли класс `dark` на элементе?', options: ['el.classList.contains("dark")', 'el.className === "dark"', 'el.hasClass("dark")'], answer: 0, explanation: '`classList.contains()` работает корректно даже если у элемента 5 разных классов.' },
    ],
  },

  // ==================== LESSON 20: JS Динамический рендер списка и делегирование ====================
  {
    id: 'web-b2-js-list-delegation',
    moduleId: 'web-b2-js',
    num: 20,
    track: 'SYNTAX',
    title: 'JS: Динамический рендер списка и делегирование событий',
    duration: '14 мин',
    xp: 90,
    level: 'Блок 2 · Синтаксис',
    summary: 'Главный архитектурный паттерн всего фронтенда: «Состояние (массив) → Функция render() → Делегирование событий через closest()».',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "Состояние (массив) → render() + делегирование closest()",
            "tag": "DOM",
            "subtitle": "Добавление и удаление элементов динамического списка",
            "what": "Паттерн «единый источник правды»: все изменения вносятся в массив `todos`, после чего функция `render()` перерисовывает `<ul>`, а один обработчик на `<ul>` ловит клики удаления через `closest('[data-remove]')`.",
            "syntax": "form.addEventListener('submit', (e) => {\n  e.preventDefault();\n  todos.push(input.value.trim());\n  render();\n});\nlistEl.addEventListener('click', (e) => {\n  const btn = e.target.closest('[data-remove]');\n  if (!btn) return;\n  todos.splice(Number(btn.dataset.remove), 1);\n  render();\n});",
            "where": [
              "Список желаний в Проекте 3 (Письмо Деду Морозу).",
              "Кнопки «В корзину» и «Удалить» в Проекте 2 (Маркетплейс)."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const li = document.createElement('li');\nconst btn = document.createElement('button');\nbtn.dataset.remove = String(idx);",
              "note": "Создавайте текстовые узлы через `textContent`, чтобы пользовательский ввод был безопасен."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Один обработчик на родительском `<ul>` работает для сколь угодно большого числа динамических кнопок.',
      'В обработчике `submit` всегда вызывайте `e.preventDefault()`.',
    ],
    taskIntro:
      'В **script.js**: 1) напишите функцию `render()`, которая отрисовывает массив `todos` в `#todo-list` (в каждом `<li>` должна быть кнопка с атрибутом `data-remove="${idx}"`); 2) на форме `#todo-form` перехватите `submit`, добавьте текст из `#todo-input` в `todos`, очистите поле и вызовите `render()`; 3) повесьте **один** обработчик `click` на `#todo-list`, который через `e.target.closest("[data-remove]")` удаляет элемент и перерисовывает список.',
    bonusChallenge: 'Добавьте счётчик оставшихся задач в заголовок `<h3>`.',
    hints: [
      'Вызовите `render()` сразу при загрузке скрипта, чтобы отобразились начальные задачи.',
      'Проверяйте `const text = input.value.trim(); if (!text) return;` перед добавлением.',
    ],
    defaultTab: 'js',
    starterHtml: `<div class="todo-app">
  <h3>Список дел</h3>
  <form id="todo-form">
    <input id="todo-input" type="text" placeholder="Новая задача…" />
    <button type="submit">Добавить</button>
  </form>
  <ul id="todo-list"></ul>
</div>`,
    starterCss: `.todo-app { max-width: 400px; padding: 18px; border-radius: 14px; border: 1px solid #cbd5e1; background: #fff; font-family: system-ui, sans-serif; }
#todo-form { display: flex; gap: 8px; margin-bottom: 12px; }
#todo-input { flex: 1; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
#todo-form button { padding: 8px 14px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }
#todo-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
#todo-list li { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; }
#todo-list button { border: 0; background: #fee2e2; color: #b91c1c; border-radius: 6px; padding: 3px 8px; cursor: pointer; font-weight: 700; }`,
    starterJs: `const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const listEl = document.querySelector('#todo-list');

let todos = ['Освоить делегирование', 'Собрать 3 проекта'];

// 1. Функция render()
// 2. Обработчик submit на form
// 3. Делегирование click на listEl через closest('[data-remove]')
`,
    solutionHtml: `<div class="todo-app">
  <h3>Список дел</h3>
  <form id="todo-form">
    <input id="todo-input" type="text" placeholder="Новая задача…" />
    <button type="submit">Добавить</button>
  </form>
  <ul id="todo-list"></ul>
</div>`,
    solutionCss: `.todo-app { max-width: 400px; padding: 18px; border-radius: 14px; border: 1px solid #cbd5e1; background: #fff; font-family: system-ui, sans-serif; }
#todo-form { display: flex; gap: 8px; margin-bottom: 12px; }
#todo-input { flex: 1; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
#todo-form button { padding: 8px 14px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }
#todo-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
#todo-list li { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; }
#todo-list button { border: 0; background: #fee2e2; color: #b91c1c; border-radius: 6px; padding: 3px 8px; cursor: pointer; font-weight: 700; }`,
    solutionJs: `const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const listEl = document.querySelector('#todo-list');

let todos = ['Освоить делегирование', 'Собрать 3 проекта'];

function render() {
  listEl.innerHTML = '';
  todos.forEach((text, idx) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = text;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.remove = String(idx);
    btn.textContent = '×';
    li.append(span, btn);
    listEl.append(li);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = input.value.trim();
  if (!val) return;
  todos.push(val);
  input.value = '';
  render();
});

listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove]');
  if (!btn) return;
  const idx = Number(btn.dataset.remove);
  todos.splice(idx, 1);
  render();
});

render();`,
    checks: [
      { id: 'c1', label: 'Начальный массив отрендерен в #todo-list (2 пункта <li>)', test: ({ doc }) => doc.querySelectorAll('#todo-list li').length === 2, hint: 'Вызовите `render()` при старте.' },
      { id: 'c2', label: 'Отправка формы #todo-form добавляет новый пункт в список', test: ({ doc, win }) => {
        const inp = doc.querySelector('#todo-input');
        const frm = doc.querySelector('#todo-form');
        if (!inp || !frm) return false;
        inp.value = 'Тестовая задача';
        frm.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        return doc.querySelectorAll('#todo-list li').length === 3 && doc.querySelector('#todo-list').textContent.includes('Тестовая задача');
      }, hint: 'В `submit` сделайте `e.preventDefault()`, добавьте `input.value` в `todos` и вызовите `render()`.' },
      { id: 'c3', label: 'Клик по кнопке [data-remove] удаляет задачу через делегирование', test: ({ doc, cleanJs }) => {
        const before = doc.querySelectorAll('#todo-list li').length;
        const btn = doc.querySelector('#todo-list [data-remove]');
        if (!btn) return false;
        btn.click();
        return /closest\s*\(/.test(cleanJs) && doc.querySelectorAll('#todo-list li').length === before - 1;
      }, hint: 'Используйте `e.target.closest("[data-remove]")` на `#todo-list`.' },
    ],
    quiz: [
      { q: 'Почему делегирование на `<ul>` лучше, чем `addEventListener` на каждом `<li>` отдельно?', options: ['Один слушатель экономит память и автоматически работает для новых добавленных элементов', 'Иначе `<li>` нельзя стилизовать', '`<li>` не поддерживает событие `click`'], answer: 0, explanation: 'Благодаря всплытию событий (bubbling) клик с любого нового элемента доходит до родителя.' },
    ],
  },

  // ==================== LESSON 21: JS localStorage, JSON и таймер ====================
  {
    id: 'web-b2-js-storage-timer',
    moduleId: 'web-b2-js',
    num: 21,
    track: 'SYNTAX',
    title: 'JS: localStorage, JSON и интервальный таймер',
    duration: '12 мин',
    xp: 90,
    level: 'Блок 2 · Синтаксис',
    summary: 'Последний кирпичик перед тремя проектами: сохраняем объект настроек в `localStorage` через `JSON.stringify` / `JSON.parse` и запускаем управляемый секундомер на `setInterval` / `clearInterval`.',
    theory: [
      {
        "heading": "Разбор конструкций урока",
        "concepts": [
          {
            "name": "localStorage + JSON + setInterval / clearInterval",
            "tag": "API",
            "subtitle": "Сохранение черновика и управляемый таймер",
            "what": "Сохраняем объект заметки строкой JSON в `localStorage` и запускаем секундомер с защитой от повторного старта (`if (timerId !== null) return;`).",
            "syntax": "localStorage.setItem('vb_note', JSON.stringify({ text }));\nconst saved = JSON.parse(localStorage.getItem('vb_note') || 'null');\n\nlet timerId = null;\nstartBtn.addEventListener('click', () => {\n  if (timerId !== null) return;\n  timerId = setInterval(() => { seconds += 1; secEl.textContent = seconds; }, 1000);\n});\nstopBtn.addEventListener('click', () => { clearInterval(timerId); timerId = null; });",
            "where": [
              "Автосохранение темы, корзины и черновика во всех 3 проектах Блока 3.",
              "Живой обратный отсчёт до Нового года в Проекте 3."
            ],
            "usage": {
              "lang": "javascript",
              "code": "try {\n  const saved = JSON.parse(localStorage.getItem('vb_note') || 'null');\n  if (saved?.text) noteInput.value = saved.text;\n} catch {}",
              "note": "Всегда оборачивайте `JSON.parse()` в `try / catch`."
            }
          }
        ]
      }
    ],
    keyTakeaways: [
      'Все три проекта в Блоке 3 используют `localStorage` + `JSON`, а Проект 3 (Письмо Деду Морозу) — живой таймер обратного отсчёта на `setInterval`!',
    ],
    taskIntro:
      'В **script.js**: 1) при клике на `#save-btn` сохраняйте объект `{ text: noteInput.value }` в `localStorage` под ключом `"vb_note"` через `JSON.stringify` и выводите статус в `#status`; 2) при старте скрипта восстанавливайте текст из `localStorage` через `JSON.parse`; 3) реализуйте старт/стоп секундомера (`#start-btn` / `#stop-btn`) через `setInterval` и `clearInterval`, обновляя `#sec`.',
    bonusChallenge: 'Добавьте кнопку сброса секундомера в `0` и сохраняйте дату последнего сохранения через `new Date().toLocaleTimeString()`.',
    hints: [
      '`localStorage.setItem("vb_note", JSON.stringify({ text: noteInput.value }));`',
      '`if (!timerId) { timerId = setInterval(() => { seconds += 1; secEl.textContent = seconds; }, 1000); }`',
      'В `#stop-btn`: `clearInterval(timerId); timerId = null;`.',
    ],
    defaultTab: 'js',
    starterHtml: `<div class="panel">
  <h3>Черновик + Секундомер</h3>
  <div class="row">
    <input id="note-input" type="text" placeholder="Введите заметку…" />
    <button id="save-btn" type="button">Сохранить</button>
  </div>
  <p id="status" class="muted">Ещё не сохранено</p>
  <hr />
  <div class="row">
    <strong>Секунд: <span id="sec">0</span></strong>
    <button id="start-btn" type="button">Старт</button>
    <button id="stop-btn" type="button" class="ghost">Стоп</button>
  </div>
</div>`,
    starterCss: `.panel { max-width: 400px; padding: 18px; border-radius: 14px; border: 1px solid #cbd5e1; background: #fff; font-family: system-ui, sans-serif; }
.row { display: flex; align-items: center; gap: 8px; }
#note-input { flex: 1; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
button { padding: 8px 12px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }
button.ghost { background: #e2e8f0; color: #0f172a; }
.muted { font-size: 12.5px; color: #64748b; }`,
    starterJs: `const noteInput = document.querySelector('#note-input');
const saveBtn = document.querySelector('#save-btn');
const statusEl = document.querySelector('#status');
const secEl = document.querySelector('#sec');
const startBtn = document.querySelector('#start-btn');
const stopBtn = document.querySelector('#stop-btn');

// 1. Восстановление и сохранение JSON в localStorage ('vb_note')
// 2. Таймер на setInterval / clearInterval
`,
    solutionHtml: `<div class="panel">
  <h3>Черновик + Секундомер</h3>
  <div class="row">
    <input id="note-input" type="text" placeholder="Введите заметку…" />
    <button id="save-btn" type="button">Сохранить</button>
  </div>
  <p id="status" class="muted">Ещё не сохранено</p>
  <hr />
  <div class="row">
    <strong>Секунд: <span id="sec">0</span></strong>
    <button id="start-btn" type="button">Старт</button>
    <button id="stop-btn" type="button" class="ghost">Стоп</button>
  </div>
</div>`,
    solutionCss: `.panel { max-width: 400px; padding: 18px; border-radius: 14px; border: 1px solid #cbd5e1; background: #fff; font-family: system-ui, sans-serif; }
.row { display: flex; align-items: center; gap: 8px; }
#note-input { flex: 1; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
button { padding: 8px 12px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }
button.ghost { background: #e2e8f0; color: #0f172a; }
.muted { font-size: 12.5px; color: #64748b; }`,
    solutionJs: `const noteInput = document.querySelector('#note-input');
const saveBtn = document.querySelector('#save-btn');
const statusEl = document.querySelector('#status');
const secEl = document.querySelector('#sec');
const startBtn = document.querySelector('#start-btn');
const stopBtn = document.querySelector('#stop-btn');

try {
  const saved = JSON.parse(localStorage.getItem('vb_note') || 'null');
  if (saved?.text) {
    noteInput.value = saved.text;
    statusEl.textContent = 'Восстановлено из localStorage';
  }
} catch {}

saveBtn.addEventListener('click', () => {
  const payload = { text: noteInput.value.trim(), savedAt: new Date().toLocaleTimeString() };
  localStorage.setItem('vb_note', JSON.stringify(payload));
  statusEl.textContent = \`Сохранено в \${payload.savedAt}\`;
});

let seconds = 0;
let timerId = null;

startBtn.addEventListener('click', () => {
  if (timerId !== null) return;
  timerId = setInterval(() => {
    seconds += 1;
    secEl.textContent = seconds;
  }, 1000);
});

stopBtn.addEventListener('click', () => {
  clearInterval(timerId);
  timerId = null;
});`,
    checks: [
      { id: 'c1', label: 'Используются JSON.stringify и JSON.parse', test: ({ cleanJs }) => /JSON\.stringify\s*\(/.test(cleanJs) && /JSON\.parse\s*\(/.test(cleanJs), hint: 'Сериализуйте объект через `JSON.stringify` и читайте через `JSON.parse`.' },
      { id: 'c2', label: 'Клик по #save-btn сохраняет данные в localStorage под ключом vb_note', test: ({ doc, win }) => {
        const inp = doc.querySelector('#note-input');
        const btn = doc.querySelector('#save-btn');
        if (!inp || !btn) return false;
        inp.value = 'Привет, localStorage!';
        btn.click();
        const raw = win.localStorage.getItem('vb_note') || '';
        return raw.includes('Привет, localStorage!');
      }, hint: 'Сохраните через `localStorage.setItem("vb_note", JSON.stringify({ text: noteInput.value }))`.' },
      { id: 'c3', label: 'Таймер использует setInterval и clearInterval', test: ({ cleanJs }) => /setInterval\s*\(/.test(cleanJs) && /clearInterval\s*\(/.test(cleanJs), hint: 'Запускайте интервал по `#start-btn` и останавливайте по `#stop-btn`.' },
    ],
    quiz: [
      { q: 'Что произойдёт, если нажать «Старт» 3 раза подряд без проверки `if (timerId !== null) return;`?', options: ['Ничего лишнего', 'Запустятся 3 параллельных интервала, и секундомер побежит в 3 раза быстрее', 'Таймер остановится'], answer: 1, explanation: 'Каждый вызов `setInterval` создаёт новый независимый таймер — поэтому всегда проверяйте, не запущен ли он уже.' },
    ],
  },
];

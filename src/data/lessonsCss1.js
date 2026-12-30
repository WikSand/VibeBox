export const LESSONS_CSS_1 = [
  // ======================== MODULE 4: ОСНОВЫ CSS, СЕЛЕКТОРЫ И КАСКАД ========================
  {
    id: 'css-intro',
    moduleId: 'css-basics',
    num: 15,
    track: 'CSS',
    title: 'Что такое CSS: синтаксис правил и способы подключения',
    duration: '10 мин',
    xp: 65,
    level: 'Начальный',
    summary:
      'CSS (Cascading Style Sheets — каскадные таблицы стилей) отвечает за визуальное оформление HTML: цвета, шрифты, отступы, сетки и анимации. Изучите анатомию CSS-правила и 3 способа подключения стилей.',
    sources: [
      {
        provider: 'MDN',
        title: 'What is CSS? & Getting started with CSS',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/What_is_CSS',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Syntax & How To Add CSS',
        url: 'https://www.w3schools.com/css/css_syntax.asp',
      },
    ],
    theory: [
      {
        heading: 'Анатомия CSS-правила',
        paragraphs: [
          'Каждое правило CSS состоит из **селектора** (кого стилизуем) и **блока объявлений** в фигурных скобках `{ ... }`. Внутри пишутся пары **`свойство: значение;`**, разделённые точкой с запятой.',
        ],
        code: {
          lang: 'css',
          title: 'Структура правила CSS и комментарий',
          snippet: `/* Это CSS-комментарий */\nh1 {\n  color: #0284c7;      /* свойство: значение; */\n  font-size: 32px;\n  text-align: center;\n}`,
        },
        callout: {
          type: 'info',
          title: 'Как браузер реагирует на ошибку в CSS?',
          text: 'По спецификации MDN, CSS «отказоустойчив»: если браузер встречает неизвестное свойство или опечатку (например `colro: red`), он **просто игнорирует эту строку** и продолжает выполнять остальные правила.',
        },
      },
      {
        heading: '3 способа подключить CSS к HTML',
        table: {
          headers: ['Способ', 'Как выглядит', 'Оценка'],
          rows: [
            ['Внешний (External)', '<link rel="stylesheet" href="style.css"> в <head>', '✅ Лучший! Один файл для всего сайта, кэшируется'],
            ['Внутренний (Internal)', '<style>h1 { color: blue; }</style> в <head>', '🟡 Для одностраничных примеров и писем'],
            ['Встроенный (Inline)', '<h1 style="color: blue;">Привет</h1>', '⚠️ Избегайте: смешивает код и сложно переопределять'],
          ],
        },
      },
    ],
    keyTakeaways: [
      'Синтаксис: `селектор { свойство: значение; }` — не забывайте двоеточие `:` и точку с запятой `;`.',
      'В CSS комментарии пишутся только через `/* ... */` (символы `//` не работают!).',
      'В реальных проектах всегда используйте внешний файл стилей (`style.css`).',
    ],
    taskIntro:
      'Перейдите на вкладку **style.css** и оформите готовую визитку: задайте фон для `body`, цвет и выравнивание по центру для `h1`, размер шрифта `18px` для `p` и добавьте CSS-комментарий `/* ... */`.',
    bonusChallenge:
      'Добавьте плашку `.badge` со светло-голубым фоном, скруглением `border-radius: 999px` и отступами `padding: 4px 12px`.',
    defaultTab: 'css',
    starterHtml: `<div class="hero">
  <span class="badge">HTML + CSS</span>
  <h1>Мой первый стиль на CSS</h1>
  <p>Каскадные таблицы стилей превращают сухой текст в красивый интерфейс.</p>
</div>`,
    starterCss: `/* Оформите body, h1 и p ниже */
.hero {
  max-width: 560px;
  margin: 24px auto;
  padding: 28px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}
.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: #0369a1;
  background: #e0f2fe;
  padding: 4px 10px;
  border-radius: 999px;
}
`,
    solutionHtml: `<div class="hero">
  <span class="badge">HTML + CSS</span>
  <h1>Мой первый стиль на CSS</h1>
  <p>Каскадные таблицы стилей превращают сухой текст в красивый интерфейс.</p>
</div>`,
    solutionCss: `/* Основные стили страницы */
body {
  background-color: #f1f5f9;
}

.hero {
  max-width: 560px;
  margin: 24px auto;
  padding: 28px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: #0369a1;
  background: #e0f2fe;
  padding: 4px 10px;
  border-radius: 999px;
}

h1 {
  color: #0284c7;
  text-align: center;
}

p {
  font-size: 18px;
  color: #334155;
  text-align: center;
}`,
    hints: [
      'Для фона `body` напишите: `body { background-color: #f1f5f9; }`.',
      'Для `h1`: `h1 { color: #0284c7; text-align: center; }`.',
      'Для `p`: `p { font-size: 18px; }`.',
    ],
    checks: [
      { id: 'bg', label: 'Для body задан цвет фона (отличный от белого)', type: 'computed', selector: 'body', prop: 'background-color', notDefault: ['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)', 'transparent'], hint: 'Задайте `body { background-color: #f1f5f9; }`.' },
      { id: 'h1-color', label: 'Для h1 задан цвет текста (color)', type: 'computed', selector: 'h1', prop: 'color', notDefault: ['rgb(0, 0, 0)', 'rgb(30, 41, 59)'], hint: 'Например: `h1 { color: #0284c7; }`.' },
      { id: 'h1-center', label: 'Заголовок h1 выровнен по центру (text-align: center)', type: 'computed', selector: 'h1', prop: 'text-align', equals: 'center', hint: 'Добавьте `text-align: center;` в правило `h1`.' },
      { id: 'p-size', label: 'Для абзаца p установлен размер шрифта от 18px', type: 'computed', selector: 'p', prop: 'font-size', minPx: 18, hint: 'Напишите `p { font-size: 18px; }`.' },
      { id: 'comment', label: 'В CSS есть комментарий /* ... */', type: 'cssRegex', regex: /\/\*[\s\S]+?\*\//, includeComments: true, hint: 'Добавьте `/* мой комментарий */`.' },
    ],
    quiz: [
      {
        q: 'Как правильно записать комментарий в CSS-файле?',
        options: ['// комментарий', '<!-- комментарий -->', '/* комментарий */', '# комментарий'],
        answer: 2,
        explanation: 'В стандартном CSS поддерживаются только многострочные/однострочные комментарии `/* ... */`.',
      },
      {
        q: 'Какой способ подключения CSS считается лучшей практикой для реальных сайтов?',
        options: ['Inline-атрибут style="..."', 'Внешний файл через <link rel="stylesheet">', 'Тег <font>', 'Только через JavaScript'],
        answer: 1,
        explanation: 'Внешний CSS отделяет оформление от структуры, переиспользуется на всех страницах и кэшируется браузером.',
      },
      {
        q: 'Что произойдёт, если в CSS-свойстве допущена опечатка (`pading: 10px;`)?',
        options: [
          'Страница вообще не загрузится',
          'Весь CSS-файл перестанет работать',
          'Браузер проигнорирует только ошибочную строку и применит остальные правила',
          'Браузер сам исправит опечатку',
        ],
        answer: 2,
        explanation: 'Благодаря отказоустойчивости CSS новые свойства не ломают старые браузеры.',
      },
    ],
  },

  {
    id: 'css-selectors',
    moduleId: 'css-basics',
    num: 16,
    track: 'CSS',
    title: 'Селекторы, комбинаторы и селекторы атрибутов',
    duration: '15 мин',
    xp: 85,
    level: 'Начальный',
    summary:
      'Селекторы — это «адреса», по которым CSS находит нужные HTML-элементы. Разберём базовые селекторы (тег, `.class`, `#id`, `*`), группировку, 4 комбинатора (` `, `>`, `+`, `~`) и выбор по атрибутам `[attr]`.',
    sources: [
      {
        provider: 'MDN',
        title: 'Basic selectors, Attribute selectors & Combinators',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Basic_selectors',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Selectors & Combinators',
        url: 'https://www.w3schools.com/css/css_selectors.asp',
      },
    ],
    theory: [
      {
        heading: 'Базовые селекторы',
        table: {
          headers: ['Селектор', 'Пример', 'Что выбирает'],
          rows: [
            ['Универсальный', '*', 'Все элементы на странице'],
            ['По тегу (type)', 'p, h2', 'Все абзацы и заголовки h2 (через запятую — группировка)'],
            ['По классу', '.card', 'Все элементы с `class="card"` (можно применять многократно!)'],
            ['По ID', '#header', 'Уникальный элемент с `id="header"`'],
            ['По атрибуту', 'a[target="_blank"]', 'Ссылки, открывающиеся в новой вкладке (`^=` начало, `$=` конец, `*=` содержит)'],
          ],
        },
      },
      {
        heading: '4 комбинатора CSS (связи в DOM-дереве)',
        table: {
          headers: ['Комбинатор', 'Запись', 'Кого выбирает'],
          rows: [
            ['Потомок (пробел)', '.menu a', 'Все `<a>` внутри `.menu` на ЛЮБОЙ глубине'],
            ['Прямой потомок', 'ul > li', 'Только `<li>`, вложенные непосредственно в `<ul>`'],
            ['Следующий сосед', 'h2 + p', 'Первый `<p>`, идущий СРАЗУ после `<h2>`'],
            ['Все следующие соседи', 'h2 ~ p', 'Все `<p>`, идущие после `<h2>` внутри одного родителя'],
          ],
        },
        code: {
          lang: 'css',
          title: 'Примеры комбинаторов и атрибутов',
          snippet: `/* Только прямые дочерние li */\n.nav > li { display: inline-block; }\n\n/* Первый абзац сразу после h2 — делаем лид-текстом */\nh2 + p { font-weight: 600; color: #0f172a; }\n\n/* Все внешние ссылки, начинающиеся с https:// */\na[href^="https://"] { color: #0284c7; }\n\n/* Обязательные поля формы */\ninput[required] { border-left: 3px solid #f97316; }`,
        },
      },
    ],
    keyTakeaways: [
      'Для стилизации в 95% случаев выбирайте **классы** (`.btn`, `.card`), а не `#id` — их легко переиспользовать.',
      '`A B` ищет на любой глубине, `A > B` — только прямых детей.',
      '`[href^="https"]` (начинается с), `[href$=".pdf"]` (заканчивается на), `[title*="код"]` (содержит).',
    ],
    taskIntro:
      'Не меняя HTML, напишите в **style.css** точные селекторы: выделите `#hero-title`, карточки `.card`, **только прямые** `> li` списка `.tags`, первый абзац сразу после `h2` (`h2 + p`) и внешнюю ссылку по атрибуту `a[href^="https://"]`.',
    bonusChallenge:
      'Загляните во вкладку **«Тренажёр» → «CSS-селекторы»** — там целая интерактивная игра на 12 уровней!',
    defaultTab: 'css',
    starterHtml: `<h1 id="hero-title">Каталог статей</h1>

<div class="card">
  <h2>Селекторы в CSS</h2>
  <p>Этот первый абзац сразу после h2 должен стать жирным (font-weight: 700).</p>
  <p>А второй абзац пусть остаётся обычным.</p>
  <a href="#local">Внутренняя ссылка</a> ·
  <a href="https://developer.mozilla.org/">Читать на MDN ↗</a>
</div>

<ul class="tags">
  <li>HTML5</li>
  <li>CSS3
    <ul>
      <li>Вложенный пункт (не прямой ребёнок .tags!)</li>
    </ul>
  </li>
</ul>`,
    starterCss: `/* 1. Задайте цвет для #hero-title */

/* 2. Задайте фон, padding и рамку для .card */

/* 3. Сделайте h2 + p жирным (font-weight: 700) */

/* 4. Задайте .tags > li оранжевую левую полосу или цвет */

/* 5. Стилизуйте только внешнюю ссылку a[href^="https://"] */
`,
    solutionHtml: `<h1 id="hero-title">Каталог статей</h1>

<div class="card">
  <h2>Селекторы в CSS</h2>
  <p>Этот первый абзац сразу после h2 должен стать жирным (font-weight: 700).</p>
  <p>А второй абзац пусть остаётся обычным.</p>
  <a href="#local">Внутренняя ссылка</a> ·
  <a href="https://developer.mozilla.org/">Читать на MDN ↗</a>
</div>

<ul class="tags">
  <li>HTML5</li>
  <li>CSS3
    <ul>
      <li>Вложенный пункт (не прямой ребёнок .tags!)</li>
    </ul>
  </li>
</ul>`,
    solutionCss: `#hero-title {
  color: #0369a1;
}

.card {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  padding: 18px;
  border-radius: 12px;
}

h2 + p {
  font-weight: 700;
  color: #0f172a;
}

.tags > li {
  color: #ea580c;
  font-weight: 600;
}

.tags ul li {
  color: #475569;
  font-weight: 400;
}

a[href^="https://"] {
  color: #059669;
  font-weight: 700;
}`,
    hints: [
      'Используйте `#hero-title { color: #0369a1; }` для ID и `.card { background: #f8fafc; padding: 16px; }` для класса.',
      'Комбинатор следующего соседа: `h2 + p { font-weight: 700; }` — он выберет только первый `<p>`!',
      'Комбинатор прямого потомка: `.tags > li { color: #ea580c; }`. Внешняя ссылка: `a[href^="https://"] { color: #059669; }`.',
    ],
    checks: [
      { id: 'id-sel', label: 'Задан цвет для #hero-title', type: 'computed', selector: '#hero-title', prop: 'color', notDefault: ['rgb(0, 0, 0)', 'rgb(30, 41, 59)'], hint: 'Напишите `#hero-title { color: #0369a1; }`.' },
      { id: 'class-sel', label: 'Для .card заданы padding (от 12px) и фон', test: ({ doc, win }) => {
        const el = doc.querySelector('.card');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return parseFloat(cs.paddingTop) >= 12 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)';
      }, hint: 'Задайте `.card { padding: 16px; background: #f8fafc; }`.' },
      { id: 'adj-sel', label: 'Использован h2 + p: первый абзац жирный, а второй — нет', test: ({ doc, win, cleanCss }) => {
        const ps = doc.querySelectorAll('.card p');
        if (ps.length < 2) return false;
        const w1 = parseInt(win.getComputedStyle(ps[0]).fontWeight, 10);
        const w2 = parseInt(win.getComputedStyle(ps[1]).fontWeight, 10);
        return /h2\s*\+\s*p/i.test(cleanCss) && w1 >= 600 && w2 < 600;
      }, hint: 'Напишите `h2 + p { font-weight: 700; }`.' },
      { id: 'child-sel', label: 'Использован дочерний комбинатор .tags > li', type: 'cssRegex', regex: /\.tags\s*>\s*li\s*\{[^}]+\}/i, hint: 'Напишите правило `.tags > li { color: #ea580c; }`.' },
      { id: 'attr-sel', label: 'Внешняя ссылка выбрана через селектор атрибута a[href^="https"]', type: 'cssRegex', regex: /a\[href\^=["']https/i, hint: 'Напишите `a[href^="https://"] { color: #059669; }`.' },
    ],
    quiz: [
      {
        q: 'Какой комбинатор выбирает ТОЛЬКО прямых дочерних потомков?',
        options: ['Пробел (A B)', 'Стрелка (A > B)', 'Плюс (A + B)', 'Тильда (A ~ B)'],
        answer: 1,
        explanation: '`A > B` выбирает только непосредственных детей элемента `A`.',
      },
      {
        q: 'Что выберет селектор `a[href$=".pdf"]`?',
        options: [
          'Ссылки, начинающиеся с .pdf',
          'Ссылки, у которых href заканчивается на .pdf',
          'Все ссылки на странице',
          'Ссылки с ценой в долларах',
        ],
        answer: 1,
        explanation: 'Оператор `$=` означает «значение атрибута заканчивается на...».',
      },
      {
        q: 'Что выберет `div + p`?',
        options: [
          'Все `<p>` внутри `<div>`',
          'Все `<div>` и все `<p>`',
          'Первый `<p>`, идущий сразу после `<div>` на том же уровне',
          'Последний `<p>` в документе',
        ],
        answer: 2,
        explanation: '`+` (next-sibling combinator) выбирает элемент, следующий непосредственно за указанным.',
      },
    ],
  },

  {
    id: 'css-pseudo',
    moduleId: 'css-basics',
    num: 17,
    track: 'CSS',
    title: 'Псевдоклассы (:hover, :nth-child) и псевдоэлементы (::before, ::after)',
    duration: '13 мин',
    xp: 80,
    level: 'Базовый',
    summary:
      'Псевдоклассы (одно двоеточие `:`) описывают **состояние** или позицию элемента, а псевдоэлементы (двойное `::`) позволяют стилизовать **часть** элемента или вставить декоративное содержимое без лишнего HTML.',
    sources: [
      {
        provider: 'MDN',
        title: 'Pseudo-classes and pseudo-elements',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Pseudo_classes_and_elements',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Pseudo-classes & Pseudo-elements',
        url: 'https://www.w3schools.com/css/css_pseudo_classes.asp',
      },
    ],
    theory: [
      {
        heading: 'Популярные псевдоклассы (:)',
        table: {
          headers: ['Псевдокласс', 'Когда срабатывает'],
          rows: [
            [':hover', 'При наведении курсора мыши'],
            [':focus / :focus-visible', 'Когда элемент в фокусе (клик или клавиша `Tab`)'],
            [':active', 'В момент нажатия кнопки мыши'],
            [':first-child / :last-child', 'Первый / последний ребёнок родителя'],
            [':nth-child(even / odd / 2n+1)', 'Каждый чётный, нечётный или N-й элемент'],
            [':not(.active)', 'Все элементы, НЕ подходящие под селектор внутри'],
            [':checked / :disabled', 'Отмеченный чекбокс/радио или отключённое поле'],
          ],
        },
      },
      {
        heading: 'Псевдоэлементы (::)',
        bullets: [
          '**`::before`** и **`::after`** — создают виртуальные элементы в начале/конце блока. **Обязательно** требуют свойства `content: ""` (иначе не появятся!).',
          '**`::first-letter`** и **`::first-line`** — первая буква (буквица) и первая строка абзаца.',
          '**`::placeholder`** — стиль текста-подсказки внутри `<input>`/`<textarea>`.',
          '**`::selection`** — цвет выделения текста пользователем.',
        ],
        code: {
          lang: 'css',
          title: 'Живая кнопка и галочка через ::before',
          snippet: `.btn:hover { background: #0369a1; transform: translateY(-1px); }\n.btn:active { transform: translateY(0); }\n\n.checklist li:nth-child(odd) { background: #f1f5f9; }\n.checklist li::before {\n  content: "✓ ";\n  color: #10b981;\n  font-weight: 700;\n}`,
        },
      },
    ],
    keyTakeaways: [
      'Псевдокласс = одно двоеточие (`:hover`), псевдоэлемент = два (`::before`).',
      'Для `::before` и `::after` **всегда** указывайте `content: "..."` (даже если это пустая строка `""`).',
      'Помните порядок состояний ссылок (мнемоника **LVHA**): `:link` → `:visited` → `:hover` → `:active`.',
    ],
    taskIntro:
      'Оживите чек-лист и кнопку: добавьте `.btn:hover`, раскрасьте чётные строки `.list li:nth-child(even)`, добавьте иконку галочки через `.list li::before` (`content`) и выделите первую букву абзаца `.lead::first-letter` (или стилизуйте `input:focus`).',
    bonusChallenge:
      'Добавьте `.badge::after { content: "NEW"; ... }` и кастомный цвет выделения текста `::selection`.',
    defaultTab: 'css',
    starterHtml: `<p class="lead">Отмечайте прогресс каждый день — регулярная практика по 20 минут даёт потрясающий результат.</p>

<ul class="list">
  <li>Изучить семантику HTML5</li>
  <li>Разобраться с CSS-селекторами</li>
  <li>Освоить псевдоклассы и псевдоэлементы</li>
  <li>Собрать первый проект</li>
</ul>

<input class="field" type="text" placeholder="Новая цель..." />
<button class="btn" type="button">Добавить задачу</button>`,
    starterCss: `.list { list-style: none; padding: 0; max-width: 420px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
.list li { padding: 10px 14px; }
.field { padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; margin-right: 8px; }
.btn { padding: 9px 16px; background: #0284c7; color: #fff; border: 0; border-radius: 8px; font-weight: 600; cursor: pointer; transition: 0.2s; }

/* 1. .btn:hover — измените фон при наведении */

/* 2. .list li:nth-child(even) — фон для чётных строк */

/* 3. .list li::before — вставьте content: "✓ " зелёного цвета */

/* 4. .field:focus — подсветка при фокусе */
`,
    solutionHtml: `<p class="lead">Отмечайте прогресс каждый день — регулярная практика по 20 минут даёт потрясающий результат.</p>

<ul class="list">
  <li>Изучить семантику HTML5</li>
  <li>Разобраться с CSS-селекторами</li>
  <li>Освоить псевдоклассы и псевдоэлементы</li>
  <li>Собрать первый проект</li>
</ul>

<input class="field" type="text" placeholder="Новая цель..." />
<button class="btn" type="button">Добавить задачу</button>`,
    solutionCss: `.lead::first-letter {
  font-size: 26px;
  font-weight: 700;
  color: #f97316;
}
.list { list-style: none; padding: 0; max-width: 420px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
.list li { padding: 10px 14px; }
.list li:nth-child(even) {
  background-color: #f1f5f9;
}
.list li::before {
  content: "✓ ";
  color: #10b981;
  font-weight: 700;
}
.field { padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; margin-right: 8px; }
.field:focus {
  outline: 2px solid #38bdf8;
  border-color: #0284c7;
}
.btn { padding: 9px 16px; background: #0284c7; color: #fff; border: 0; border-radius: 8px; font-weight: 600; cursor: pointer; transition: 0.2s; }
.btn:hover {
  background-color: #0369a1;
}`,
    hints: [
      'Добавьте `.btn:hover { background-color: #0369a1; }`.',
      'Для зебры: `.list li:nth-child(even) { background-color: #f1f5f9; }`.',
      'Для галочки: `.list li::before { content: "✓ "; color: #10b981; font-weight: 700; }`.',
    ],
    checks: [
      { id: 'hover', label: 'Описано правило .btn:hover с изменением стиля', type: 'cssRegex', regex: /\.btn:hover\s*\{[^}]+\}/i, hint: 'Напишите `.btn:hover { background-color: #0369a1; }`.' },
      { id: 'nth', label: 'Чётные пункты .list li:nth-child(even) имеют фон', test: ({ doc, win, cleanCss }) => {
        const items = doc.querySelectorAll('.list li');
        if (items.length < 2) return false;
        const bg1 = win.getComputedStyle(items[0]).backgroundColor;
        const bg2 = win.getComputedStyle(items[1]).backgroundColor;
        return /:nth-child\(\s*(even|2n)\s*\)/i.test(cleanCss) && bg2 !== bg1;
      }, hint: 'Добавьте `.list li:nth-child(even) { background: #f1f5f9; }`.' },
      { id: 'before', label: 'Добавлен псевдоэлемент ::before со свойством content', type: 'cssRegex', regex: /::before\s*\{[^}]*content\s*:/i, hint: 'Напишите `.list li::before { content: "✓ "; color: #10b981; }`.' },
      { id: 'focus', label: 'Оформлено состояние фокуса :focus для поля ввода', type: 'cssRegex', regex: /:focus(?:-visible)?\s*\{[^}]+\}/i, hint: 'Напишите `.field:focus { outline: 2px solid #38bdf8; }`.' },
    ],
    quiz: [
      {
        q: 'Без какого свойства псевдоэлементы `::before` и `::after` вообще НЕ отобразятся?',
        options: ['display', 'width', 'content', 'position'],
        answer: 2,
        explanation: 'Свойство `content` (хотя бы `content: ""`) обязательно для генерации псевдоэлементов `::before` и `::after`.',
      },
      {
        q: 'В каком правильном порядке рекомендуется писать псевдоклассы ссылок (мнемоника LVHA)?',
        options: [
          ':hover, :active, :link, :visited',
          ':link, :visited, :hover, :active',
          ':active, :hover, :visited, :link',
          'Порядок никогда не влияет',
        ],
        answer: 1,
        explanation: 'Из-за каскада CSS правило `:hover` должно идти после `:link` и `:visited`, а `:active` — самым последним.',
      },
      {
        q: 'Что выберет `li:nth-child(3n)`?',
        options: ['Только 3-й элемент', 'Первые 3 элемента', 'Каждый третий элемент (3, 6, 9...)', 'Все, кроме 3-го'],
        answer: 2,
        explanation: 'Формула `3n` подставляет n = 1, 2, 3... → 3, 6, 9 и т.д.',
      },
    ],
  },

  {
    id: 'css-cascade',
    moduleId: 'css-basics',
    num: 18,
    track: 'CSS',
    title: 'Каскад, специфичность и наследование (калькулятор)',
    duration: '14 мин',
    xp: 90,
    level: 'Средний',
    widget: 'specificity',
    summary:
      'Почему иногда CSS-правило «не срабатывает»? Всё решают три фундаментальных механизма, описанных в MDN (Handling conflicts): **каскад** (порядок), **специфичность** (вес селектора) и **наследование**.',
    sources: [
      {
        provider: 'MDN',
        title: 'Handling conflicts (Cascade, specificity, inheritance)',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Specificity & Inheritance',
        url: 'https://www.w3schools.com/css/css_specificity.asp',
      },
    ],
    theory: [
      {
        heading: 'Как считается специфичность: (ID, Class, Element)',
        paragraphs: [
          'Когда два правила спорят за одно свойство одного элемента, побеждает правило с **большим весом (специфичностью)**. Вес записывается как тройка `(A, B, C)` — сравнивают слева направо (как версии 1.0.0 > 0.99.0!):',
        ],
        table: {
          headers: ['Уровень', 'Пример', 'Вес (A, B, C)'],
          rows: [
            ['Универсальный `*` и комбинаторы', '*, >, +, ~', '(0, 0, 0)'],
            ['Теги и псевдоэлементы', 'p, h1, ::before', '(0, 0, 1)'],
            ['Классы, атрибуты, псевдоклассы', '.btn, [type="text"], :hover', '(0, 1, 0)'],
            ['Идентификаторы (ID)', '#nav', '(1, 0, 0)'],
            ['Inline-стиль в HTML', 'style="color: red"', 'Перебивает любые селекторы (1,0,0,0)'],
            ['!important', 'color: red !important;', '⚠️ Ломает каскад — используйте в крайнем случае!'],
          ],
        },
        callout: {
          type: 'warn',
          title: 'Осторожно с !important',
          text: 'Один `#id` сильнее даже 100 классов! А `!important` можно перебить только другим `!important` с ещё большей специфичностью. Лучше держите специфичность низкой (классы).',
        },
      },
      {
        heading: 'Порядок (каскад) и наследование',
        bullets: [
          '**Каскад:** при *одинаковой* специфичности побеждает правило, написанное **ниже** в файле CSS.',
          '**Наследуемые свойства:** `color`, `font-family`, `font-size`, `line-height`, `text-align` — задайте их на `body`, и они передадутся всем потомкам.',
          '**НЕ наследуемые свойства:** `border`, `margin`, `padding`, `background`, `width` — относятся только к самому элементу (при желании можно явно написать `inherit`).',
        ],
      },
    ],
    keyTakeaways: [
      'Считайте вес как `(ID, Class/Attr/Pseudo-class, Tag/Pseudo-element)` — поэкспериментируйте в калькуляторе ниже!',
      'При равном весе побеждает последнее правило.',
      'Свойства текста наследуются от родителя, а рамки/отступы/фоны — нет.',
    ],
    taskIntro:
      'Почините конфликты стилей **БЕЗ использования `!important`**: сделайте так, чтобы кнопка `.btn.btn-primary` была синей (`#0284c7`), заголовок внутри `#promo` — оранжевым (`#ea580c`), а ссылка `.inherit-link` унаследовала цвет родителя (`color: inherit`).',
    bonusChallenge:
      'Проверьте в интерактивном калькуляторе выше вес селектора `nav#top ul.menu > li.active a:hover`.',
    defaultTab: 'css',
    starterHtml: `<section id="promo" class="box">
  <h2 class="title">Спецпредложение</h2>
  <p>Этот текст и <a class="inherit-link" href="#info">эта ссылка</a> должны быть одного тёмно-зелёного цвета.</p>
  <button class="btn btn-primary" type="button">Купить курс</button>
</section>`,
    starterCss: `.box {
  padding: 20px;
  border-radius: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

/* Конфликт 1: #promo h2 (1,0,1) перебивает .title (0,1,0)! Исправьте без !important */
#promo h2 {
  color: #94a3b8;
}
.title {
  color: #ea580c;
}

/* Конфликт 2: кнопка должна быть #0284c7, но .btn написан ниже! */
.btn-primary {
  background-color: #0284c7;
}
.btn {
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
  background-color: #64748b;
}

/* 3. Заставьте .inherit-link унаследовать цвет родителя через color: inherit */
.inherit-link {
  font-weight: 700;
}`,
    solutionHtml: `<section id="promo" class="box">
  <h2 class="title">Спецпредложение</h2>
  <p>Этот текст и <a class="inherit-link" href="#info">эта ссылка</a> должны быть одного тёмно-зелёного цвета.</p>
  <button class="btn btn-primary" type="button">Купить курс</button>
</section>`,
    solutionCss: `.box {
  padding: 20px;
  border-radius: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

#promo .title {
  color: #ea580c;
}

.btn {
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
  background-color: #64748b;
}
.btn.btn-primary {
  background-color: #0284c7;
}

.inherit-link {
  color: inherit;
  font-weight: 700;
}`,
    hints: [
      'Удалите `!important` (он запрещён в этом задании).',
      'Для заголовка повысьте специфичность до `#promo .title` (вес 1,1,0 > 1,0,1) или уберите старое правило `#promo h2`.',
      'Для кнопки перенесите `.btn-primary` НИЖЕ `.btn` (или напишите `.btn.btn-primary`).',
      'Для ссылки добавьте `color: inherit;`.',
    ],
    checks: [
      { id: 'no-imp', label: 'В CSS НЕ используется !important', test: ({ cleanCss }) => !/!important/i.test(cleanCss), hint: 'Уберите `!important` и решите задачу через каскад и специфичность!' },
      { id: 'title-orange', label: 'Заголовок .title имеет оранжевый цвет #ea580c', type: 'computed', selector: '.title', prop: 'color', color: '#ea580c', hint: 'Сделайте селектор `#promo .title { color: #ea580c; }`.' },
      { id: 'btn-blue', label: 'Кнопка .btn-primary имеет синий фон #0284c7', type: 'computed', selector: '.btn-primary', prop: 'background-color', color: '#0284c7', hint: 'Перенесите `.btn-primary` ниже `.btn` или используйте `.btn.btn-primary`.' },
      { id: 'inherit', label: 'Ссылка .inherit-link наследует цвет родителя (color: inherit)', test: ({ doc, win, cleanCss }) => {
        const a = doc.querySelector('.inherit-link');
        const box = doc.querySelector('.box');
        if (!a || !box) return false;
        return /color\s*:\s*inherit/i.test(cleanCss) && win.getComputedStyle(a).color === win.getComputedStyle(box).color;
      }, hint: 'Добавьте `color: inherit;` в правило `.inherit-link`.' },
    ],
    quiz: [
      {
        q: 'Какой селектор победит по специфичности?',
        options: [
          'div ul li a span (5 тегов)',
          '.nav .item .link (3 класса)',
          '#header a (1 ID и 1 тег)',
          '*:hover',
        ],
        answer: 2,
        explanation: 'Вес `#header a` равен `(1, 0, 1)`, а `.nav .item .link` — `(0, 3, 0)`. Один ID всегда сильнее любого числа классов.',
      },
      {
        q: 'Какое из свойств НЕ наследуется от родителя по умолчанию?',
        options: ['color', 'font-family', 'border', 'line-height'],
        answer: 2,
        explanation: 'Рамки (`border`), отступы (`margin`, `padding`) и фоны не наследуются — иначе каждый вложенный `<span>` тоже получил бы рамку.',
      },
      {
        q: 'Что произойдёт, если два правила для `.card` имеют одинаковую специфичность?',
        options: [
          'Победит первое сверху',
          'Победит последнее снизу (каскад)',
          'Свойства смешаются',
          'Оба отменятся',
        ],
        answer: 1,
        explanation: 'При равном весе действует порядок в исходном коде — последнее объявление перезаписывает предыдущее.',
      },
    ],
  },

  // ======================== MODULE 5: БЛОЧНАЯ МОДЕЛЬ, ЦВЕТА, ТИПОГРАФИКА ========================
  {
    id: 'css-colors-units',
    moduleId: 'css-box-visual',
    num: 19,
    track: 'CSS',
    title: 'Цвета (HEX, RGB, HSL) и единицы измерения (px, rem, vw, clamp)',
    duration: '14 мин',
    xp: 80,
    level: 'Базовый',
    widget: 'colors',
    summary:
      'Разберём все современные способы записи цветов с прозрачностью (HEX, RGB/RGBA, HSL/HSLA) и главные единицы размеров CSS: абсолютные `px` и относительные `%`, `em`, `rem`, `vw`/`vh`, а также функции `calc()` и `clamp()`.',
    sources: [
      {
        provider: 'MDN',
        title: 'Values and units',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Colors & Units',
        url: 'https://www.w3schools.com/css/css_colors.asp',
      },
    ],
    theory: [
      {
        heading: 'Форматы цвета в CSS',
        bullets: [
          '**HEX:** `#0284c7` (3 пары шестнадцатеричных цифр RR, GG, BB; 8 цифр `#0284c780` добавляют прозрачность).',
          '**RGB / RGBA:** `rgb(2, 132, 199)` или полупрозрачный `rgba(2, 132, 199, 0.2)` (современная запись: `rgb(2 132 199 / 20%)`).',
          '**HSL / HSLA:** `hsl(200, 98%, 39%)` — **Hue** (тон 0–360°), **Saturation** (насыщенность %), **Lightness** (светлота %). Самый удобный формат для подбора оттенков!',
        ],
      },
      {
        heading: 'Единицы измерения и математические функции',
        table: {
          headers: ['Единица', 'Тип', 'От чего зависит / когда использовать'],
          rows: [
            ['px', 'Абсолютная', 'Тонкие рамки (`1px`), тени, мелкие фиксированные детали'],
            ['%', 'Относительная', 'Процент от размера родителя (`width: 80%`)'],
            ['rem', 'Относительная', 'От `font-size` тега `<html>` (по умолчанию 1rem = 16px). Лучшая для шрифтов!'],
            ['em', 'Относительная', 'От `font-size` текущего/родительского элемента. Удобна для `padding` кнопок'],
            ['vw / vh', 'Viewport', '1% ширины / высоты окна браузера (`min-height: 100vh`)'],
            ['calc() / clamp()', 'Функции', '`width: calc(100% - 40px)` · `font-size: clamp(1.2rem, 3vw, 2.5rem)`'],
          ],
        },
      },
    ],
    keyTakeaways: [
      'Для шрифтов используйте **`rem`** — тогда сайт уважает настройки масштаба шрифта пользователя в браузере!',
      'HSL позволяет легко делать hover-оттенки, меняя только последний параметр Lightness (например `45%` → `35%`).',
      '`clamp(min, ideal, max)` создаёт «резиновый» заголовок без единого медиа-запроса.',
    ],
    taskIntro:
      'Раскрасьте три плашки тремя разными форматами цвета (**HEX**, **RGBA** с полупрозрачностью и **HSL**), задайте заголовку `.fluid-title` размер в `rem` (или `clamp(...)`), а контейнеру `.panel` ширину через `%` или `calc()`.',
    bonusChallenge:
      'Поиграйте с интерактивным подборщиком цвета выше и скопируйте понравившийся HSL-оттенок в карточку `.swatch-hsl`.',
    defaultTab: 'css',
    starterHtml: `<div class="panel">
  <h1 class="fluid-title">Палитра и единицы CSS</h1>
  <div class="swatches">
    <div class="swatch swatch-hex">HEX цвет</div>
    <div class="swatch swatch-rgba">RGBA (полупрозрачный)</div>
    <div class="swatch swatch-hsl">HSL цвет</div>
  </div>
</div>`,
    starterCss: `.panel {
  /* Задайте ширину в % или calc(...) */
  padding: 1.5rem;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
}
.fluid-title {
  /* Задайте font-size в rem или clamp() */
  margin: 0 0 1rem;
}
.swatches { display: flex; gap: 12px; flex-wrap: wrap; }
.swatch {
  flex: 1;
  min-width: 120px;
  padding: 1.25rem;
  border-radius: 10px;
  font-weight: 700;
  text-align: center;
}
.swatch-hex { /* background в HEX */ }
.swatch-rgba { /* background в rgba(...) */ }
.swatch-hsl { /* background в hsl(...) */ }`,
    solutionHtml: `<div class="panel">
  <h1 class="fluid-title">Палитра и единицы CSS</h1>
  <div class="swatches">
    <div class="swatch swatch-hex">HEX цвет</div>
    <div class="swatch swatch-rgba">RGBA (полупрозрачный)</div>
    <div class="swatch swatch-hsl">HSL цвет</div>
  </div>
</div>`,
    solutionCss: `.panel {
  width: calc(100% - 32px);
  max-width: 680px;
  padding: 1.5rem;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
}
.fluid-title {
  font-size: clamp(1.4rem, 3vw, 2.2rem);
  margin: 0 0 1rem;
  color: #0f172a;
}
.swatches { display: flex; gap: 12px; flex-wrap: wrap; }
.swatch {
  flex: 1;
  min-width: 120px;
  padding: 1.25rem;
  border-radius: 10px;
  font-weight: 700;
  text-align: center;
}
.swatch-hex {
  background-color: #f97316;
  color: #ffffff;
}
.swatch-rgba {
  background-color: rgba(2, 132, 199, 0.2);
  color: #0369a1;
  border: 1px solid rgba(2, 132, 199, 0.45);
}
.swatch-hsl {
  background-color: hsl(160, 84%, 39%);
  color: #ffffff;
}`,
    hints: [
      'HEX: `.swatch-hex { background: #f97316; color: #fff; }`.',
      'RGBA: `.swatch-rgba { background: rgba(2, 132, 199, 0.25); }`.',
      'HSL: `.swatch-hsl { background: hsl(160, 84%, 39%); color: #fff; }`.',
      'Заголовок: `.fluid-title { font-size: 2rem; }` или `clamp(1.4rem, 3vw, 2.2rem)`.',
    ],
    checks: [
      { id: 'hex', label: 'Для .swatch-hex задан фон в формате HEX (#...)', type: 'cssRegex', regex: /\.swatch-hex\s*\{[^}]*background(?:-color)?\s*:\s*#[0-9a-f]{3,8}/i, hint: 'Например: `background: #f97316;`.' },
      { id: 'rgba', label: 'Для .swatch-rgba задан полупрозрачный фон rgba(...) / rgb(... / ...)', type: 'cssRegex', regex: /\.swatch-rgba\s*\{[^}]*background(?:-color)?\s*:\s*rgba?\([^)]*(?:,\s*0?\.\d+|\/\s*\d+%?|\/\s*0?\.\d+)\)/i, hint: 'Например: `background: rgba(2, 132, 199, 0.25);`.' },
      { id: 'hsl', label: 'Для .swatch-hsl задан фон в формате hsl(...)', type: 'cssRegex', regex: /\.swatch-hsl\s*\{[^}]*background(?:-color)?\s*:\s*hsla?\(/i, hint: 'Например: `background: hsl(160, 84%, 39%);`.' },
      { id: 'rem', label: 'Для .fluid-title задан font-size в rem (или clamp с rem)', type: 'cssRegex', regex: /\.fluid-title\s*\{[^}]*font-size\s*:[^;]*rem/i, hint: 'Напишите `font-size: 1.8rem;` или `clamp(1.4rem, 3vw, 2.2rem)`.' },
      { id: 'panel-w', label: 'Для .panel задана ширина в % или через calc()', type: 'cssRegex', regex: /\.panel\s*\{[^}]*width\s*:[^;]*(%|calc\()/i, hint: 'Добавьте `width: 90%;` или `width: calc(100% - 32px);`.' },
    ],
    quiz: [
      {
        q: 'Чему равен `1.5rem`, если у `<html>` стоит стандартный `font-size: 16px`?',
        options: ['15px', '20px', '24px', '32px'],
        answer: 2,
        explanation: '1.5 × 16px = 24px.',
      },
      {
        q: 'Что обозначает буква `L` в цветовой модели `HSL`?',
        options: ['Level', 'Lightness (светлота от 0% чёрного до 100% белого)', 'Length', 'Linear'],
        answer: 1,
        explanation: 'H = Hue (тон), S = Saturation (насыщенность), L = Lightness (светлота).',
      },
      {
        q: 'Какая функция позволяет написать `width: ...(100% - 40px)`?',
        options: ['math()', 'calc()', 'sum()', 'var()'],
        answer: 1,
        explanation: 'Внимание: вокруг знаков `+` и `-` внутри `calc()` обязательно ставьте пробелы!',
      },
    ],
  },

  {
    id: 'css-box-model',
    moduleId: 'css-box-visual',
    num: 20,
    track: 'CSS',
    title: 'Блочная модель CSS (Box Model) и box-sizing: border-box',
    duration: '15 мин',
    xp: 90,
    level: 'Базовый',
    widget: 'box-model',
    summary:
      'Пожалуй, **самая важная тема в CSS**: каждый элемент на странице — это прямоугольная коробка из 4 слоёв (`content`, `padding`, `border`, `margin`). Попробуйте интерактивную схему прямо внутри урока!',
    sources: [
      {
        provider: 'MDN',
        title: 'The box model',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Box Model & Box Sizing',
        url: 'https://www.w3schools.com/css/css_boxmodel.asp',
      },
    ],
    theory: [
      {
        heading: 'Четыре слоя коробки (изнутри наружу)',
        bullets: [
          '1. **Content (содержимое)** — текст, картинка, дочерние элементы (`width` / `height`).',
          '2. **Padding (внутренний отступ)** — воздух между контентом и рамкой. **Окрашивается фоном** элемента!',
          '3. **Border (рамка)** — линия вокруг padding (`border: 2px solid #0284c7`).',
          '4. **Margin (внешний отступ)** — пустое пространство *снаружи* рамки, отталкивающее соседей. Всегда прозрачен! `margin: 0 auto` центрирует блок с фиксированной шириной.',
        ],
      },
      {
        heading: 'Сокращённая запись (по часовой стрелке)',
        table: {
          headers: ['Значений', 'Пример', 'Стороны'],
          rows: [
            ['1 значение', 'padding: 16px;', 'Все 4 стороны одинаково'],
            ['2 значения', 'padding: 12px 24px;', 'Сверху/снизу 12px · слева/справа 24px'],
            ['3 значения', 'padding: 10px 20px 30px;', 'Сверху 10 · бока 20 · снизу 30'],
            ['4 значения', 'padding: 8px 16px 24px 32px;', 'Верх → Право → Низ → Лево (как часы!)'],
          ],
        },
      },
      {
        heading: 'content-box против border-box (секрет всех профи)',
        paragraphs: [
          'По умолчанию в CSS действует `box-sizing: content-box`: если задать `width: 300px`, `padding: 20px` и `border: 5px`, то **реальная ширина коробки станет `300 + 40 + 10 = 350px`**!',
          'При **`box-sizing: border-box`** значения `padding` и `border` входят **внутрь** `width: 300px`. Поэтому почти каждый сайт начинается с универсального сброса:',
        ],
        code: {
          lang: 'css',
          title: 'Золотое правило в начале каждого CSS-файла',
          snippet: `*, *::before, *::after {\n  box-sizing: border-box;\n}`,
        },
        callout: {
          type: 'info',
          title: 'Схлопывание вертикальных отступов (Margin Collapse)',
          text: 'Если у верхнего блока `margin-bottom: 30px`, а у нижнего `margin-top: 20px`, расстояние между ними будет **30px** (наибольшее), а НЕ 50px! Горизонтальные margin никогда не схлопываются.',
        },
      },
    ],
    keyTakeaways: [
      'Всегда включайте `box-sizing: border-box` — считать ширины станет в 10 раз проще.',
      '`padding` — внутри (с фоном), `margin` — снаружи (прозрачный).',
      'Чтобы отцентрировать блочный элемент по горизонтали: задайте `width` (или `max-width`) и `margin: 0 auto`.',
    ],
    taskIntro:
      'Сравните на практике и почините карточку `.profile-card`: включите `box-sizing: border-box`, задайте `width: 320px`, внутренний отступ `padding: 24px`, рамку `border` толщиной от `2px` и отцентрируйте карточку по горизонтали (`margin-left: auto; margin-right: auto;`). Включите кнопку «Сетка блоков» в превью, чтобы увидеть границы!',
    bonusChallenge:
      'Посмотрите на `.ruler` (линейку ровно `320px`) сверху — с `border-box` ваша карточка совпадёт с ней пиксель в пиксель!',
    defaultTab: 'css',
    starterHtml: `<div class="ruler">Эталонная ширина: 320px</div>

<div class="profile-card">
  <h2>Анна Морозова</h2>
  <p>UI/UX дизайнер и верстальщик. Любит чистую блочную модель и аккуратные отступы.</p>
</div>`,
    starterCss: `.ruler {
  width: 320px;
  margin: 0 auto 12px;
  background: #0f172a;
  color: #38bdf8;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
  padding: 4px 0;
  border-radius: 6px;
}

.profile-card {
  width: 320px;
  background: #f0f9ff;
  border-radius: 12px;
  /* Добавьте box-sizing: border-box, padding, border и центрирование через margin */
}
.profile-card h2 { margin-top: 0; }`,
    solutionHtml: `<div class="ruler">Эталонная ширина: 320px</div>

<div class="profile-card">
  <h2>Анна Морозова</h2>
  <p>UI/UX дизайнер и верстальщик. Любит чистую блочную модель и аккуратные отступы.</p>
</div>`,
    solutionCss: `.ruler {
  width: 320px;
  margin: 0 auto 12px;
  background: #0f172a;
  color: #38bdf8;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
  padding: 4px 0;
  border-radius: 6px;
}

.profile-card {
  box-sizing: border-box;
  width: 320px;
  padding: 24px;
  border: 3px solid #0284c7;
  margin: 16px auto;
  background: #f0f9ff;
  border-radius: 12px;
}
.profile-card h2 { margin-top: 0; color: #0369a1; }`,
    hints: [
      'Добавьте `box-sizing: border-box;` в `.profile-card` (или в `* { box-sizing: border-box; }`).',
      'Добавьте `padding: 24px;` и `border: 3px solid #0284c7;`.',
      'Для центрирования напишите `margin: 16px auto;` (или `margin: 0 auto;`).',
    ],
    checks: [
      { id: 'bs', label: 'Для .profile-card включён box-sizing: border-box', type: 'computed', selector: '.profile-card', prop: 'box-sizing', equals: 'border-box', hint: 'Добавьте `box-sizing: border-box;`.' },
      { id: 'pad', label: 'Задан внутренний отступ padding (минимум 16px)', type: 'computed', selector: '.profile-card', prop: 'padding-top', minPx: 16, hint: 'Добавьте `padding: 24px;`.' },
      { id: 'border', label: 'Задана видимая рамка border (минимум 2px)', test: ({ doc, win }) => {
        const el = doc.querySelector('.profile-card');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return parseFloat(cs.borderTopWidth) >= 2 && cs.borderTopStyle !== 'none';
      }, hint: 'Добавьте `border: 3px solid #0284c7;`.' },
      { id: 'exact-width', label: 'Итоговая ширина карточки равна ровно 320px (как у линейки!)', test: ({ doc }) => {
        const el = doc.querySelector('.profile-card');
        return el && Math.round(el.getBoundingClientRect().width) === 320;
      }, hint: 'С `width: 320px` и `box-sizing: border-box` итоговая ширина станет ровно `320px`.' },
      { id: 'center', label: 'Карточка отцентрирована через margin: ... auto', type: 'cssRegex', regex: /\.profile-card\s*\{[^}]*margin(?:-(?:left|right|inline))?\s*:[^;]*auto/i, hint: 'Добавьте `margin: 16px auto;`.' },
    ],
    quiz: [
      {
        q: 'Какой будет итоговая ширина элемента с `width: 200px; padding: 20px; border: 5px solid;` при `box-sizing: content-box`?',
        options: ['200px', '225px', '250px', '150px'],
        answer: 2,
        explanation: '200 + 20 (лево) + 20 (право) + 5 (лево) + 5 (право) = 250px.',
      },
      {
        q: 'А при `box-sizing: border-box` для тех же значений?',
        options: ['200px', '225px', '250px', '180px'],
        answer: 0,
        explanation: 'В режиме `border-box` внутренние отступы и рамка включены внутрь заданных `200px`.',
      },
      {
        q: 'У верхнего `<p>` `margin-bottom: 24px`, у нижнего `<p>` `margin-top: 16px`. Какой зазор будет между ними в обычном потоке?',
        options: ['40px', '24px', '16px', '8px'],
        answer: 1,
        explanation: 'Из-за схлопывания отступов (margin collapse) применяется большее значение — `24px`.',
      },
    ],
  },

  {
    id: 'css-backgrounds-borders',
    moduleId: 'css-box-visual',
    num: 21,
    track: 'CSS',
    title: 'Фоны, градиенты, скругления, тени и overflow',
    duration: '12 мин',
    xp: 75,
    level: 'Базовый',
    summary:
      'Превратите простые прямоугольники в выразительные современные карточки с помощью `linear-gradient`, `border-radius`, многослойного `box-shadow` и управления переполнением (`overflow`).',
    sources: [
      {
        provider: 'MDN',
        title: 'Backgrounds, borders & Overflowing content',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Backgrounds_and_borders',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Gradients, Shadows & Borders',
        url: 'https://www.w3schools.com/css/css3_gradients.asp',
      },
    ],
    theory: [
      {
        heading: 'Главные декоративные свойства CSS3',
        table: {
          headers: ['Свойство', 'Пример', 'Эффект'],
          rows: [
            ['linear-gradient()', 'background: linear-gradient(135deg, #0ea5e9, #0f172a);', 'Плавный переход между цветами (можно 3+ цвета)'],
            ['border-radius', 'border-radius: 16px; (или 50% для круга)', 'Скругление углов'],
            ['box-shadow', 'box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18);', 'Тень: X Y размытие [растяжение] цвет'],
            ['opacity', 'opacity: 0.85;', 'Прозрачность всего элемента вместе с текстом'],
            ['overflow', 'visible | hidden | scroll | auto', 'Что делать с контентом, не поместившимся в коробку'],
          ],
        },
        code: {
          lang: 'css',
          title: 'Премиальная банковская карточка на чистом CSS',
          snippet: `.bank-card {\n  width: 320px;\n  padding: 24px;\n  color: #ffffff;\n  border-radius: 18px;\n  background: linear-gradient(135deg, #0f172a 0%, #0369a1 100%);\n  box-shadow: 0 16px 32px rgba(2, 132, 199, 0.28);\n}`,
        },
      },
    ],
    keyTakeaways: [
      'Квадрат (`width: 80px; height: 80px`) + `border-radius: 50%` = идеальный круг.',
      'Для карточек с прокручиваемым текстом лучше использовать `overflow: auto`, а не `scroll` (полоса появится только при необходимости).',
      '`box-shadow` можно комбинировать через запятую для мягких реалистичных теней.',
    ],
    taskIntro:
      'Оформите виртуальную карту `.promo-card`: добавьте `linear-gradient(...)` фон, скругление `border-radius` от `14px`, тень `box-shadow`, сделайте круглый аватар `.avatar` (`border-radius: 50%`) и добавьте прокрутку `overflow: auto` для блока `.terms`.',
    bonusChallenge:
      'Добавьте лёгкую полупрозрачную внутреннюю рамку `border: 1px solid rgba(255,255,255,0.2)` и радиальный градиент `radial-gradient`.',
    defaultTab: 'css',
    starterHtml: `<div class="promo-card">
  <div class="avatar">ML</div>
  <h2>MarkupLab Pro</h2>
  <p>Доступ ко всем проектам и ИИ-ревью кода</p>
</div>

<div class="terms">
  <strong>Условия:</strong> Этот блок имеет ограниченную высоту 70px. Когда текста слишком много, он начинает вылезать за границы коробки! Настройте свойство overflow: auto, чтобы появилась аккуратная полоса прокрутки внутри блока. Дополнительный текст для демонстрации переполнения по стандарту MDN Web Docs.
</div>`,
    starterCss: `.promo-card {
  width: 320px;
  padding: 24px;
  color: #ffffff;
  background: #334155;
  /* Добавьте linear-gradient, border-radius и box-shadow */
}
.avatar {
  width: 48px;
  height: 48px;
  background: #f97316;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  /* Сделайте круг через border-radius: 50% */
}
.terms {
  margin-top: 20px;
  width: 320px;
  height: 72px;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 13px;
  background: #f8fafc;
  /* Управляйте переполнением через overflow */
}`,
    solutionHtml: `<div class="promo-card">
  <div class="avatar">ML</div>
  <h2>MarkupLab Pro</h2>
  <p>Доступ ко всем проектам и ИИ-ревью кода</p>
</div>

<div class="terms">
  <strong>Условия:</strong> Этот блок имеет ограниченную высоту 70px. Когда текста слишком много, он начинает вылезать за границы коробки! Настройте свойство overflow: auto, чтобы появилась аккуратная полоса прокрутки внутри блока. Дополнительный текст для демонстрации переполнения по стандарту MDN Web Docs.
</div>`,
    solutionCss: `.promo-card {
  width: 320px;
  padding: 24px;
  color: #ffffff;
  background: linear-gradient(135deg, #0f172a 0%, #0284c7 100%);
  border-radius: 18px;
  box-shadow: 0 16px 32px rgba(2, 132, 199, 0.3);
}
.avatar {
  width: 48px;
  height: 48px;
  background: #f97316;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  border-radius: 50%;
}
.terms {
  margin-top: 20px;
  width: 320px;
  height: 72px;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 13px;
  background: #f8fafc;
  overflow: auto;
}`,
    hints: [
      'Градиент: `background: linear-gradient(135deg, #0f172a, #0284c7);`.',
      'Тень: `box-shadow: 0 14px 28px rgba(15, 23, 42, 0.25);`.',
      'Круг: `.avatar { border-radius: 50%; }`. Переполнение: `.terms { overflow: auto; }`.',
    ],
    checks: [
      { id: 'grad', label: 'Для .promo-card задан linear-gradient фон', type: 'cssRegex', regex: /\.promo-card\s*\{[^}]*linear-gradient\(/i, hint: 'Добавьте `background: linear-gradient(135deg, #0f172a, #0284c7);`.' },
      { id: 'rad', label: 'Для .promo-card задан border-radius от 14px', type: 'computed', selector: '.promo-card', prop: 'border-top-left-radius', minPx: 14, hint: 'Добавьте `border-radius: 16px;`.' },
      { id: 'shadow', label: 'Для .promo-card добавлена тень box-shadow', type: 'computed', selector: '.promo-card', prop: 'box-shadow', notValue: 'none', hint: 'Добавьте `box-shadow: 0 12px 24px rgba(0,0,0,0.2);`.' },
      { id: 'circle', label: 'Аватар .avatar сделан круглым (border-radius: 50%)', type: 'cssRegex', regex: /\.avatar\s*\{[^}]*border-radius\s*:\s*(50%|999)/i, hint: 'Добавьте `border-radius: 50%;` в `.avatar`.' },
      { id: 'overflow', label: 'У .terms включено overflow: auto (или scroll / hidden)', type: 'computed', selector: '.terms', prop: 'overflow-y', oneOf: ['auto', 'scroll', 'hidden'], hint: 'Добавьте `overflow: auto;` в `.terms`.' },
    ],
    quiz: [
      {
        q: 'Чем `overflow: auto` отличается от `overflow: scroll`?',
        options: [
          'Ничем',
          '`auto` показывает полосу прокрутки только если контент не помещается, а `scroll` — всегда',
          '`auto` обрезает текст без прокрутки',
          '`scroll` запрещает колёсико мыши',
        ],
        answer: 1,
        explanation: '`overflow: auto` — самый аккуратный выбор для блоков с переменным объёмом текста.',
      },
      {
        q: 'Что задаёт третье число в `box-shadow: 4px 8px 16px rgba(0,0,0,0.2)`?',
        options: ['Сдвиг по X', 'Сдвиг по Y', 'Радиус размытия (blur)', 'Прозрачность'],
        answer: 2,
        explanation: 'Порядок: `offset-x` (`4px`), `offset-y` (`8px`), `blur-radius` (`16px`), опционально `spread-radius`, затем цвет.',
      },
      {
        q: 'Чем `opacity: 0.5` отличается от `background: rgba(0, 0, 0, 0.5)`?',
        options: [
          '`opacity` делает полупрозрачным ВЕСЬ элемент вместе с текстом и детьми, а `rgba` — только фон',
          'Ничем',
          '`rgba` работает только для картинок',
          '`opacity` меняет шрифт',
        ],
        answer: 0,
        explanation: 'Для полупрозрачных подложек с чётким текстом всегда используйте `rgba()` или `hsla()`.',
      },
    ],
  },

  {
    id: 'css-typography',
    moduleId: 'css-box-visual',
    num: 22,
    track: 'CSS',
    title: 'Типографика, шрифты, стилизация списков и ссылок',
    duration: '12 мин',
    xp: 75,
    level: 'Базовый',
    summary:
      'Более 80% контента в вебе — это текст. Изучите правила типографики от MDN: стек шрифтов (`font-family`), комфортный межстрочный интервал (`line-height`), ширину строки (`ch`), `letter-spacing`, оформление ссылок и списков.',
    sources: [
      {
        provider: 'MDN',
        title: 'Fundamental text and font styling',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Text_styling/Fundamentals',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Text, Fonts, Lists & Links',
        url: 'https://www.w3schools.com/css/css_text.asp',
      },
    ],
    theory: [
      {
        heading: 'Секреты читаемой веб-типографики',
        table: {
          headers: ['Свойство', 'Рекомендация MDN', 'Пример'],
          rows: [
            ['font-family', 'Всегда указывайте запасной шрифт и семейство (sans-serif / serif / monospace)', '"Inter", system-ui, sans-serif'],
            ['line-height', 'Для основного текста: **1.5–1.7** (без единиц!)', 'line-height: 1.65;'],
            ['max-width', 'Оптимальная длина строки: **55–75 символов** (`65ch`)', 'max-width: 65ch;'],
            ['font-weight', 'От `100` до `900` (`400` = normal, `700` = bold)', 'font-weight: 700;'],
            ['letter-spacing', 'Для `UPPERCASE` заголовков добавляйте чуть воздуха', 'letter-spacing: 0.08em;'],
            ['text-transform', 'Регистр без правки HTML (`uppercase`, `capitalize`)', 'text-transform: uppercase;'],
            ['text-decoration', 'Подчёркивание ссылок (`none`, `underline`, `text-underline-offset`)', 'text-decoration: none;'],
            ['list-style', 'Маркер списка (`none`, `disc`, `square`, `decimal`)', 'list-style: none;'],
          ],
        },
      },
    ],
    keyTakeaways: [
      'Задавайте `line-height` **без единиц измерения** (например `1.6`, а не `24px`), чтобы он масштабировался с `font-size`.',
      'Ограничивайте ширину статей `max-width: 65ch` — глаза устают читать слишком длинные строки.',
      'Для `font-family` всегда заканчивайте список базовым семейством (`serif`, `sans-serif` или `monospace`).',
    ],
    taskIntro:
      'Оформите журнальную статью `.article`: задайте стек шрифтов с засечками (`Georgia, serif`) для заголовка, комфортный `line-height` (1.6+) для текста, `text-transform: uppercase` и `letter-spacing` для рубрики `.kicker`, уберите маркеры у списка `.nav-list` (`list-style: none`) и подчёркивание у `.cta-link`.',
    bonusChallenge:
      'Добавьте к `.cta-link:hover` аккуратное подчёркивание с отступом `text-underline-offset: 4px;`.',
    defaultTab: 'css',
    starterHtml: `<article class="article">
  <div class="kicker">Веб-типографика</div>
  <h1>Искусство читаемого текста</h1>
  <p>Хорошая типографика незаметна: читатель просто легко воспринимает смысл статьи. Слишком узкий межстрочный интервал или бесконечная строка на весь монитор быстро утомляют глаза.</p>
  <ul class="nav-list">
    <li><a class="cta-link" href="#fonts">Шрифтовые пары →</a></li>
    <li><a class="cta-link" href="#rhythm">Вертикальный ритм →</a></li>
  </ul>
</article>`,
    starterCss: `.article {
  max-width: 60ch;
  padding: 20px;
}
.kicker {
  font-size: 12px;
  font-weight: 700;
  color: #ea580c;
  /* uppercase + letter-spacing */
}
.article h1 {
  /* шрифт с serif */
  margin: 6px 0 12px;
}
.article p {
  /* комфортный line-height >= 1.5 */
  color: #334155;
}
.nav-list {
  padding-left: 0;
  /* уберите маркеры списка */
}
.cta-link {
  color: #0284c7;
  font-weight: 600;
  /* уберите подчёркивание */
}`,
    solutionHtml: `<article class="article">
  <div class="kicker">Веб-типографика</div>
  <h1>Искусство читаемого текста</h1>
  <p>Хорошая типографика незаметна: читатель просто легко воспринимает смысл статьи. Слишком узкий межстрочный интервал или бесконечная строка на весь монитор быстро утомляют глаза.</p>
  <ul class="nav-list">
    <li><a class="cta-link" href="#fonts">Шрифтовые пары →</a></li>
    <li><a class="cta-link" href="#rhythm">Вертикальный ритм →</a></li>
  </ul>
</article>`,
    solutionCss: `.article {
  max-width: 60ch;
  padding: 20px;
}
.kicker {
  font-size: 12px;
  font-weight: 700;
  color: #ea580c;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
.article h1 {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 2rem;
  line-height: 1.2;
  margin: 6px 0 12px;
  color: #0f172a;
}
.article p {
  font-size: 1rem;
  line-height: 1.7;
  color: #334155;
}
.nav-list {
  list-style: none;
  padding-left: 0;
  display: flex;
  gap: 16px;
}
.cta-link {
  color: #0284c7;
  font-weight: 600;
  text-decoration: none;
}
.cta-link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}`,
    hints: [
      'Для `.kicker`: `text-transform: uppercase; letter-spacing: 0.1em;`.',
      'Для `.article h1`: `font-family: Georgia, serif;`.',
      'Для `.article p`: `line-height: 1.7;`.',
      'Для `.nav-list`: `list-style: none;`. Для `.cta-link`: `text-decoration: none;`.',
    ],
    checks: [
      { id: 'upper', label: 'Рубрика .kicker переведена в верхний регистр (text-transform: uppercase)', type: 'computed', selector: '.kicker', prop: 'text-transform', equals: 'uppercase', hint: 'Добавьте `text-transform: uppercase;`.' },
      { id: 'ls', label: 'Для .kicker добавлен межбуквенный интервал (letter-spacing)', type: 'computed', selector: '.kicker', prop: 'letter-spacing', notValue: 'normal', hint: 'Например: `letter-spacing: 0.1em;` или `1.5px`.' },
      { id: 'serif', label: 'Заголовку h1 задан font-family с запасным семейством serif', type: 'cssRegex', regex: /h1\s*\{[^}]*font-family\s*:[^;]*serif/i, hint: 'Добавьте `font-family: Georgia, serif;`.' },
      { id: 'lh', label: 'Для абзаца p установлен line-height не менее 1.5', test: ({ doc, win }) => {
        const p = doc.querySelector('.article p');
        if (!p) return false;
        const cs = win.getComputedStyle(p);
        const fs = parseFloat(cs.fontSize) || 16;
        const lh = parseFloat(cs.lineHeight);
        return !Number.isNaN(lh) && lh / fs >= 1.5;
      }, hint: 'Напишите `line-height: 1.65;`.' },
      { id: 'list', label: 'У списка .nav-list убраны маркеры (list-style: none)', type: 'computed', selector: '.nav-list', prop: 'list-style-type', equals: 'none', hint: 'Добавьте `list-style: none;`.' },
      { id: 'link', label: 'У ссылки .cta-link убрано подчёркивание (text-decoration: none)', type: 'computed', selector: '.cta-link', prop: 'text-decoration-line', equals: 'none', hint: 'Добавьте `text-decoration: none;`.' },
    ],
    quiz: [
      {
        q: 'Как лучше всего задавать `line-height` для основного текста?',
        options: ['1.6 (число без единиц)', '16px', '10vw', '0.5'],
        answer: 0,
        explanation: 'Безразмерное число `1.6` умножается на собственный `font-size` каждого элемента при наследовании.',
      },
      {
        q: 'Чему приблизительно равна единица `1ch`?',
        options: ['1 сантиметру', 'Ширине символа «0» текущего шрифта', 'Высоте экрана', '10 пикселям'],
        answer: 1,
        explanation: 'Поэтому `max-width: 65ch` — идеальный способ ограничить ширину строки текста ~65 символами.',
      },
      {
        q: 'Какое значение `font-weight` соответствует обычному жирному (`bold`) тексту?',
        options: ['300', '400', '700', '100'],
        answer: 2,
        explanation: '`400` = normal, `700` = bold.',
      },
    ],
  },
];

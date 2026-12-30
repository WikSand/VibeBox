export const LESSONS_CSS_2 = [
  // ======================== MODULE 6: ПОЗИЦИОНИРОВАНИЕ, FLEXBOX И GRID ========================
  {
    id: 'css-display-position',
    moduleId: 'css-layout',
    num: 23,
    track: 'CSS',
    title: 'Свойства display, position (relative, absolute, sticky) и z-index',
    duration: '15 мин',
    xp: 85,
    level: 'Средний',
    summary:
      'Узнайте, как менять тип элемента через `display` и выводить элементы из обычного потока документа с помощью `position` (`static`, `relative`, `absolute`, `fixed`, `sticky`) и слоёв `z-index`.',
    sources: [
      {
        provider: 'MDN',
        title: 'Introduction to CSS layout & Positioning',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Positioning',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Display, Position & Z-index',
        url: 'https://www.w3schools.com/css/css_position.asp',
      },
    ],
    theory: [
      {
        heading: 'Ключевые значения display',
        bullets: [
          '`block` — занимает всю ширину, переносится на новую строку (`width`/`height` работают).',
          '`inline` — в строке с текстом; **`width`, `height` и вертикальный `margin` НЕ работают!**',
          '`inline-block` — в одной строке, НО `width`, `height` и все отступы работают.',
          '`none` — полностью убирает элемент со страницы (в отличие от `visibility: hidden`, который оставляет пустое место).',
        ],
      },
      {
        heading: '5 режимов position',
        table: {
          headers: ['Значение', 'Как себя ведёт'],
          rows: [
            ['static', 'По умолчанию. Обычный поток; `top/left/right/bottom` и `z-index` не работают.'],
            ['relative', 'Сдвигается относительно *самого себя*, но сохраняет место. Служит **якорем** для `absolute` внутри!'],
            ['absolute', 'Выпадает из потока и позиционируется относительно ближайшего родителя с `position ≠ static`!'],
            ['fixed', 'Приклеен к **окну браузера** (viewport) — не двигается при прокрутке (плавающая кнопка, шапка).'],
            ['sticky', 'Обычный блок, который «прилипает» при прокрутке на заданном `top: 0`.'],
          ],
        },
        callout: {
          type: 'tip',
          title: 'Главная связка: relative + absolute',
          text: 'Чтобы повесить бейдж «-20%» в правый верхний угол карточки: родителю `.product` задайте **`position: relative;`**, а самому `.badge` — **`position: absolute; top: 12px; right: 12px;`**. Без `relative` на родителе бейдж улетит в угол всей страницы!',
        },
      },
    ],
    keyTakeaways: [
      'Всегда ставьте `position: relative` на контейнер-родитель перед `position: absolute` у дочернего элемента.',
      '`z-index` (порядок слоёв: больше = выше) работает **только** у позиционированных элементов (или flex/grid-детей).',
      'Для «липкой» шапки используйте `position: sticky; top: 0;`.',
    ],
    taskIntro:
      'Сделайте «липкую» шапку `.topbar` (`position: sticky; top: 0; z-index: 10`), прикрепите бейдж скидки `.sale-badge` в правый верхний угол карточки `.product-card` (`relative` + `absolute`), и выстройте `.pill` в одну строку через `display: inline-block`.',
    bonusChallenge:
      'Попробуйте прокрутить превью вниз, чтобы проверить, как прилипает `.topbar`!',
    defaultTab: 'css',
    starterHtml: `<div class="topbar">📌 Липкая шапка каталога</div>

<div class="product-card">
  <span class="sale-badge">−30%</span>
  <h3>Беспроводные наушники</h3>
  <p>Активное шумоподавление и 36 часов работы.</p>
  <span class="pill">Bluetooth 5.4</span>
  <span class="pill">USB-C</span>
</div>

<div class="long-content">Прокрутите вниз, чтобы увидеть работу position: sticky…</div>`,
    starterCss: `.topbar {
  background: #0f172a;
  color: #f8fafc;
  padding: 12px 16px;
  border-radius: 8px;
  font-weight: 600;
  margin-bottom: 18px;
  /* Сделайте шапку липкой: sticky, top: 0, z-index: 10 */
}

.product-card {
  max-width: 340px;
  padding: 24px 20px;
  border: 1px solid #cbd5e1;
  border-radius: 14px;
  background: #f8fafc;
  /* Сделайте карточку якорем для бейджа (relative) */
}

.sale-badge {
  background: #ef4444;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  /* Закрепите в правом верхнем углу (absolute, top, right) */
}

.pill {
  background: #e0f2fe;
  color: #0369a1;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  margin-top: 8px;
  /* Задайте display: inline-block */
}

.long-content {
  height: 520px;
  margin-top: 24px;
  padding: 20px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  color: #64748b;
}`,
    solutionHtml: `<div class="topbar">📌 Липкая шапка каталога</div>

<div class="product-card">
  <span class="sale-badge">−30%</span>
  <h3>Беспроводные наушники</h3>
  <p>Активное шумоподавление и 36 часов работы.</p>
  <span class="pill">Bluetooth 5.4</span>
  <span class="pill">USB-C</span>
</div>

<div class="long-content">Прокрутите вниз, чтобы увидеть работу position: sticky…</div>`,
    solutionCss: `.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #0f172a;
  color: #f8fafc;
  padding: 12px 16px;
  border-radius: 8px;
  font-weight: 600;
  margin-bottom: 18px;
}

.product-card {
  position: relative;
  max-width: 340px;
  padding: 24px 20px;
  border: 1px solid #cbd5e1;
  border-radius: 14px;
  background: #f8fafc;
}

.sale-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #ef4444;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
}

.pill {
  display: inline-block;
  background: #e0f2fe;
  color: #0369a1;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  margin-top: 8px;
  margin-right: 6px;
}

.long-content {
  height: 520px;
  margin-top: 24px;
  padding: 20px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  color: #64748b;
}`,
    hints: [
      'В `.topbar`: `position: sticky; top: 0; z-index: 10;`.',
      'В `.product-card`: `position: relative;`.',
      'В `.sale-badge`: `position: absolute; top: 12px; right: 12px;`.',
      'В `.pill`: `display: inline-block;`.',
    ],
    checks: [
      { id: 'sticky', label: 'У .topbar задан position: sticky и top: 0', test: ({ doc, win }) => {
        const el = doc.querySelector('.topbar');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.position === 'sticky' && cs.top === '0px';
      }, hint: 'Добавьте `position: sticky; top: 0;` в `.topbar`.' },
      { id: 'z', label: 'У .topbar задан z-index > 0', test: ({ doc, win }) => {
        const el = doc.querySelector('.topbar');
        return el && parseInt(win.getComputedStyle(el).zIndex, 10) > 0;
      }, hint: 'Добавьте `z-index: 10;` в `.topbar`.' },
      { id: 'rel', label: 'Карточка .product-card имеет position: relative', type: 'computed', selector: '.product-card', prop: 'position', equals: 'relative', hint: 'Добавьте `position: relative;` в `.product-card`.' },
      { id: 'abs', label: 'Бейдж .sale-badge имеет position: absolute с top и right', test: ({ doc, win }) => {
        const el = doc.querySelector('.sale-badge');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.position === 'absolute' && cs.top !== 'auto' && cs.right !== 'auto';
      }, hint: 'Добавьте `position: absolute; top: 12px; right: 12px;`.' },
      { id: 'ib', label: 'У тегов .pill задан display: inline-block', type: 'computed', selector: '.pill', prop: 'display', equals: 'inline-block', hint: 'Добавьте `display: inline-block;` в `.pill`.' },
    ],
    quiz: [
      {
        q: 'Относительно чего позиционируется элемент с `position: absolute`?',
        options: [
          'Всегда относительно непосредственного родителя',
          'Относительно ближайшего предка с `position`, отличным от `static` (или окна)',
          'Относительно самого себя',
          'Только относительно `<footer>`',
        ],
        answer: 1,
        explanation: 'Поэтому родителю почти всегда задают `position: relative`.',
      },
      {
        q: 'Почему `width: 200px` не срабатывает на обычном теге `<span>`?',
        options: [
          'У `<span>` по умолчанию `display: inline`',
          'Нужно писать в процентах',
          'В HTML5 у `<span>` фиксированная ширина',
          'Забыт `z-index`',
        ],
        answer: 0,
        explanation: 'Строчные (`inline`) элементы игнорируют `width` и `height`. Смените `display` на `inline-block` или `block`.',
      },
      {
        q: 'Чем `display: none` отличается от `visibility: hidden`?',
        options: [
          'Ничем',
          '`display: none` убирает элемент из раскладки (место освобождается), а `visibility: hidden` оставляет пустое место',
          '`visibility: hidden` удаляет тег из HTML-файла',
          '`display: none` работает только для картинок',
        ],
        answer: 1,
        explanation: 'При `visibility: hidden` элемент невидим, но его прямоугольник по-прежнему сдвигает соседей.',
      },
    ],
  },

  {
    id: 'css-flexbox',
    moduleId: 'css-layout',
    num: 24,
    track: 'CSS',
    title: 'Flexbox: современная одномерная раскладка (тренажёр)',
    duration: '16 мин',
    xp: 95,
    level: 'Средний',
    widget: 'flexbox',
    summary:
      'Flexbox — главный инструмент для выстраивания элементов в **строку или колонку**, идеального центрирования, шапок сайтов, панелей и гибких карточек. Покликайте кнопки в интерактивном Flexbox-тренажёре ниже!',
    sources: [
      {
        provider: 'MDN',
        title: 'Flexbox (Flexible box layout)',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Flexbox',
        url: 'https://www.w3schools.com/css/css3_flexbox.asp',
      },
    ],
    theory: [
      {
        heading: 'Главные свойства flex-контейнера (родителя)',
        table: {
          headers: ['Свойство', 'Основные значения', 'За что отвечает'],
          rows: [
            ['display: flex', 'flex | inline-flex', 'Включает Flexbox для прямых детей'],
            ['flex-direction', 'row | column | row-reverse', 'Направление главной оси (строка / колонка)'],
            ['justify-content', 'flex-start | center | space-between | space-around | space-evenly', 'Выравнивание вдоль **главной** оси'],
            ['align-items', 'stretch | center | flex-start | flex-end', 'Выравнивание вдоль **поперечной** оси'],
            ['flex-wrap', 'nowrap | wrap', 'Разрешает перенос элементов на следующую строку'],
            ['gap', 'gap: 16px;', 'Аккуратные промежутки между элементами (без лишних margin!)'],
          ],
        },
      },
      {
        heading: 'Свойства flex-элементов (детей)',
        bullets: [
          '**`flex: 1`** — сокращение от `flex-grow: 1; flex-shrink: 1; flex-basis: 0%` — равномерно растягивает элементы на всё свободное место!',
          '**`align-self`** — переопределяет `align-items` для одного конкретного элемента.',
          '**`order`** — меняет визуальный порядок (по умолчанию `0`).',
          '**Идеальное центрирование чего угодно:** `display: flex; justify-content: center; align-items: center;`.',
        ],
      },
    ],
    keyTakeaways: [
      '`justify-content` всегда работает вдоль **главной оси** (`flex-direction`), а `align-items` — поперёк неё!',
      'Используйте `gap`, вместо того чтобы мучиться с `margin-right` и `:last-child`.',
      'Для переноса карточек на узких экранах не забывайте `flex-wrap: wrap`.',
    ],
    taskIntro:
      'С помощью Flexbox сверстайте две классические задачи: 1) **шапку сайта `.navbar`** (логотип слева, ссылки по центру/справа, `justify-content: space-between`, `align-items: center`); 2) **ряд из 3 равных карточек `.cards`** (`display: flex`, `flex-wrap: wrap`, `gap: 16px`, а каждой `.card` задайте `flex: 1`).',
    bonusChallenge:
      'Добавьте третью зону `.center-box` высотой `120px` и отцентрируйте текст идеально по горизонтали и вертикали.',
    defaultTab: 'css',
    starterHtml: `<header class="navbar">
  <div class="logo">MarkupLab</div>
  <nav class="nav-links">
    <a href="#html">HTML</a>
    <a href="#css">CSS</a>
    <a href="#ai">Gemini AI</a>
  </nav>
</header>

<section class="cards">
  <div class="card"><h3>Быстро</h3><p>Живое превью на каждый символ.</p></div>
  <div class="card"><h3>Понятно</h3><p>Теория по MDN и W3Schools.</p></div>
  <div class="card"><h3>Практично</h3><p>Автопроверка каждого шага.</p></div>
</section>`,
    starterCss: `.navbar {
  background: #0f172a;
  color: #fff;
  padding: 14px 20px;
  border-radius: 12px;
  /* Включите flex, space-between и align-items: center */
}
.logo { font-weight: 800; font-size: 18px; color: #f97316; }
.nav-links {
  /* Включите flex и gap: 16px */
}
.nav-links a { color: #e2e8f0; text-decoration: none; font-weight: 500; }

.cards {
  margin-top: 20px;
  /* Включите flex, flex-wrap: wrap и gap: 16px */
}
.card {
  min-width: 150px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  /* Задайте flex: 1 */
}
.card h3 { margin: 0 0 6px; color: #0369a1; }
.card p { margin: 0; font-size: 14px; color: #475569; }`,
    solutionHtml: `<header class="navbar">
  <div class="logo">MarkupLab</div>
  <nav class="nav-links">
    <a href="#html">HTML</a>
    <a href="#css">CSS</a>
    <a href="#ai">Gemini AI</a>
  </nav>
</header>

<section class="cards">
  <div class="card"><h3>Быстро</h3><p>Живое превью на каждый символ.</p></div>
  <div class="card"><h3>Понятно</h3><p>Теория по MDN и W3Schools.</p></div>
  <div class="card"><h3>Практично</h3><p>Автопроверка каждого шага.</p></div>
</section>`,
    solutionCss: `.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #0f172a;
  color: #fff;
  padding: 14px 20px;
  border-radius: 12px;
}
.logo { font-weight: 800; font-size: 18px; color: #f97316; }
.nav-links {
  display: flex;
  gap: 16px;
}
.nav-links a { color: #e2e8f0; text-decoration: none; font-weight: 500; }

.cards {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.card {
  flex: 1;
  min-width: 150px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}
.card h3 { margin: 0 0 6px; color: #0369a1; }
.card p { margin: 0; font-size: 14px; color: #475569; }`,
    hints: [
      'Для `.navbar`: `display: flex; justify-content: space-between; align-items: center;`.',
      'Для `.nav-links`: `display: flex; gap: 16px;`.',
      'Для `.cards`: `display: flex; flex-wrap: wrap; gap: 16px;`. Для `.card`: `flex: 1;`.',
    ],
    checks: [
      { id: 'nav-flex', label: 'Для .navbar включён display: flex', type: 'computed', selector: '.navbar', prop: 'display', equals: 'flex', hint: 'Добавьте `display: flex;` в `.navbar`.' },
      { id: 'nav-jc', label: 'В .navbar задано justify-content: space-between и align-items: center', test: ({ doc, win }) => {
        const el = doc.querySelector('.navbar');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.justifyContent === 'space-between' && cs.alignItems === 'center';
      }, hint: 'Добавьте `justify-content: space-between; align-items: center;`.' },
      { id: 'links-gap', label: 'Ссылки .nav-links выстроены через flex с gap (от 10px)', test: ({ doc, win }) => {
        const el = doc.querySelector('.nav-links');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && parseFloat(cs.columnGap || cs.gap) >= 10;
      }, hint: 'Добавьте `display: flex; gap: 16px;` в `.nav-links`.' },
      { id: 'cards-flex', label: 'Для .cards заданы display: flex, flex-wrap: wrap и gap', test: ({ doc, win }) => {
        const el = doc.querySelector('.cards');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && cs.flexWrap === 'wrap' && parseFloat(cs.gap || cs.columnGap) >= 8;
      }, hint: 'Добавьте `display: flex; flex-wrap: wrap; gap: 16px;` в `.cards`.' },
      { id: 'card-grow', label: 'Каждая .card растягивается равномерно (flex-grow: 1)', type: 'computed', selector: '.card', prop: 'flex-grow', equals: '1', hint: 'Добавьте `flex: 1;` в `.card`.' },
    ],
    quiz: [
      {
        q: 'Какое свойство раздвигает первый и последний flex-элемент по краям контейнера?',
        options: ['align-items: stretch', 'justify-content: space-between', 'flex-wrap: wrap', 'order: -1'],
        answer: 1,
        explanation: '`space-between` распределяет свободное пространство *между* элементами, прижимая крайние к границам.',
      },
      {
        q: 'Если `flex-direction: column`, вдоль какой оси работает `justify-content`?',
        options: ['Горизонтальной', 'Вертикальной (главная ось стала вертикальной!)', 'Не работает вообще', 'По диагонали'],
        answer: 1,
        explanation: 'При `flex-direction: column` главная и поперечная оси меняются местами.',
      },
      {
        q: 'Почему flex-элементы по умолчанию сжимаются в одну строку и не переносятся?',
        options: [
          'По умолчанию `flex-wrap: nowrap`',
          'Нужно задать `display: block`',
          'Flexbox не умеет переносить строки',
          'Не задан `z-index`',
        ],
        answer: 0,
        explanation: 'Чтобы разрешить перенос на новую строку, добавьте `flex-wrap: wrap;`.',
      },
    ],
  },

  {
    id: 'css-grid',
    moduleId: 'css-layout',
    num: 25,
    track: 'CSS',
    title: 'CSS Grid: двумерная сетка (fr, repeat, minmax, span)',
    duration: '16 мин',
    xp: 95,
    level: 'Средний',
    widget: 'grid',
    summary:
      'Если Flexbox — мастер одной оси (строка *или* колонка), то **CSS Grid** управляет **строками и столбцами одновременно**. Идеален для макетов страниц, дашбордов и адаптивных галерей.',
    sources: [
      {
        provider: 'MDN',
        title: 'CSS grid layout',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Grids',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Grid Layout',
        url: 'https://www.w3schools.com/css/css_grid.asp',
      },
    ],
    theory: [
      {
        heading: 'Главные инструменты CSS Grid',
        table: {
          headers: ['Свойство / функция', 'Пример', 'Значение'],
          rows: [
            ['display: grid', 'display: grid;', 'Превращает элемент в grid-контейнер'],
            ['Единица fr', 'grid-template-columns: 1fr 2fr;', 'Доля (fraction) свободного пространства (1/3 и 2/3)'],
            ['repeat()', 'repeat(3, 1fr)', 'Короткая запись 3 равных колонок (`1fr 1fr 1fr`)'],
            ['auto-fit + minmax()', 'repeat(auto-fit, minmax(220px, 1fr))', '🔥 Магическая адаптивная сетка БЕЗ медиа-запросов!'],
            ['gap', 'gap: 16px;', 'Отступы между строками и колонками'],
            ['grid-column / row', 'grid-column: span 2; (или 1 / -1)', 'Растянуть ячейку на 2 столбца (или на всю ширину `1 / -1`)'],
            ['grid-template-areas', '"head head" "side main"', 'Визуальная карта макета по именам!'],
          ],
        },
        code: {
          lang: 'css',
          title: 'Адаптивная сетка с крупной первой карточкой',
          snippet: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}\n.featured {\n  grid-column: span 2;\n  background: #0f172a;\n  color: #fff;\n}`,
        },
      },
    ],
    keyTakeaways: [
      'Используйте **Grid** для двумерной сетки (строки + колонки), **Flexbox** — для выравнивания внутри одной строки или карточки.',
      '`repeat(auto-fit, minmax(200px, 1fr))` автоматически подбирает число колонок под любой экран!',
      '`grid-column: 1 / -1` растягивает элемент от самой первой линии до самой последней.',
    ],
    taskIntro:
      'Соберите Bento-дашборд `.bento`: включите `display: grid`, задайте **3 равные колонки** `repeat(3, 1fr)`, отступы `gap: 14px`, растяните главную карточку `.wide` на **2 столбца** (`grid-column: span 2`) и нижний баннер `.full` на **всю ширину** (`1 / -1` или `span 3`).',
    bonusChallenge:
      'Попробуйте растянуть боковую карточку `.tall` на 2 строки (`grid-row: span 2`)!',
    defaultTab: 'css',
    starterHtml: `<div class="bento">
  <div class="tile wide"><h3>🚀 Главная метрика</h3><p>+142% к скорости вёрстки с CSS Grid</p></div>
  <div class="tile"><h3>Уроки</h3><p>30 тем</p></div>
  <div class="tile"><h3>HTML5</h3><p>Семантика</p></div>
  <div class="tile"><h3>CSS3</h3><p>Flex + Grid</p></div>
  <div class="tile"><h3>Gemini AI</h3><p>Наставник</p></div>
  <div class="tile full">✨ Баннер на всю ширину сетки (3 колонки)</div>
</div>`,
    starterCss: `.bento {
  /* Включите display: grid, 3 равные колонки и gap: 14px */
}
.tile {
  padding: 18px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
}
.tile h3 { margin: 0 0 6px; font-size: 16px; }
.tile p { margin: 0; font-size: 14px; color: #475569; }

.wide {
  background: #0f172a;
  color: #f8fafc;
  /* Растяните на 2 колонки */
}
.wide p { color: #38bdf8; }

.full {
  background: #fff7ed;
  border-color: #fdba74;
  color: #9a3412;
  font-weight: 700;
  text-align: center;
  /* Растяните на все 3 колонки */
}`,
    solutionHtml: `<div class="bento">
  <div class="tile wide"><h3>🚀 Главная метрика</h3><p>+142% к скорости вёрстки с CSS Grid</p></div>
  <div class="tile"><h3>Уроки</h3><p>30 тем</p></div>
  <div class="tile"><h3>HTML5</h3><p>Семантика</p></div>
  <div class="tile"><h3>CSS3</h3><p>Flex + Grid</p></div>
  <div class="tile"><h3>Gemini AI</h3><p>Наставник</p></div>
  <div class="tile full">✨ Баннер на всю ширину сетки (3 колонки)</div>
</div>`,
    solutionCss: `.bento {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.tile {
  padding: 18px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
}
.tile h3 { margin: 0 0 6px; font-size: 16px; }
.tile p { margin: 0; font-size: 14px; color: #475569; }

.wide {
  grid-column: span 2;
  background: #0f172a;
  color: #f8fafc;
}
.wide p { color: #38bdf8; }

.full {
  grid-column: 1 / -1;
  background: #fff7ed;
  border-color: #fdba74;
  color: #9a3412;
  font-weight: 700;
  text-align: center;
}`,
    hints: [
      'В `.bento`: `display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px;`.',
      'В `.wide`: `grid-column: span 2;`.',
      'В `.full`: `grid-column: 1 / -1;` (или `grid-column: span 3;`).',
    ],
    checks: [
      { id: 'grid', label: 'Для .bento включён display: grid', type: 'computed', selector: '.bento', prop: 'display', equals: 'grid', hint: 'Добавьте `display: grid;`.' },
      { id: 'cols', label: 'Заданы 3 колонки (grid-template-columns)', test: ({ doc, win }) => {
        const el = doc.querySelector('.bento');
        if (!el) return false;
        const tracks = win.getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/);
        return tracks.length === 3;
      }, hint: 'Напишите `grid-template-columns: repeat(3, 1fr);`.' },
      { id: 'gap', label: 'Задан промежуток gap (от 10px)', test: ({ doc, win }) => {
        const el = doc.querySelector('.bento');
        return el && parseFloat(win.getComputedStyle(el).columnGap || win.getComputedStyle(el).gap) >= 10;
      }, hint: 'Добавьте `gap: 14px;`.' },
      { id: 'wide', label: 'Карточка .wide занимает 2 колонки (шире обычной .tile)', test: ({ doc }) => {
        const w = doc.querySelector('.wide');
        const normal = doc.querySelector('.tile:not(.wide):not(.full)');
        return w && normal && w.getBoundingClientRect().width > normal.getBoundingClientRect().width * 1.5;
      }, hint: 'Добавьте `grid-column: span 2;` в `.wide`.' },
      { id: 'full', label: 'Баннер .full растянут на всю ширину (3 колонки)', test: ({ doc }) => {
        const f = doc.querySelector('.full');
        const p = doc.querySelector('.bento');
        return f && p && f.getBoundingClientRect().width >= p.getBoundingClientRect().width - 2;
      }, hint: 'Добавьте `grid-column: 1 / -1;` (или `span 3`) в `.full`.' },
    ],
    quiz: [
      {
        q: 'Что означает единица `1fr` в CSS Grid?',
        options: [
          '1 фиксированный ряд',
          '1 долю (fraction) доступного свободного пространства',
          '1 фрейм анимации',
          '100 пикселей',
        ],
        answer: 1,
        explanation: 'Например, при `1fr 2fr` первая колонка получит 1/3, а вторая — 2/3 свободного места.',
      },
      {
        q: 'Что делает запись `grid-column: 1 / -1`?',
        options: [
          'Скрывает элемент',
          'Растягивает элемент от первой до самой последней вертикальной линии сетки',
          'Переносит элемент в предыдущую строку',
          'Делает ширину 1px',
        ],
        answer: 1,
        explanation: 'Отрицательный индекс `-1` всегда указывает на последнюю линию явной сетки!',
      },
      {
        q: 'Какая комбинация создаёт адаптивную сетку с колонками не уже `220px` без медиа-запросов?',
        options: [
          'repeat(3, 220px)',
          'repeat(auto-fit, minmax(220px, 1fr))',
          'flex: 220px',
          'grid: auto 220px',
        ],
        answer: 1,
        explanation: '`auto-fit` + `minmax()` — золотой стандарт современной адаптивной вёрстки на Grid.',
      },
    ],
  },

  {
    id: 'project-card-grid',
    moduleId: 'css-layout',
    num: 26,
    track: 'PROJECT',
    title: 'Проект 2: Адаптивная витрина карточек (Grid + Flexbox)',
    duration: '22 мин',
    xp: 150,
    level: 'Проект',
    summary:
      'Объедините **CSS Grid** (для внешней адаптивной сетки), **Flexbox** (чтобы кнопки «В корзину» внутри карточек разной высоты всегда стояли **на одной линии** внизу!), `position: absolute` для бейджей и `:hover` эффект.',
    sources: [
      {
        provider: 'MDN',
        title: 'Fundamental layout comprehension',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Fundamental_Layout_Comprehension',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Grid Container & Flexbox',
        url: 'https://www.w3schools.com/css/css_grid_container.asp',
      },
    ],
    theory: [
      {
        heading: 'Как прижать кнопку к низу карточки разной высоты?',
        paragraphs: [
          'Это один из самых частых вопросов на собеседованиях! Решение из 3 строк на Flexbox:',
        ],
        code: {
          lang: 'css',
          title: 'Паттерн равной высоты кнопок',
          snippet: `.product {\n  display: flex;\n  flex-direction: column;\n}\n.product-footer {\n  margin-top: auto; /* толкает подвал карточки вниз! */\n}`,
        },
        callout: {
          type: 'tip',
          title: 'Проверьте адаптивность!',
          text: 'После выполнения переключите ширину превью сверху (Desktop → Tablet → Mobile), чтобы увидеть, как `repeat(auto-fit, minmax(190px, 1fr))` перестраивает сетку!',
        },
      },
    ],
    keyTakeaways: [
      'Grid для сетки карточек + Flexbox внутри каждой карточки — идеальный дуэт современной вёрстки.',
      '`margin-top: auto` внутри `flex-direction: column` автоматически прижимает кнопку к нижней границе.',
    ],
    taskIntro:
      'Допишите стили в **style.css** для витрины гаджетов: адаптивный Grid `auto-fit` + `minmax`, вертикальный Flexbox в `.product`, прижатый к низу `.card-footer` (`margin-top: auto`), абсолютный бейдж `.tag` и `:hover`-эффект на `.product`.',
    bonusChallenge:
      'Добавьте 4-ю карточку товара в HTML и проверьте, как аккуратно перестроится сетка.',
    defaultTab: 'css',
    starterHtml: `<h1 class="shop-title">Магазин разработчика</h1>
<div class="catalog">
  <article class="product">
    <span class="tag">Хит</span>
    <div class="thumb t1">⌨️</div>
    <h2>Механическая клавиатура</h2>
    <p>Тихие тактильные свитчи и подсветка.</p>
    <div class="card-footer">
      <span class="price">7 990 ₽</span>
      <button type="button">Купить</button>
    </div>
  </article>

  <article class="product">
    <span class="tag new">Новинка</span>
    <div class="thumb t2">🖥️</div>
    <h2>4K Монитор 27″ IPS</h2>
    <p>Кристально чёткие шрифты для долгой работы с кодом, USB-C зарядка 90 Вт и эргономичная подставка с регулировкой высоты.</p>
    <div class="card-footer">
      <span class="price">34 500 ₽</span>
      <button type="button">Купить</button>
    </div>
  </article>

  <article class="product">
    <div class="thumb t3">🎧</div>
    <h2>Студийные наушники</h2>
    <p>Комфорт на весь рабочий день.</p>
    <div class="card-footer">
      <span class="price">12 400 ₽</span>
      <button type="button">Купить</button>
    </div>
  </article>
</div>`,
    starterCss: `* { box-sizing: border-box; }
.shop-title { margin: 0 0 16px; color: #0f172a; }

.catalog {
  /* 1. display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 18px; */
}

.product {
  /* 2. position: relative; display: flex; flex-direction: column; */
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px;
  transition: transform 0.2s, box-shadow 0.2s;
}
/* 3. Добавьте .product:hover с тенью или лёгким подъёмом */

.tag {
  /* 4. position: absolute; top: 12px; right: 12px; */
  background: #f97316;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}
.tag.new { background: #10b981; }

.thumb {
  height: 92px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 38px;
  margin-bottom: 12px;
}
.t1 { background: #e0f2fe; }
.t2 { background: #ede9fe; }
.t3 { background: #fef3c7; }

.product h2 { font-size: 16px; margin: 0 0 6px; color: #0f172a; }
.product p { font-size: 13px; color: #475569; margin: 0 0 14px; line-height: 1.5; }

.card-footer {
  /* 5. Прижмите к низу (margin-top: auto) и выровняйте цену и кнопку через flex */
}
.price { font-weight: 800; font-size: 15px; color: #0f172a; }
button {
  background: #0f172a;
  color: #fff;
  border: 0;
  padding: 7px 14px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}`,
    solutionHtml: `<h1 class="shop-title">Магазин разработчика</h1>
<div class="catalog">
  <article class="product">
    <span class="tag">Хит</span>
    <div class="thumb t1">⌨️</div>
    <h2>Механическая клавиатура</h2>
    <p>Тихие тактильные свитчи и подсветка.</p>
    <div class="card-footer">
      <span class="price">7 990 ₽</span>
      <button type="button">Купить</button>
    </div>
  </article>

  <article class="product">
    <span class="tag new">Новинка</span>
    <div class="thumb t2">🖥️</div>
    <h2>4K Монитор 27″ IPS</h2>
    <p>Кристально чёткие шрифты для долгой работы с кодом, USB-C зарядка 90 Вт и эргономичная подставка с регулировкой высоты.</p>
    <div class="card-footer">
      <span class="price">34 500 ₽</span>
      <button type="button">Купить</button>
    </div>
  </article>

  <article class="product">
    <div class="thumb t3">🎧</div>
    <h2>Студийные наушники</h2>
    <p>Комфорт на весь рабочий день.</p>
    <div class="card-footer">
      <span class="price">12 400 ₽</span>
      <button type="button">Купить</button>
    </div>
  </article>
</div>`,
    solutionCss: `* { box-sizing: border-box; }
.shop-title { margin: 0 0 16px; color: #0f172a; }

.catalog {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 18px;
}

.product {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.product:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.12);
}

.tag {
  position: absolute;
  top: 22px;
  right: 22px;
  background: #f97316;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}
.tag.new { background: #10b981; }

.thumb {
  height: 92px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 38px;
  margin-bottom: 12px;
}
.t1 { background: #e0f2fe; }
.t2 { background: #ede9fe; }
.t3 { background: #fef3c7; }

.product h2 { font-size: 16px; margin: 0 0 6px; color: #0f172a; }
.product p { font-size: 13px; color: #475569; margin: 0 0 14px; line-height: 1.5; }

.card-footer {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
}
.price { font-weight: 800; font-size: 15px; color: #0f172a; }
button {
  background: #0f172a;
  color: #fff;
  border: 0;
  padding: 7px 14px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
button:hover { background: #0284c7; }`,
    hints: [
      'В `.catalog`: `display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 18px;`.',
      'В `.product`: `position: relative; display: flex; flex-direction: column;`.',
      'В `.card-footer`: `margin-top: auto; display: flex; justify-content: space-between; align-items: center;`.',
    ],
    checks: [
      { id: 'cat-grid', label: 'Для .catalog задана адаптивная сетка Grid с auto-fit/auto-fill и minmax()', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('.catalog');
        return el && win.getComputedStyle(el).display === 'grid' && /auto-(fit|fill)/i.test(cleanCss) && /minmax\(/i.test(cleanCss);
      }, hint: 'Используйте `repeat(auto-fit, minmax(190px, 1fr))`.' },
      { id: 'prod-flex', label: 'Каждая .product — это вертикальный flex-контейнер (column) с position: relative', test: ({ doc, win }) => {
        const el = doc.querySelector('.product');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && cs.flexDirection === 'column' && cs.position === 'relative';
      }, hint: 'Добавьте `position: relative; display: flex; flex-direction: column;` в `.product`.' },
      { id: 'tag-abs', label: 'Бейдж .tag закреплён через position: absolute', type: 'computed', selector: '.tag', prop: 'position', equals: 'absolute', hint: 'Добавьте `position: absolute; top: 20px; right: 20px;`.' },
      { id: 'footer-bottom', label: 'Подвалы .card-footer выровнены на одной нижней линии (margin-top: auto + flex)', test: ({ doc, win, cleanCss }) => {
        const foots = Array.from(doc.querySelectorAll('.card-footer'));
        if (foots.length < 3) return false;
        const b0 = Math.round(foots[0].getBoundingClientRect().bottom);
        const b1 = Math.round(foots[1].getBoundingClientRect().bottom);
        return win.getComputedStyle(foots[0]).display === 'flex' && /margin-top\s*:\s*auto/i.test(cleanCss) && Math.abs(b0 - b1) <= 2;
      }, hint: 'В `.card-footer` добавьте `margin-top: auto; display: flex; justify-content: space-between; align-items: center;`.' },
      { id: 'hover', label: 'Добавлен :hover-эффект для .product', type: 'cssRegex', regex: /\.product:hover\s*\{[^}]+\}/i, hint: 'Добавьте `.product:hover { box-shadow: ...; transform: translateY(-4px); }`.' },
    ],
    quiz: [
      {
        q: 'Какое свойство прижимает нижний блок `.card-footer` к низу вертикального flex-контейнера?',
        options: ['vertical-align: bottom', 'margin-top: auto', 'float: bottom', 'text-align: end'],
        answer: 1,
        explanation: 'Автоматический `margin` во Flexbox забирает всё доступное свободное пространство в указанном направлении.',
      },
      {
        q: 'Почему `minmax(190px, 1fr)` лучше, чем фиксированные `repeat(3, 1fr)` для мобильных?',
        options: [
          'На телефоне 3 колонки не сожмутся в узкие полоски — сетка сама перестроится в 1–2 колонки',
          'Быстрее грузится шрифт',
          'Меняет цвет карточек',
          'Разницы нет',
        ],
        answer: 0,
        explanation: 'Когда ширины не хватает на 3 колонки по 190px, браузер автоматически переносит лишнюю колонку на новый ряд.',
      },
    ],
  },

  // ======================== MODULE 7: АДАПТИВНОСТЬ, ПЕРЕМЕННЫЕ, АНИМАЦИИ, ФИНАЛ ========================
  {
    id: 'css-responsive',
    moduleId: 'css-modern',
    num: 27,
    track: 'CSS',
    title: 'Адаптивный дизайн (RWD) и медиа-запросы (@media)',
    duration: '14 мин',
    xp: 85,
    level: 'Средний',
    summary:
      'Современные сайты открывают и на 360px смартфонах, и на 4K-мониторах. Изучите подход **Mobile-First**, синтаксис **`@media`**, гибкие изображения (`max-width: 100%`, `object-fit`) и `aspect-ratio`.',
    sources: [
      {
        provider: 'MDN',
        title: 'Responsive design & Media query fundamentals',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Responsive Web Design & Media Queries',
        url: 'https://www.w3schools.com/css/css_rwd_intro.asp',
      },
    ],
    theory: [
      {
        heading: 'Подход Mobile-First и контрольные точки (breakpoints)',
        paragraphs: [
          'При **Mobile-First** базовые стили пишутся для **маленького экрана** (1 колонка), а затем с помощью `@media (min-width: ...)` добавляются улучшения для планшетов и десктопов.',
          'Также в современном CSS поддерживается удобный синтаксис диапазонов: `@media (width >= 768px)`!',
        ],
        code: {
          lang: 'css',
          title: 'Mobile-First медиа-запросы',
          snippet: `/* База (телефон): 1 колонка */\n.grid {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 16px;\n}\n\n/* Планшет от 600px: 2 колонки */\n@media (min-width: 600px) {\n  .grid { grid-template-columns: 1fr 1fr; }\n}\n\n/* Ноутбук от 900px: 3 колонки */\n@media (min-width: 900px) {\n  .grid { grid-template-columns: repeat(3, 1fr); }\n}`,
        },
        bullets: [
          '**Гибкие картинки:** `img { max-width: 100%; height: auto; display: block; }` — картинка никогда не вылезет за экран!',
          '**`object-fit: cover`** — аккуратно заполняет контейнер фиксированных пропорций без искажения лица/объекта.',
          '**`aspect-ratio: 16 / 9`** — задаёт точные пропорции блока или видео.',
        ],
      },
    ],
    keyTakeaways: [
      'Всегда проверяйте наличие `<meta name="viewport" content="width=device-width, initial-scale=1.0">` в `<head>`.',
      'Mobile-First (`min-width`) делает CSS короче и быстрее для смартфонов.',
      'Используйте кнопки **Desktop / Tablet / Mobile** в панели превью, чтобы тестировать медиа-запросы вживую!',
    ],
    taskIntro:
      'Сделайте страницу адаптивной по принципу **Mobile-First**: базовая `.layout` — 1 колонка; при `@media (min-width: 600px)` — 2 колонки (`2fr 1fr`) и изменение цвета/размера `.status`; для `.banner` задайте `aspect-ratio: 16 / 9` и `max-width: 100%`. Проверьте результат переключателем Mobile (375px) ↔ Desktop!',
    bonusChallenge:
      'Скройте декоративную подсказку `.desktop-only` на экранах меньше `600px` (`display: none`), а на больших покажите (`display: inline-block`).',
    defaultTab: 'css',
    starterHtml: `<div class="status">
  Переключайте Desktop / Tablet / Mobile вверху превью!
  <span class="desktop-only">🖥️ Широкий экран</span>
</div>

<div class="layout">
  <main class="main-col">
    <div class="banner">Баннер 16:9</div>
    <h2>Основная статья</h2>
    <p>На телефоне боковая панель уходит вниз, а на широком экране встаёт справа.</p>
  </main>
  <aside class="side-col">
    <h3>Боковая панель</h3>
    <p>Полезные ссылки и виджеты.</p>
  </aside>
</div>`,
    starterCss: `* { box-sizing: border-box; }
.status {
  padding: 10px 14px;
  border-radius: 10px;
  background: #fef3c7;
  color: #92400e;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
}
.desktop-only { display: none; margin-left: 8px; }

/* База (Mobile-First): 1 колонка */
.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
.main-col, .side-col {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
}
.banner {
  background: linear-gradient(135deg, #0284c7, #38bdf8);
  color: #fff;
  font-weight: 700;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  /* Задайте max-width: 100% и aspect-ratio: 16 / 9 */
}

/* Добавьте @media (min-width: 600px) ниже */
`,
    solutionHtml: `<div class="status">
  Переключайте Desktop / Tablet / Mobile вверху превью!
  <span class="desktop-only">🖥️ Широкий экран</span>
</div>

<div class="layout">
  <main class="main-col">
    <div class="banner">Баннер 16:9</div>
    <h2>Основная статья</h2>
    <p>На телефоне боковая панель уходит вниз, а на широком экране встаёт справа.</p>
  </main>
  <aside class="side-col">
    <h3>Боковая панель</h3>
    <p>Полезные ссылки и виджеты.</p>
  </aside>
</div>`,
    solutionCss: `* { box-sizing: border-box; }
.status {
  padding: 10px 14px;
  border-radius: 10px;
  background: #fef3c7;
  color: #92400e;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
}
.desktop-only { display: none; margin-left: 8px; }

.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
.main-col, .side-col {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
}
.banner {
  max-width: 100%;
  aspect-ratio: 16 / 9;
  background: linear-gradient(135deg, #0284c7, #38bdf8);
  color: #fff;
  font-weight: 700;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 600px) {
  .layout {
    grid-template-columns: 2fr 1fr;
  }
  .status {
    background: #dcfce7;
    color: #166534;
  }
  .desktop-only {
    display: inline-block;
  }
}`,
    hints: [
      'В `.banner`: `max-width: 100%; aspect-ratio: 16 / 9;`.',
      'Напишите `@media (min-width: 600px) { .layout { grid-template-columns: 2fr 1fr; } .status { background: #dcfce7; } .desktop-only { display: inline-block; } }`.',
    ],
    checks: [
      { id: 'ar', label: 'Для .banner задано соотношение сторон aspect-ratio', type: 'cssRegex', regex: /\.banner\s*\{[^}]*aspect-ratio\s*:/i, hint: 'Добавьте `aspect-ratio: 16 / 9;` в `.banner`.' },
      { id: 'mw', label: 'Для .banner указан max-width: 100%', type: 'computed', selector: '.banner', prop: 'max-width', equals: '100%', hint: 'Добавьте `max-width: 100%;` в `.banner`.' },
      { id: 'mq', label: 'Написан медиа-запрос @media (min-width: ...)', type: 'cssRegex', regex: /@media\s*\([^)]*(?:min-width|width\s*>=)/i, hint: 'Добавьте `@media (min-width: 600px) { ... }`.' },
      { id: 'two-cols', label: 'На широком экране (1024px) .layout перестраивается в 2 колонки', test: ({ doc, win }) => {
        const el = doc.querySelector('.layout');
        if (!el) return false;
        return win.getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length >= 2;
      }, hint: 'Внутри `@media (min-width: 600px)` задайте `.layout { grid-template-columns: 2fr 1fr; }`.' },
      { id: 'desktop-badge', label: 'На широком экране отображается бейдж .desktop-only', type: 'computed', selector: '.desktop-only', prop: 'display', notValue: 'none', hint: 'Внутри `@media` добавьте `.desktop-only { display: inline-block; }`.' },
    ],
    quiz: [
      {
        q: 'Какой медиа-запрос используется в подходе Mobile-First?',
        options: ['@media (max-width: 480px)', '@media (min-width: 768px)', '@media print', '@media (color)'],
        answer: 1,
        explanation: 'При Mobile-First мы идём от меньшего к большему, расширяя макет через `min-width`.',
      },
      {
        q: 'Какое свойство заполняет контейнер изображением с обрезкой краёв, но БЕЗ растягивания и искажения?',
        options: ['object-fit: fill', 'object-fit: cover', 'resize: none', 'overflow: visible'],
        answer: 1,
        explanation: '`object-fit: cover` сохраняет пропорции картинки и аккуратно заполняет всю рамку.',
      },
    ],
  },

  {
    id: 'css-variables',
    moduleId: 'css-modern',
    num: 28,
    track: 'CSS',
    title: 'CSS-переменные (Custom Properties) и темы оформления',
    duration: '11 мин',
    xp: 80,
    level: 'Средний',
    summary:
      'Переменные CSS (`--accent`, `var(--accent)`) позволяют хранить цвета, радиусы и отступы в одном месте (`:root`), мгновенно переключать светлую/тёмную тему и не повторять одни и те же HEX-коды по всему файлу.',
    sources: [
      {
        provider: 'W3Schools',
        title: 'CSS Variables — The var() Function',
        url: 'https://www.w3schools.com/css/css3_variables.asp',
      },
      {
        provider: 'MDN',
        title: 'CSS Styling basics (Custom properties & organizing)',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Organizing',
      },
    ],
    theory: [
      {
        heading: 'Объявление и использование переменных',
        paragraphs: [
          'Имя переменной всегда начинается с **двух дефисов** (`--main-color`) и чувствительно к регистру. Глобальные переменные объявляют в псевдоклассе **`:root`** (это корневой `<html>`).',
          'Подставляются через `var(--имя, запасное-значение)`. В отличие от переменных Sass, CSS-переменные **живые** — их можно переопределять внутри любого класса (например `.dark-theme`) или `@media`!',
        ],
        code: {
          lang: 'css',
          title: 'Переключение темы в 4 строки CSS',
          snippet: `:root {\n  --bg: #ffffff;\n  --text: #0f172a;\n  --accent: #0284c7;\n  --radius: 14px;\n}\n\n.theme-dark {\n  --bg: #0f172a;\n  --text: #f8fafc;\n  --accent: #38bdf8;\n}\n\n.card {\n  background: var(--bg);\n  color: var(--text);\n  border-radius: var(--radius);\n}`,
        },
      },
    ],
    keyTakeaways: [
      'Объявляйте дизайн-токены (`--bg`, `--text`, `--accent`, `--radius`) в `:root`.',
      'Для тёмной темы достаточно переопределить переменные внутри класса `.dark` — менять стили кнопок и карточек заново не нужно!',
      'Вторым аргументом `var(--btn-bg, #0284c7)` можно задать запасное значение (fallback).',
    ],
    taskIntro:
      'Переведите две одинаковые карточки на CSS-переменные: объявите `--surface`, `--ink`, `--accent` и `--radius` в `:root`, примените их через `var(...)` в `.card` и `.cta`, и **переопределите** переменные внутри `.card.dark`, чтобы вторая карточка стала тёмной автоматически!',
    bonusChallenge:
      'Добавьте запасное значение (fallback) в `var(--radius, 12px)`.',
    defaultTab: 'css',
    starterHtml: `<div class="pair">
  <div class="card">
    <h3>Светлая тема</h3>
    <p>Использует глобальные переменные из <code>:root</code>.</p>
    <button class="cta" type="button">Подробнее</button>
  </div>

  <div class="card dark">
    <h3>Тёмная тема</h3>
    <p>Та же разметка, но переменные переопределены в <code>.dark</code>!</p>
    <button class="cta" type="button">Подробнее</button>
  </div>
</div>`,
    starterCss: `:root {
  /* Объявите --surface, --ink, --accent, --radius */
}

.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }

.card {
  padding: 20px;
  border: 1px solid #cbd5e1;
  /* Используйте var(--surface), var(--ink), var(--radius) */
}

.card.dark {
  /* Переопределите --surface, --ink и --accent */
  border-color: #334155;
}

.cta {
  margin-top: 10px;
  padding: 8px 16px;
  border: 0;
  border-radius: 8px;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
  /* Используйте var(--accent) */
}`,
    solutionHtml: `<div class="pair">
  <div class="card">
    <h3>Светлая тема</h3>
    <p>Использует глобальные переменные из <code>:root</code>.</p>
    <button class="cta" type="button">Подробнее</button>
  </div>

  <div class="card dark">
    <h3>Тёмная тема</h3>
    <p>Та же разметка, но переменные переопределены в <code>.dark</code>!</p>
    <button class="cta" type="button">Подробнее</button>
  </div>
</div>`,
    solutionCss: `:root {
  --surface: #f8fafc;
  --ink: #0f172a;
  --accent: #0284c7;
  --radius: 16px;
}

.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }

.card {
  padding: 20px;
  border: 1px solid #cbd5e1;
  background-color: var(--surface);
  color: var(--ink);
  border-radius: var(--radius, 12px);
}

.card.dark {
  --surface: #0f172a;
  --ink: #f8fafc;
  --accent: #f97316;
  border-color: #334155;
}

.cta {
  margin-top: 10px;
  padding: 8px 16px;
  border: 0;
  border-radius: 8px;
  background-color: var(--accent);
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}`,
    hints: [
      'В `:root` напишите: `--surface: #f8fafc; --ink: #0f172a; --accent: #0284c7; --radius: 16px;`.',
      'В `.card`: `background: var(--surface); color: var(--ink); border-radius: var(--radius);`.',
      'В `.card.dark`: переопределите `--surface: #0f172a; --ink: #f8fafc; --accent: #f97316;`.',
    ],
    checks: [
      { id: 'root', label: 'В :root объявлены переменные --surface, --ink, --accent и --radius', test: ({ cleanCss }) => {
        const m = cleanCss.match(/:root\s*\{([^}]+)\}/i);
        if (!m) return false;
        const b = m[1];
        return /--surface\s*:/.test(b) && /--ink\s*:/.test(b) && /--accent\s*:/.test(b) && /--radius\s*:/.test(b);
      }, hint: 'Добавьте все 4 переменные внутри `:root { ... }`.' },
      { id: 'var-used', label: 'Переменные применены через функцию var(--...)', test: ({ cleanCss }) => (cleanCss.match(/var\(--[a-z-]+/gi) || []).length >= 4, hint: 'Используйте `var(--surface)`, `var(--ink)`, `var(--radius)` и `var(--accent)`.' },
      { id: 'dark-diff', label: 'Вторая карточка .card.dark отличается фоном и цветом текста от первой', test: ({ doc, win }) => {
        const cards = doc.querySelectorAll('.card');
        if (cards.length < 2) return false;
        const c1 = win.getComputedStyle(cards[0]);
        const c2 = win.getComputedStyle(cards[1]);
        return c1.backgroundColor !== c2.backgroundColor && c1.color !== c2.color;
      }, hint: 'Переопределите `--surface` и `--ink` внутри `.card.dark`.' },
      { id: 'btn-accent', label: 'Кнопка .cta окрашена через var(--accent)', test: ({ doc, win }) => {
        const btns = doc.querySelectorAll('.cta');
        return btns.length >= 2 && win.getComputedStyle(btns[0]).backgroundColor !== 'rgba(0, 0, 0, 0)';
      }, hint: 'Добавьте `background-color: var(--accent);` в `.cta`.' },
    ],
    quiz: [
      {
        q: 'С каких символов обязательно начинается имя CSS-переменной?',
        options: ['$', '@', '--', '%'],
        answer: 2,
        explanation: 'Например: `--primary-color: #0284c7;`.',
      },
      {
        q: 'Что произойдёт при записи `color: var(--unknown, #ef4444)`?',
        options: [
          'Синтаксическая ошибка',
          'Применится запасной цвет `#ef4444`',
          'Цвет станет прозрачным',
          'Создастся переменная `--unknown`',
        ],
        answer: 1,
        explanation: 'Второй аргумент `var()` — это fallback-значение на случай, если переменная не определена.',
      },
    ],
  },

  {
    id: 'css-transitions-animations',
    moduleId: 'css-modern',
    num: 29,
    track: 'CSS',
    title: 'Трансформации, плавные переходы (transition) и @keyframes',
    duration: '14 мин',
    xp: 90,
    level: 'Продвинутый',
    summary:
      'Оживите интерфейс без JavaScript! Изучите GPU-ускоренные трансформации (`transform`), плавные переходы при наведении (`transition`) и покадровые анимации (`@keyframes` + `animation`).',
    sources: [
      {
        provider: 'W3Schools',
        title: 'CSS Transitions, Animations & 2D Transforms',
        url: 'https://www.w3schools.com/css/css3_transitions.asp',
      },
      {
        provider: 'MDN',
        title: 'Advanced styling effects',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Advanced_styling_effects',
      },
    ],
    theory: [
      {
        heading: 'transform, transition и @keyframes',
        bullets: [
          '**`transform`** не пересчитывает поток (работает плавно на 60 FPS!): `translateY(-4px)`, `scale(1.05)`, `rotate(10deg)`.',
          '**`transition`** плавно меняет свойство между состояниями (например `:hover`): `transition: transform 0.25s ease, background-color 0.25s ease;`. *Совет: ставьте `transition` на обычное состояние элемента, а не на `:hover`, чтобы обратный ход тоже был плавным!*',
          '**`@keyframes`** задаёт бесконечные или многошаговые анимации (`0%`, `50%`, `100%`), подключаемые через `animation: pulse 1.8s ease-in-out infinite;`.',
        ],
        code: {
          lang: 'css',
          title: 'Пульсирующий индикатор «Онлайн»',
          snippet: `@keyframes pulse {\n  0%, 100% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.35); opacity: 0.55; }\n}\n.dot {\n  width: 12px;\n  height: 12px;\n  border-radius: 50%;\n  background: #10b981;\n  animation: pulse 1.6s ease-in-out infinite;\n}`,
        },
        callout: {
          type: 'a11y',
          title: 'Забота о пользователе: prefers-reduced-motion',
          text: 'Некоторым людям резкие анимации причиняют дискомфорт. Профессионалы всегда добавляют `@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }`.',
        },
      },
    ],
    keyTakeaways: [
      'Для высокой производительности анимируйте в первую очередь `transform` и `opacity` (а не `width`/`top`/`left`).',
      'Задавайте `transition` на основном селекторе, чтобы анимация была плавной и при уходе курсора.',
      '`infinite alternate` заставляет `@keyframes` плавно ходить туда-обратно.',
    ],
    taskIntro:
      'Оживите интерфейс: добавьте плавный `transition` и `transform` при наведении на `.magic-btn`, создайте правило `@keyframes` для пульсации индикатора `.live-dot` и примените бесконечную анимацию `animation: ... infinite` (а также добавьте вращающийся `.spinner`!).',
    bonusChallenge:
      'Добавьте `@media (prefers-reduced-motion: reduce)` для доступности.',
    defaultTab: 'css',
    starterHtml: `<div class="stage">
  <div class="status-pill">
    <span class="live-dot"></span>
    Gemini API онлайн
  </div>

  <button class="magic-btn" type="button">Наведи на меня ✨</button>

  <div class="spinner" aria-label="Загрузка"></div>
</div>`,
    starterCss: `.stage {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  padding: 24px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #065f46;
  font-weight: 600;
  font-size: 14px;
}

.live-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #10b981;
  /* Подключите анимацию pulse */
}

.magic-btn {
  padding: 12px 24px;
  border: 0;
  border-radius: 12px;
  background: #0284c7;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  /* Добавьте transition */
}
/* Добавьте .magic-btn:hover с transform */

.spinner {
  width: 34px;
  height: 34px;
  border: 4px solid #e2e8f0;
  border-top-color: #f97316;
  border-radius: 50%;
  /* Подключите бесконечное вращение spin */
}

/* Опишите @keyframes ниже */
`,
    solutionHtml: `<div class="stage">
  <div class="status-pill">
    <span class="live-dot"></span>
    Gemini API онлайн
  </div>

  <button class="magic-btn" type="button">Наведи на меня ✨</button>

  <div class="spinner" aria-label="Загрузка"></div>
</div>`,
    solutionCss: `.stage {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  padding: 24px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #065f46;
  font-weight: 600;
  font-size: 14px;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.45); opacity: 0.45; }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.live-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #10b981;
  animation: pulse 1.5s ease-in-out infinite;
}

.magic-btn {
  padding: 12px 24px;
  border: 0;
  border-radius: 12px;
  background: #0284c7;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease;
}
.magic-btn:hover {
  background: #0369a1;
  transform: translateY(-3px) scale(1.03);
  box-shadow: 0 10px 24px rgba(2, 132, 199, 0.35);
}

.spinner {
  width: 34px;
  height: 34px;
  border: 4px solid #e2e8f0;
  border-top-color: #f97316;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}`,
    hints: [
      'В `.magic-btn`: `transition: transform 0.25s ease, background 0.25s ease;`.',
      'В `.magic-btn:hover`: `transform: translateY(-3px) scale(1.03);`.',
      '`@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.4); opacity: 0.5; } }` + `animation: pulse 1.5s infinite;`.',
      '`@keyframes spin { to { transform: rotate(360deg); } }` + `animation: spin 0.9s linear infinite;`.',
    ],
    checks: [
      { id: 'trans', label: 'На кнопке .magic-btn задан transition', test: ({ doc, win }) => {
        const el = doc.querySelector('.magic-btn');
        return el && parseFloat(win.getComputedStyle(el).transitionDuration) > 0;
      }, hint: 'Добавьте `transition: transform 0.25s ease;` в `.magic-btn`.' },
      { id: 'hover-tf', label: 'В .magic-btn:hover используется transform', type: 'cssRegex', regex: /\.magic-btn:hover\s*\{[^}]*transform\s*:/i, hint: 'Добавьте `transform: translateY(-3px) scale(1.03);`.' },
      { id: 'kf', label: 'Объявлено правило @keyframes', type: 'cssRegex', regex: /@keyframes\s+[a-z0-9_-]+/i, hint: 'Напишите `@keyframes pulse { ... }`.' },
      { id: 'dot-anim', label: 'К .live-dot подключена бесконечная анимация (infinite)', test: ({ doc, win }) => {
        const el = doc.querySelector('.live-dot');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.animationName !== 'none' && cs.animationIterationCount === 'infinite';
      }, hint: 'Добавьте `animation: pulse 1.5s ease-in-out infinite;`.' },
      { id: 'spin-anim', label: 'К .spinner подключено вращение (animation: ... infinite)', test: ({ doc, win }) => {
        const el = doc.querySelector('.spinner');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.animationName !== 'none' && cs.animationIterationCount === 'infinite';
      }, hint: 'Добавьте `@keyframes spin { to { transform: rotate(360deg); } }` и `animation: spin 0.9s linear infinite;`.' },
    ],
    quiz: [
      {
        q: 'Какие два свойства анимируются наиболее плавно (ускоряются видеокартой GPU)?',
        options: ['width и height', 'margin и padding', 'transform и opacity', 'border-width и font-size'],
        answer: 2,
        explanation: '`transform` и `opacity` не вызывают дорогостоящий перерасчёт раскладки (layout/reflow).',
      },
      {
        q: 'Куда правильно писать `transition`, чтобы эффект был плавным и при наведении, и при уходе курсора?',
        options: ['В правило `.btn:hover`', 'В базовое правило `.btn`', 'В `<body>`', 'В `@keyframes`'],
        answer: 1,
        explanation: 'Если указать `transition` только в `:hover`, при уводе мыши элемент резко «щёлкнет» обратно.',
      },
    ],
  },

  {
    id: 'project-landing',
    moduleId: 'css-modern',
    num: 30,
    track: 'PROJECT',
    title: 'Проект 3: Итоговый адаптивный лендинг (HTML5 + CSS3)',
    duration: '30 мин',
    xp: 250,
    level: 'Проект',
    summary:
      'Финальный выпускной проект курса! Соберите стильный, полностью адаптивный и доступный лендинг IT-продукта, применив ВСЁ, что вы изучили: семантику HTML5, `:root` переменные, Flexbox, CSS Grid, медиа-запросы, форму подписки, градиенты и плавные `transition`.',
    sources: [
      {
        provider: 'MDN',
        title: 'MDN Learn Web Development — Core HTML & CSS',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout',
      },
      {
        provider: 'W3Schools',
        title: 'CSS Website Layout & Templates',
        url: 'https://www.w3schools.com/css/css_website_layout.asp',
      },
    ],
    theory: [
      {
        heading: 'Чек-лист выпускного проекта',
        bullets: [
          '**`:root` дизайн-токены**: цвета (`--bg`, `--accent`, `--text`), скругления.',
          '**`<header>` + `<nav>`** на Flexbox (`justify-content: space-between`, `align-items: center`).',
          '**Hero-секция** с главным `<h1>`, описанием и CTA-кнопкой с `transition` и `:hover`.',
          '**Секция преимуществ (`.features`)** на CSS Grid (минимум 3 карточки `<article>`).',
          '**Форма подписки (`<form>`)** с обязательным `input[type="email"][required]` и кнопкой `<button type="submit">`.',
          '**`<footer>`** с копирайтом.',
          '**Адаптивность (`@media`)** — проверьте Desktop (100%), Tablet (768px) и Mobile (375px)!',
        ],
        callout: {
          type: 'tip',
          title: 'Экспортируйте свой готовый сайт!',
          text: 'После завершения нажмите **«Экспорт HTML»** в панели превью, чтобы сохранить готовый файл на свой ПК, и попросите **Gemini AI** оценить вашу работу как Senior Frontend-разработчик!',
        },
      },
    ],
    keyTakeaways: [
      '🎉 Поздравляем! Завершив этот проект, вы прошли полный фундамент HTML5 и CSS3 по программам MDN Web Docs и W3Schools.',
      'Продолжайте оттачивать скорость в разделе **«Тренажёр»** и создавайте собственные проекты в **«Песочнице»**!',
    ],
    taskIntro:
      'Завершите HTML- и CSS-код выпускного лендинга для вымышленного сервиса (например, «CloudNote» или ваш собственный стартап) так, чтобы прошли все 8 проверок.',
    bonusChallenge:
      'Добавьте блок FAQ на базе `<details>`/`<summary>` и таблицу тарифов `<table>`!',
    defaultTab: 'css',
    starterHtml: `<header class="site-header">
  <div class="brand">⚡ CloudNote</div>
  <nav aria-label="Меню сайта">
    <a href="#features">Функции</a>
    <a href="#subscribe">Доступ</a>
  </nav>
</header>

<main>
  <section class="hero">
    <h1>Умные заметки для разработчиков</h1>
    <p>Храните сниппеты HTML и CSS, схемы и идеи в одном быстром приложении.</p>
    <a class="btn-cta" href="#subscribe">Попробовать бесплатно</a>
  </section>

  <section id="features" class="features">
    <article class="feat">
      <h3>Мгновенный поиск</h3>
      <p>Находите любую заметку или тег за миллисекунды.</p>
    </article>
    <article class="feat">
      <h3>Офлайн-режим</h3>
      <p>Работайте без интернета с автосинхронизацией.</p>
    </article>
    <article class="feat">
      <h3>Чистый Markdown</h3>
      <p>Подсветка синтаксиса и экспорт в HTML одним кликом.</p>
    </article>
  </section>

  <section id="subscribe" class="subscribe">
    <h2>Получите ранний доступ</h2>
    <form class="sub-form">
      <label for="sub-email" class="sr-only">Email</label>
      <input id="sub-email" type="email" required placeholder="you@example.com" />
      <button type="submit" class="btn-cta">Подписаться</button>
    </form>
  </section>
</main>

<footer class="site-footer">
  © 2026 CloudNote · Сделано в MarkupLab AI
</footer>`,
    starterCss: `/* 1. Объявите CSS-переменные в :root */
:root {
  --accent: #0284c7;
}

* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: #0f172a; background: #f8fafc; }

/* 2. Оформите .site-header и nav на Flexbox */
.site-header { padding: 16px 24px; background: #0f172a; color: #fff; }
.brand { font-weight: 800; font-size: 18px; }
nav a { color: #cbd5e1; text-decoration: none; font-weight: 500; }

/* 3. Оформите .hero с градиентом и .btn-cta с transition + :hover */
.hero { padding: 48px 24px; text-align: center; background: #1e293b; color: #fff; }
.btn-cta { display: inline-block; padding: 11px 22px; background: var(--accent); color: #fff; text-decoration: none; border: 0; border-radius: 10px; font-weight: 700; cursor: pointer; }

/* 4. Превратите .features в адаптивный CSS Grid */
.features { padding: 32px 24px; max-width: 960px; margin: 0 auto; }
.feat { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; }

.subscribe { text-align: center; padding: 32px 24px; background: #e0f2fe; }
.sub-form { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.sub-form input { padding: 10px 14px; border: 1px solid #94a3b8; border-radius: 10px; min-width: 220px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }

.site-footer { text-align: center; padding: 18px; font-size: 13px; color: #64748b; }

/* 5. Добавьте @media для мобильной адаптации */
`,
    solutionHtml: `<header class="site-header">
  <div class="brand">⚡ CloudNote</div>
  <nav aria-label="Меню сайта">
    <a href="#features">Функции</a>
    <a href="#subscribe">Доступ</a>
  </nav>
</header>

<main>
  <section class="hero">
    <h1>Умные заметки для разработчиков</h1>
    <p>Храните сниппеты HTML и CSS, схемы и идеи в одном быстром приложении.</p>
    <a class="btn-cta" href="#subscribe">Попробовать бесплатно</a>
  </section>

  <section id="features" class="features">
    <article class="feat">
      <h3>Мгновенный поиск</h3>
      <p>Находите любую заметку или тег за миллисекунды.</p>
    </article>
    <article class="feat">
      <h3>Офлайн-режим</h3>
      <p>Работайте без интернета с автосинхронизацией.</p>
    </article>
    <article class="feat">
      <h3>Чистый Markdown</h3>
      <p>Подсветка синтаксиса и экспорт в HTML одним кликом.</p>
    </article>
  </section>

  <section id="subscribe" class="subscribe">
    <h2>Получите ранний доступ</h2>
    <form class="sub-form">
      <label for="sub-email" class="sr-only">Email</label>
      <input id="sub-email" type="email" required placeholder="you@example.com" />
      <button type="submit" class="btn-cta">Подписаться</button>
    </form>
  </section>
</main>

<footer class="site-footer">
  © 2026 CloudNote · Сделано в MarkupLab AI
</footer>`,
    solutionCss: `:root {
  --bg: #f8fafc;
  --dark: #0f172a;
  --accent: #f97316;
  --accent-hover: #ea580c;
  --radius: 14px;
}

* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: var(--dark); background: var(--bg); }

.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: var(--dark);
  color: #fff;
}
.brand { font-weight: 800; font-size: 18px; }
nav { display: flex; gap: 18px; }
nav a { color: #cbd5e1; text-decoration: none; font-weight: 500; transition: color 0.2s; }
nav a:hover { color: #38bdf8; }

.hero {
  padding: 56px 24px;
  text-align: center;
  background: linear-gradient(135deg, #0f172a 0%, #0369a1 100%);
  color: #fff;
}
.hero h1 { font-size: clamp(1.6rem, 4vw, 2.5rem); margin: 0 0 12px; }
.hero p { max-width: 52ch; margin: 0 auto 22px; color: #e0f2fe; line-height: 1.6; }

.btn-cta {
  display: inline-block;
  padding: 11px 24px;
  background: var(--accent);
  color: #fff;
  text-decoration: none;
  border: 0;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}
.btn-cta:hover {
  background: var(--accent-hover);
  transform: translateY(-2px);
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  padding: 36px 24px;
  max-width: 960px;
  margin: 0 auto;
}
.feat {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}
.feat h3 { margin: 0 0 8px; color: #0369a1; }
.feat p { margin: 0; font-size: 14px; color: #475569; line-height: 1.55; }

.subscribe { text-align: center; padding: 36px 24px; background: #e0f2fe; }
.sub-form { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.sub-form input { padding: 10px 14px; border: 1px solid #94a3b8; border-radius: 10px; min-width: 220px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }

.site-footer { text-align: center; padding: 18px; font-size: 13px; color: #64748b; }

@media (max-width: 680px) {
  .site-header { flex-direction: column; gap: 10px; }
  .features { grid-template-columns: 1fr; }
}`,
    hints: [
      'Добавьте в `:root` минимум 3 переменные (`--bg`, `--dark`, `--accent`).',
      'Для `.site-header`: `display: flex; justify-content: space-between; align-items: center;`. Для `nav`: `display: flex; gap: 18px;`.',
      'Для `.hero` задайте `background: linear-gradient(135deg, #0f172a, #0369a1);`.',
      'Для `.features`: `display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;`, а в `@media (max-width: 680px)` переведите в `1fr`.',
    ],
    checks: [
      { id: 'sem', label: 'Сохранена семантика: <header>, <nav>, <main>, 3+ <article>, <footer>', test: ({ doc }) => Boolean(doc.querySelector('header nav') && doc.querySelector('main') && doc.querySelectorAll('article').length >= 3 && doc.querySelector('footer')), hint: 'Не удаляйте основные семантические теги.' },
      { id: 'vars', label: 'В :root объявлено минимум 3 CSS-переменных (--...)', test: ({ cleanCss }) => {
        const m = cleanCss.match(/:root\s*\{([^}]+)\}/i);
        return m && (m[1].match(/--[a-z0-9-]+\s*:/gi) || []).length >= 3;
      }, hint: 'Добавьте минимум 3 переменные в `:root`.' },
      { id: 'hdr-flex', label: 'Шапка .site-header оформлена через Flexbox (space-between)', test: ({ doc, win }) => {
        const el = doc.querySelector('.site-header');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'flex' && cs.justifyContent === 'space-between';
      }, hint: 'Добавьте `display: flex; justify-content: space-between; align-items: center;`.' },
      { id: 'hero-grad', label: 'У секции .hero задан градиентный фон (linear-gradient)', type: 'cssRegex', regex: /\.hero\s*\{[^}]*linear-gradient\(/i, hint: 'Задайте `background: linear-gradient(135deg, #0f172a, #0369a1);`.' },
      { id: 'feat-grid', label: 'Секция .features оформлена на CSS Grid (3 колонки на десктопе + gap)', test: ({ doc, win }) => {
        const el = doc.querySelector('.features');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return cs.display === 'grid' && cs.gridTemplateColumns.trim().split(/\s+/).length >= 3 && parseFloat(cs.gap || cs.columnGap) >= 10;
      }, hint: 'Задайте `display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;`.' },
      { id: 'cta-fx', label: 'У кнопки .btn-cta есть плавный transition и :hover', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('.btn-cta');
        return el && parseFloat(win.getComputedStyle(el).transitionDuration) > 0 && /\.btn-cta:hover\s*\{[^}]+\}/i.test(cleanCss);
      }, hint: 'Добавьте `transition: 0.2s;` в `.btn-cta` и правило `.btn-cta:hover { ... }`.' },
      { id: 'form', label: 'Есть рабочая форма с input[type="email"][required] и button[type="submit"]', test: ({ doc }) => Boolean(doc.querySelector('form input[type="email"][required]') && doc.querySelector('form button[type="submit"]')), hint: 'Проверьте форму подписки.' },
      { id: 'media', label: 'Добавлен медиа-запрос @media для адаптивности', type: 'cssRegex', regex: /@media\s*\([^)]*width/i, hint: 'Добавьте `@media (max-width: 680px) { .features { grid-template-columns: 1fr; } }`.' },
    ],
    quiz: [
      {
        q: 'Какой инструмент лучше подходит для шапки сайта с логотипом слева и меню справа?',
        options: ['HTML <table>', 'Flexbox (justify-content: space-between)', 'float: left', '<br>'],
        answer: 1,
        explanation: 'Flexbox идеально решает одномерное выравнивание в шапке и навигации.',
      },
      {
        q: 'Для чего в CSS-проекте используют `:root { --accent: ... }`?',
        options: [
          'Чтобы ускорить интернет',
          'Чтобы централизованно хранить цвета/токены и легко менять тему всего сайта',
          'Это обязательный тег HTML',
          'Чтобы скрыть код от браузера',
        ],
        answer: 1,
        explanation: 'Единый источник правды для цветов, шрифтов и отступов делает поддержку сайта простой и быстрой.',
      },
    ],
  },
];

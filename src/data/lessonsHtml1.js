export const LESSONS_HTML_1 = [
  // ======================== MODULE 1: ОСНОВЫ HTML ========================
  {
    id: 'html-syntax',
    moduleId: 'html-basics',
    num: 1,
    track: 'HTML',
    title: 'Введение в HTML: элементы, теги и структура документа',
    duration: '12 мин',
    xp: 60,
    level: 'Начальный',
    summary:
      'HTML (HyperText Markup Language) — это язык разметки, который задаёт содержание и структуру любой веб-страницы. Вы разберётесь, из чего состоит HTML-элемент, что такое атрибуты, пустые (void) теги и скелет HTML5-документа.',
    sources: [
      {
        provider: 'MDN',
        title: 'Basic HTML syntax',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Introduction & Elements',
        url: 'https://www.w3schools.com/html/html_intro.asp',
      },
    ],
    theory: [
      {
        heading: 'Что такое HTML и почему это НЕ язык программирования',
        paragraphs: [
          '**HTML** расшифровывается как *HyperText Markup Language* (язык гипертекстовой разметки). По определению **MDN Web Docs**, HTML не выполняет вычисления и не содержит циклов — его задача состоит в том, чтобы **обернуть (разметить) контент** так, чтобы браузер, поисковые роботы и скринридеры понимали смысл каждого фрагмента.',
          'Если сравнить веб-сайт с домом, то **HTML** — это его каркас, стены и комнаты, **CSS** — обои, цвета, мебель и планировка, а **JavaScript** — электричество, лифты и умные приборы.',
        ],
      },
      {
        heading: 'Анатомия HTML-элемента',
        paragraphs: [
          'Обычный HTML-элемент состоит из трёх частей: **открывающего тега**, **содержимого** и **закрывающего тега** (со слэшем `/`).',
        ],
        table: {
          headers: ['Часть', 'Пример', 'Назначение'],
          rows: [
            ['Открывающий тег', '<p class="lead">', 'Показывает браузеру, где начинается элемент и какого он типа'],
            ['Атрибут', 'class="lead"', 'Передаёт дополнительную информацию об элементе (имя="значение")'],
            ['Содержимое', 'Привет, мир!', 'Текст или другие вложенные HTML-элементы'],
            ['Закрывающий тег', '</p>', 'Завершает элемент. Забытый закрывающий тег ломает вёрстку!'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Элемент с атрибутом и вложенностью',
          snippet: `<p class="intro" title="Всплывающая подсказка">\n  Я изучаю <strong>HTML5</strong> с нуля!\n</p>`,
        },
        callout: {
          type: 'warn',
          title: 'Правильная вложенность тегов',
          text: 'Теги должны закрываться в порядке, обратном открытию. Правильно: `<p>Мой <strong>код</strong></p>`. Неправильно: `<p>Мой <strong>код</p></strong>`.',
        },
      },
      {
        heading: 'Пустые (void) элементы и комментарии',
        paragraphs: [
          'Некоторые элементы не имеют содержимого и **не требуют закрывающего тега** (по W3Schools — *empty elements*, по MDN — *void elements*). Примеры: `<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`.',
          '**HTML-комментарии** пишутся внутри `<!-- ... -->`. Браузер игнорирует их при отображении, но они помогают оставлять заметки в коде и временно отключать фрагменты разметки.',
        ],
      },
      {
        heading: 'Базовая структура HTML5-документа',
        paragraphs: [
          'Каждый полноценный HTML-файл начинается с объявления `<!DOCTYPE html>`, которое включает в браузере **современный стандартный режим** (standards mode).',
        ],
        code: {
          lang: 'html',
          title: 'Скелет страницы (HTML5)',
          snippet: `<!DOCTYPE html>\n<html lang="ru">\n  <head>\n    <meta charset="UTF-8" />\n    <title>Моя первая страница</title>\n  </head>\n  <body>\n    <!-- Видимое содержимое страницы -->\n    <h1>Добро пожаловать!</h1>\n    <p>Это мой первый HTML-документ.</p>\n  </body>\n</html>`,
          tryHtml: `<!DOCTYPE html>\n<html lang="ru">\n  <head>\n    <meta charset="UTF-8" />\n    <title>Моя первая страница</title>\n  </head>\n  <body>\n    <!-- Видимое содержимое страницы -->\n    <h1>Добро пожаловать!</h1>\n    <p title="Подсказка">Это мой первый HTML-документ.</p>\n  </body>\n</html>`,
        },
        bullets: [
          '`<!DOCTYPE html>` — инструкция браузеру, что используется HTML5 (регистр не важен, но принято писать так).',
          '`<html lang="ru">` — корневой элемент; атрибут `lang` помогает скринридерам и переводчикам.',
          '`<head>` — служебная часть (заголовок вкладки, кодировка, стили) — не видна на странице.',
          '`<body>` — всё, что видит пользователь в окне браузера.',
        ],
      },
    ],
    keyTakeaways: [
      'HTML-документ всегда начинается с `<!DOCTYPE html>` и корневого тега `<html lang="ru">`.',
      'Атрибуты пишутся только в открывающем теге: `name="value"`.',
      'Закрывайте парные теги в обратном порядке вложенности; пустые теги (`<hr>`, `<br>`, `<img>`) не закрываются.',
      'Имена тегов и атрибутов по стандарту принято писать в **нижнем регистре** (`<p>`, а не `<P>`).',
    ],
    taskIntro:
      'Соберите свой первый полноценный HTML5-документ с правильным `DOCTYPE`, языком, комментарием, заголовком, абзацем с атрибутом `title` и горизонтальной линией `<hr>`.',
    bonusChallenge:
      'Добавьте второй абзац с информацией о том, какой сайт вы мечтаете создать, и выделите в нём ключевое слово тегом `<strong>`.',
    defaultTab: 'html',
    starterHtml: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Заготовка</title>
  </head>
  <body>
    <!-- Напишите код ниже -->
    
  </body>
</html>`,
    starterCss: `body {
  font-family: system-ui, sans-serif;
  max-width: 640px;
  margin: 24px auto;
  color: #1e293b;
}`,
    solutionHtml: `<!DOCTYPE html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <title>Моя первая страница</title>
  </head>
  <body>
    <!-- Мой первый HTML5-документ -->
    <h1>Привет, веб-разработка!</h1>
    <hr />
    <p title="Описание курса">Я начал изучать HTML и CSS на практике.</p>
  </body>
</html>`,
    solutionCss: `body {
  font-family: system-ui, sans-serif;
  max-width: 640px;
  margin: 24px auto;
  color: #1e293b;
}`,
    hints: [
      'Добавьте атрибут `lang="ru"` внутрь открывающего тега `<html lang="ru">`.',
      'Внутри `<body>` добавьте `<h1>Любой заголовок</h1>` и `<p title="подсказка">Текст</p>`.',
      'Пустой элемент горизонтальной линии пишется как `<hr>` или `<hr />`.',
    ],
    checks: [
      {
        id: 'doctype',
        label: 'Документ начинается с объявления <!DOCTYPE html>',
        type: 'htmlRegex',
        regex: /<!doctype\s+html>/i,
        includeComments: true,
        hint: 'Первая строка должна быть `<!DOCTYPE html>`.',
      },
      {
        id: 'lang',
        label: 'У тега <html> указан атрибут lang="ru"',
        type: 'attr',
        selector: 'html',
        attr: 'lang',
        equals: 'ru',
        hint: 'Измените `<html>` на `<html lang="ru">`.',
      },
      {
        id: 'h1',
        label: 'Внутри <body> есть заголовок <h1> с текстом',
        type: 'text',
        selector: 'body h1',
        minLen: 2,
        hint: 'Напишите, например: `<h1>Привет, мир!</h1>`.',
      },
      {
        id: 'p-title',
        label: 'Добавлен абзац <p> с непустым атрибутом title',
        type: 'attr',
        selector: 'body p',
        attr: 'title',
        nonEmpty: true,
        hint: 'Пример: `<p title="Мой первый абзац">Изучаю HTML!</p>`.',
      },
      {
        id: 'hr',
        label: 'Добавлен пустой элемент-разделитель <hr>',
        type: 'exists',
        selector: 'body hr',
        hint: 'Вставьте `<hr>` между заголовком и абзацем.',
      },
      {
        id: 'comment',
        label: 'В коде присутствует HTML-комментарий <!-- ... -->',
        type: 'htmlRegex',
        regex: /<!--[\s\S]+?-->/,
        includeComments: true,
        hint: 'Добавьте комментарий в формате `<!-- текст комментария -->`.',
      },
    ],
    quiz: [
      {
        q: 'Для чего нужна строка `<!DOCTYPE html>` в самом начале файла?',
        options: [
          'Подключает стили CSS3',
          'Сообщает браузеру, что документ написан на HTML5 (включает стандартный режим)',
          'Создаёт заголовок вкладки браузера',
          'Задаёт кодировку UTF-8',
        ],
        answer: 1,
        explanation:
          'По спецификации MDN, `<!DOCTYPE html>` переключает браузер в режим соответствия стандартам (standards mode), предотвращая устаревший quirks mode.',
      },
      {
        q: 'Какой из перечисленных тегов является пустым (void element) и НЕ требует закрывающего тега?',
        options: ['<p>', '<strong>', '<hr>', '<div>'],
        answer: 2,
        explanation:
          '`<hr>`, `<br>`, `<img>`, `<input>`, `<meta>` — пустые элементы. Они не могут содержать дочерних узлов.',
      },
      {
        q: 'Где правильно записывать атрибуты HTML-элемента?',
        options: [
          'В закрывающем теге',
          'Между открывающим и закрывающим тегом',
          'Только в открывающем теге',
          'Внутри комментария <!-- -->',
        ],
        answer: 2,
        explanation:
          'Атрибуты всегда размещаются внутри открывающего тега (или единственного тега для void-элементов) через пробел: `<p class="note">`.',
      },
    ],
  },

  {
    id: 'html-head',
    moduleId: 'html-basics',
    num: 2,
    track: 'HTML',
    title: 'Что внутри <head>? Метаданные, кодировка и SEO',
    duration: '10 мин',
    xp: 60,
    level: 'Начальный',
    summary:
      'Элемент `<head>` невидим на самой странице, но критически важен: здесь задаются заголовок вкладки `<title>`, кодировка `UTF-8`, адаптивный `viewport`, описание для поисковиков и подключение CSS.',
    sources: [
      {
        provider: 'MDN',
        title: "What's in the head? Web page metadata",
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Head & Page Title',
        url: 'https://www.w3schools.com/html/html_head.asp',
      },
    ],
    theory: [
      {
        heading: 'Основные элементы внутри <head>',
        paragraphs: [
          'Всё, что находится в `<head>`, называется **метаданными** — это *«данные о данных»*, которые описывают сам документ для браузера, поисковых систем (Google, Яндекс) и соцсетей.',
        ],
        table: {
          headers: ['Тег', 'Пример', 'Зачем нужен'],
          rows: [
            ['<meta charset>', '<meta charset="UTF-8">', 'Кодировка текста. UTF-8 поддерживает кириллицу, иероглифы и эмодзи'],
            ['<meta viewport>', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', 'Делает страницу адаптивной на смартфонах (без этого телефоны «сжимают» сайт)'],
            ['<title>', '<title>Магазин книг</title>', 'Название вкладки браузера, закладки и заголовок в поиске'],
            ['<meta description>', '<meta name="description" content="...">', 'Краткое описание страницы для поисковой выдачи (SEO)'],
            ['<meta author>', '<meta name="author" content="Анна">', 'Имя автора документа'],
            ['<link rel="stylesheet">', '<link rel="stylesheet" href="style.css">', 'Подключение внешнего файла CSS'],
            ['<link rel="icon">', '<link rel="icon" href="favicon.ico">', 'Иконка сайта (favicon) во вкладке браузера'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Правильный современный <head>',
          snippet: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <meta name="description" content="Портфолио веб-разработчика: проекты на HTML и CSS." />\n  <meta name="author" content="Иван Петров" />\n  <title>Портфолио — Иван Петров</title>\n  <link rel="stylesheet" href="style.css" />\n</head>`,
        },
        callout: {
          type: 'info',
          title: 'Разница между <title> и <h1>',
          text: 'На MDN часто подчёркивают: `<title>` — это имя **вкладки браузера** и всего документа (находится в `<head>`), а `<h1>` — главный **видимый заголовок** на самой странице (внутри `<body>`).',
        },
      },
    ],
    keyTakeaways: [
      'Всегда указывайте `<meta charset="UTF-8">` первым тегом внутри `<head>`, чтобы избежать «кракозябр» в кириллице.',
      'Без `<meta name="viewport" ...>` медиа-запросы CSS на мобильных устройствах работают некорректно.',
      '`<meta name="description">` напрямую влияет на сниппет сайта в Google и Яндексе.',
    ],
    taskIntro:
      'Оформите грамотный раздел `<head>` для сайта-портфолио: добавьте кодировку UTF-8, `viewport`, SEO-описание `description`, автора `author` и осмысленный `<title>`.',
    bonusChallenge:
      'Добавьте в `<body>` мини-карточку, объясняющую, как ваша страница будет выглядеть в поисковой выдаче Google.',
    defaultTab: 'html',
    starterHtml: `<!DOCTYPE html>
<html lang="ru">
  <head>
    <!-- Заполните метаданные здесь -->
    <title></title>
  </head>
  <body>
    <div class="snippet">
      <div class="url">https://example.ru › portfolio</div>
      <h1>Портфолио веб-разработчика</h1>
      <p>Настройте правильные мета-теги в разделе &lt;head&gt;!</p>
    </div>
  </body>
</html>`,
    starterCss: `.snippet {
  font-family: system-ui, sans-serif;
  max-width: 560px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
}
.url { font-size: 13px; color: #475569; margin-bottom: 4px; }
h1 { font-size: 20px; color: #1d4ed8; margin: 0 0 6px; }
p { font-size: 14px; color: #334155; margin: 0; }`,
    solutionHtml: `<!DOCTYPE html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Портфолио начинающего фронтенд-разработчика: вёрстка на HTML5 и CSS3." />
    <meta name="author" content="Алексей Смирнов" />
    <title>Портфолио — Веб-разработчик</title>
  </head>
  <body>
    <div class="snippet">
      <div class="url">https://example.ru › portfolio</div>
      <h1>Портфолио веб-разработчика</h1>
      <p>Метаданные в разделе &lt;head&gt; настроены по стандартам MDN!</p>
    </div>
  </body>
</html>`,
    solutionCss: `.snippet {
  font-family: system-ui, sans-serif;
  max-width: 560px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
}
.url { font-size: 13px; color: #475569; margin-bottom: 4px; }
h1 { font-size: 20px; color: #1d4ed8; margin: 0 0 6px; }
p { font-size: 14px; color: #334155; margin: 0; }`,
    hints: [
      'Кодировка задаётся так: `<meta charset="UTF-8" />`.',
      'Адаптивный viewport: `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`.',
      'Описание для SEO: `<meta name="description" content="Ваше описание страницы" />`.',
    ],
    checks: [
      {
        id: 'charset',
        label: 'Указан <meta charset="UTF-8">',
        type: 'attr',
        selector: 'head meta[charset]',
        attr: 'charset',
        equals: 'utf-8',
        hint: 'Добавьте `<meta charset="UTF-8">` внутрь `<head>`.',
      },
      {
        id: 'viewport',
        label: 'Добавлен <meta name="viewport"> с width=device-width',
        type: 'attr',
        selector: 'head meta[name="viewport"]',
        attr: 'content',
        includes: 'width=device-width',
        hint: 'Добавьте `<meta name="viewport" content="width=device-width, initial-scale=1.0">`.',
      },
      {
        id: 'desc',
        label: 'Добавлен <meta name="description"> с описанием (от 10 символов)',
        type: 'attr',
        selector: 'head meta[name="description"]',
        attr: 'content',
        regex: /.{10,}/,
        hint: 'Добавьте `<meta name="description" content="Описание вашего сайта...">`.',
      },
      {
        id: 'author',
        label: 'Добавлен <meta name="author"> с именем автора',
        type: 'attr',
        selector: 'head meta[name="author"]',
        attr: 'content',
        nonEmpty: true,
        hint: 'Добавьте `<meta name="author" content="Ваше имя">`.',
      },
      {
        id: 'title',
        label: 'Заполнен тег <title> (минимум 4 символа)',
        type: 'text',
        selector: 'head title',
        minLen: 4,
        hint: 'Напишите название страницы внутри `<title>...</title>`.',
      },
    ],
    quiz: [
      {
        q: 'Какой тег отвечает за отображение текста на вкладке браузера?',
        options: ['<header>', '<h1>', '<title>', '<meta name="title">'],
        answer: 2,
        explanation: 'Тег `<title>` внутри `<head>` задаёт заголовок вкладки, название закладки и заголовок документа.',
      },
      {
        q: 'Почему на всех современных сайтах используют `charset="UTF-8"`?',
        options: [
          'Она ускоряет загрузку картинок',
          'Она включает символы почти всех языков мира, включая русский и эмодзи',
          'Это требование только для CSS Grid',
          'Она шифрует пароли пользователей',
        ],
        answer: 1,
        explanation: 'UTF-8 — универсальная кодировка Unicode, поддерживающая любые алфавиты мира.',
      },
      {
        q: 'Каким тегом подключается внешний файл стилей `style.css`?',
        options: [
          '<style src="style.css">',
          '<css href="style.css">',
          '<link rel="stylesheet" href="style.css">',
          '<script src="style.css">',
        ],
        answer: 2,
        explanation: 'Внешние таблицы стилей подключаются внутри `<head>` с помощью `<link rel="stylesheet" href="style.css">`.',
      },
    ],
  },

  {
    id: 'html-text',
    moduleId: 'html-basics',
    num: 3,
    track: 'HTML',
    title: 'Заголовки (h1–h6), абзацы и иерархия текста',
    duration: '10 мин',
    xp: 60,
    level: 'Начальный',
    summary:
      'Заголовки шести уровней (`<h1>`–`<h6>`) и абзацы (`<p>`) создают понятную структуру статьи — как оглавление в книге. Узнайте правила иерархии из MDN и особенности пробелов в HTML.',
    sources: [
      {
        provider: 'MDN',
        title: 'Headings and paragraphs',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Headings_and_paragraphs',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Headings & Paragraphs',
        url: 'https://www.w3schools.com/html/html_headings.asp',
      },
    ],
    theory: [
      {
        heading: '6 уровней заголовков: от <h1> до <h6>',
        paragraphs: [
          'В HTML существует ровно 6 уровней заголовков: `<h1>` — самый главный заголовок страницы, `<h2>` — заголовки крупных разделов, `<h3>` — подразделы внутри `<h2>`, и так далее до `<h6>`.',
          '**Золотые правила иерархии (MDN & W3Schools):**',
        ],
        bullets: [
          'Используйте **один `<h1>`** на страницу (главная тема документа).',
          '**Не пропускайте уровни**: после `<h1>` должен идти `<h2>`, а не сразу `<h4>`.',
          '**Никогда не выбирайте заголовок ради размера шрифта!** Размер текста всегда меняется через CSS (`font-size`).',
          'Поисковики и программы чтения с экрана строят навигацию по заголовкам — плохая иерархия ухудшает SEO и доступность.',
        ],
        code: {
          lang: 'html',
          title: 'Правильное дерево заголовков',
          snippet: `<h1>Кофе: полное руководство</h1>\n<p>Кофе — один из самых популярных напитков в мире.</p>\n\n<h2>Основные сорта</h2>\n<h3>Арабика</h3>\n<p>Обладает мягким вкусом и лёгкой кислинкой.</p>\n<h3>Робуста</h3>\n<p>Более крепкий сорт с высоким содержанием кофеина.</p>`,
        },
      },
      {
        heading: 'Абзацы <p>, переносы <br> и схлопывание пробелов',
        paragraphs: [
          'В HTML браузер **схлопывает** (объединяет) любые подряд идущие пробелы, табуляции и переносы строк внутри текста в один обычный пробел. Чтобы начать новый абзац, используйте отдельный тег `<p>`.',
          'Для принудительного переноса строки *внутри* одного абзаца (например, в адресе или стихотворении) используется пустой тег `<br>`. А если нужно сохранить все пробелы и отступы как в коде — используйте `<pre>`.',
        ],
        callout: {
          type: 'tip',
          title: 'Не используйте <br><br> для отступов!',
          text: 'Вставлять несколько `<br>` подряд ради пустого места — плохая практика. Для вертикальных отступов есть CSS-свойство `margin`.',
        },
      },
    ],
    keyTakeaways: [
      'Соблюдайте строгую вложенность: `h1 → h2 → h3 → h4`.',
      'Размер заголовка регулируется через CSS, а уровень тега — по смыслу.',
      'Лишние пробелы и Enter в HTML-коде браузер сворачивает в один пробел (кроме тега `<pre>`).',
    ],
    taskIntro:
      'Разметьте мини-статью о вашем любимом хобби или технологии с правильной иерархией: один `<h1>`, два раздела `<h2>`, минимум один подраздел `<h3>`, не менее трёх абзацев `<p>` и почтовый адрес или стих с переносом `<br>`.',
    bonusChallenge:
      'Добавьте блок `<pre>` с небольшим ASCII-рисунком или фрагментом форматированного текста.',
    defaultTab: 'html',
    starterHtml: `<!-- Превратите этот текст в структурированную статью -->
Космический туризм
Путешествия на орбиту становятся реальностью XXI века.

Популярные направления
Орбитальные станции
Туристы проводят несколько дней на высоте 400 км.

Контакты центра
Москва, ул. Космонавтов, д. 12`,
    starterCss: `body {
  max-width: 640px;
  line-height: 1.65;
  color: #1e293b;
}
h1 { color: #0f172a; border-bottom: 2px solid #f97316; padding-bottom: 6px; }
h2 { color: #0369a1; margin-top: 22px; }
h3 { color: #334155; }`,
    solutionHtml: `<h1>Космический туризм</h1>
<p>Путешествия на орбиту постепенно становятся реальностью XXI века.</p>

<h2>Популярные направления</h2>
<h3>Орбитальные станции</h3>
<p>Туристы могут провести несколько дней на высоте около 400 километров и увидеть Землю из космоса.</p>

<h2>Контакты центра</h2>
<p>
  Россия, г. Москва<br />
  ул. Космонавтов, д. 12
</p>`,
    solutionCss: `body {
  max-width: 640px;
  line-height: 1.65;
  color: #1e293b;
}
h1 { color: #0f172a; border-bottom: 2px solid #f97316; padding-bottom: 6px; }
h2 { color: #0369a1; margin-top: 22px; }
h3 { color: #334155; }`,
    hints: [
      'Оберните главный заголовок в `<h1>...</h1>`, а разделы — в `<h2>...</h2>`.',
      'Подраздел «Орбитальные станции» оберните в `<h3>...</h3>`.',
      'В абзаце с адресом вставьте `<br>` между городом и улицей.',
    ],
    checks: [
      {
        id: 'one-h1',
        label: 'На странице ровно один главный заголовок <h1> с текстом',
        test: ({ doc }) => {
          const list = doc.querySelectorAll('h1');
          return list.length === 1 && list[0].textContent.trim().length > 2;
        },
        hint: 'Используйте ровно один `<h1>` на странице.',
      },
      {
        id: 'two-h2',
        label: 'Создано минимум два заголовка раздела <h2>',
        type: 'count',
        selector: 'h2',
        min: 2,
        hint: 'Оберните оба раздела в `<h2>...</h2>`.',
      },
      {
        id: 'one-h3',
        label: 'Создан минимум один подраздел <h3>',
        type: 'exists',
        selector: 'h3',
        hint: 'Добавьте заголовок третьего уровня `<h3>...</h3>`.',
      },
      {
        id: 'three-p',
        label: 'Добавлено минимум 3 абзаца <p>',
        type: 'count',
        selector: 'p',
        min: 3,
        hint: 'Оберните текстовые фрагменты в теги `<p>...</p>`.',
      },
      {
        id: 'br',
        label: 'Использован перенос строки <br> внутри абзаца',
        type: 'exists',
        selector: 'p br',
        hint: 'Вставьте `<br>` внутри тега `<p>`.',
      },
    ],
    quiz: [
      {
        q: 'Сколько уровней заголовков существует в стандарте HTML?',
        options: ['3 (h1–h3)', '5 (h1–h5)', '6 (h1–h6)', 'Неограниченно'],
        answer: 2,
        explanation: 'В HTML определены ровно 6 уровней: от `<h1>` до `<h6>`. Тега `<h7>` не существует.',
      },
      {
        q: 'Как браузер отобразит текст `<p>Привет       мир!</p>`?',
        options: [
          'Сохранит все 7 пробелов',
          'Уберёт все пробелы: «Приветмир!»',
          'Сожмёт пробелы в один: «Привет мир!»',
          'Выдаст ошибку синтаксиса',
        ],
        answer: 2,
        explanation: 'По умолчанию браузер сворачивает последовательности пробелов и переносов строк в один пробел.',
      },
      {
        q: 'Какой тег сохраняет пробелы, табуляцию и переносы строк ровно так, как написано в коде?',
        options: ['<p>', '<pre>', '<br>', '<span>'],
        answer: 1,
        explanation: 'Элемент `<pre>` (preformatted text) выводит текст с сохранением пробелов, обычно моноширинным шрифтом.',
      },
    ],
  },

  {
    id: 'html-emphasis',
    moduleId: 'html-basics',
    num: 4,
    track: 'HTML',
    title: 'Семантика текста: выделение, цитаты, код и аббревиатуры',
    duration: '12 мин',
    xp: 70,
    level: 'Начальный',
    summary:
      'В HTML выделение текста несёт **смысл** (семантику), а не просто визуальный стиль. Разберёмся, чем `<strong>` лучше `<b>`, `<em>` лучше `<i>`, а также изучим цитаты, индексы, код и даты.',
    sources: [
      {
        provider: 'MDN',
        title: 'Emphasis and importance & Advanced text features',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Emphasis_and_importance',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Text Formatting & Quotations',
        url: 'https://www.w3schools.com/html/html_formatting.asp',
      },
    ],
    theory: [
      {
        heading: '<strong> и <em> против <b> и <i>',
        paragraphs: [
          'Визуально `<strong>` и `<b>` оба делают текст **жирным**, а `<em>` и `<i>` — *курсивным*. Но для программ чтения с экрана (screen readers) и поисковиков разница огромна:',
        ],
        table: {
          headers: ['Тег', 'Смысл (семантика)', 'Когда использовать'],
          rows: [
            ['<strong>', 'Высокая важность / срочность', 'Предупреждения, ключевые фразы («Внимание!»)'],
            ['<em>', 'Логическое ударение (emphasis)', 'Интонационный акцент («Я *рад*, что ты здесь»)'],
            ['<mark>', 'Подсветка маркером', 'Выделение найденного слова или важной цитаты'],
            ['<small>', 'Мелкий примечательный текст', 'Копирайты, сноски, юридические оговорки'],
            ['<del> / <ins>', 'Удалённый / добавленный текст', 'Старая и новая цена, правки в документе'],
            ['<sub> / <sup>', 'Нижний / верхний индекс', 'Формулы H₂O (`H<sub>2</sub>O`) и степени x² (`x<sup>2</sup>`)'],
          ],
        },
      },
      {
        heading: 'Цитаты, аббревиатуры, код и время',
        paragraphs: [
          'MDN выделяет несколько полезных семантических тегов, которые делают технический и редакционный текст профессиональным:',
        ],
        table: {
          headers: ['Тег', 'Назначение', 'Пример'],
          rows: [
            ['<blockquote>', 'Крупная блочная цитата (с атрибутом `cite`)', '<blockquote cite="https://...">...</blockquote>'],
            ['<q>', 'Короткая встроенная цитата (кавычки ставит браузер)', '<q>Простота — залог надёжности</q>'],
            ['<abbr>', 'Аббревиатура с расшифровкой в `title`', '<abbr title="HyperText Markup Language">HTML</abbr>'],
            ['<code> / <kbd>', 'Фрагмент кода / клавиша клавиатуры', 'Нажмите <kbd>Ctrl+S</kbd>'],
            ['<time>', 'Машиночитаемая дата/время (`datetime`)', '<time datetime="2026-12-05">5 декабря 2026</time>'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Пример семантической заметки',
          snippet: `<article>\n  <p>Опубликовано <time datetime="2026-12-05">5 декабря 2026</time></p>\n  <p>\n    Вода имеет формулу H<sub>2</sub>O, а энергия — E = mc<sup>2</sup>.\n    Изучите <abbr title="Cascading Style Sheets">CSS</abbr>!\n  </p>\n  <p><strong>Важно:</strong> сохраняйте файл клавишами <kbd>Ctrl</kbd>+<kbd>S</kbd>.</p>\n  <blockquote cite="https://developer.mozilla.org/">\n    Семантический HTML делает веб доступным для каждого.\n  </blockquote>\n</article>`,
          tryHtml: `<p>Опубликовано <time datetime="2026-12-05">5 декабря 2026</time></p>\n<p>Формула воды: H<sub>2</sub>O, а <mark>степень</mark>: 2<sup>10</sup> = 1024.</p>\n<p><strong>Важно:</strong> используйте <code>&lt;strong&gt;</code> для <em>семантического</em> выделения!</p>\n<blockquote cite="https://developer.mozilla.org/">\n  «Семантический HTML делает веб доступным для каждого.»\n</blockquote>`,
        },
      },
    ],
    keyTakeaways: [
      'Для важного текста используйте `<strong>`, для интонационного акцента — `<em>`.',
      'Для формул используйте `<sub>` (нижний индекс) и `<sup>` (верхний индекс).',
      'Всегда добавляйте `title` к `<abbr>` и `datetime` к `<time>`.',
    ],
    taskIntro:
      'Оформите мини-справку по веб-технологиям: выделите важное через `<strong>`, акцент через `<em>`, подсветите слово `<mark>`, добавьте аббревиатуру `<abbr title="...">`, фрагмент кода `<code>`, блочную цитату `<blockquote>` и формулу с `<sup>` или `<sub>`.',
    bonusChallenge:
      'Добавьте тег `<time datetime="2026-12-05">` и старую/новую цену курса через `<del>` и `<ins>`.',
    defaultTab: 'html',
    starterHtml: `<h2>Заметка разработчика</h2>
<p>Важно: язык HTML описывает структуру, а не просто внешний вид.</p>
<p>Для отображения кода используйте специальный тег, а формулу H2O записывайте с нижним индексом.</p>
<p>Хороший код пишется для людей, а не только для машин.</p>`,
    starterCss: `body { max-width: 620px; line-height: 1.7; }
mark { background: #fef08a; padding: 1px 5px; border-radius: 4px; }
code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace; color: #be123c; }
blockquote { border-left: 4px solid #38bdf8; margin: 16px 0; padding: 8px 16px; background: #f0f9ff; color: #0c4a6e; }
abbr { text-decoration: underline dotted; cursor: help; }`,
    solutionHtml: `<h2>Заметка разработчика</h2>
<p>
  <strong>Важно:</strong> язык
  <abbr title="HyperText Markup Language">HTML</abbr> описывает
  <em>смысловую</em> структуру, а <mark>не только</mark> внешний вид.
</p>
<p>
  Для вывода кода применяйте тег <code>&lt;code&gt;</code>,
  а формулу воды пишите так: H<sub>2</sub>O (или степень: 10<sup>3</sup>).
</p>
<blockquote cite="https://developer.mozilla.org/">
  Хороший код пишется в первую очередь для людей, а уже потом для машин.
</blockquote>`,
    solutionCss: `body { max-width: 620px; line-height: 1.7; }
mark { background: #fef08a; padding: 1px 5px; border-radius: 4px; }
code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace; color: #be123c; }
blockquote { border-left: 4px solid #38bdf8; margin: 16px 0; padding: 8px 16px; background: #f0f9ff; color: #0c4a6e; }
abbr { text-decoration: underline dotted; cursor: help; }`,
    hints: [
      'Оберните слово «Важно:» в `<strong>Важно:</strong>`, а «смысловую» в `<em>смысловую</em>`.',
      'Аббревиатура: `<abbr title="HyperText Markup Language">HTML</abbr>`.',
      'Нижний индекс: `H<sub>2</sub>O`. Цитата: `<blockquote>...</blockquote>`.',
    ],
    checks: [
      { id: 'strong', label: 'Есть важное выделение <strong>', type: 'text', selector: 'strong', hint: 'Оберните важное слово в `<strong>...</strong>`.' },
      { id: 'em', label: 'Есть логический акцент <em>', type: 'text', selector: 'em', hint: 'Оберните слово в `<em>...</em>`.' },
      { id: 'mark', label: 'Есть подсветка <mark>', type: 'text', selector: 'mark', hint: 'Выделите фразу тегом `<mark>...</mark>`.' },
      { id: 'abbr', label: 'Есть аббревиатура <abbr> с атрибутом title', type: 'attr', selector: 'abbr', attr: 'title', nonEmpty: true, hint: 'Пример: `<abbr title="HyperText Markup Language">HTML</abbr>`.' },
      { id: 'code', label: 'Есть встроенный код <code>', type: 'text', selector: 'code', hint: 'Добавьте `<code>...</code>`.' },
      { id: 'sub-sup', label: 'Использован индекс <sub> или <sup>', type: 'exists', selector: 'sub, sup', hint: 'Напишите `H<sub>2</sub>O` или `x<sup>2</sup>`.' },
      { id: 'quote', label: 'Добавлена блочная цитата <blockquote>', type: 'text', selector: 'blockquote', minLen: 5, hint: 'Оберните цитату в `<blockquote>...</blockquote>`.' },
    ],
    quiz: [
      {
        q: 'Чем `<strong>` отличается от `<b>`?',
        options: [
          '<strong> делает шрифт крупнее',
          '<strong> передаёт смысловую важность (для SEO и скринридеров), а <b> — только визуальное выделение',
          '<b> запрещено использовать внутри <p>',
          'Ничем, это синонимы',
        ],
        answer: 1,
        explanation: 'По MDN, `<strong>` обозначает сильную важность или срочность, поэтому программы чтения с экрана могут менять интонацию.',
      },
      {
        q: 'Как правильно записать химическую формулу CO₂ в HTML?',
        options: ['CO<sup>2</sup>', 'CO<sub>2</sub>', 'CO<small>2</small>', 'CO<low>2</low>'],
        answer: 1,
        explanation: '`<sub>` (subscript) опускает текст в нижний индекс, а `<sup>` (superscript) поднимает в верхний.',
      },
      {
        q: 'Какой атрибут хранит машиночитаемую дату в элементе `<time>`?',
        options: ['date', 'value', 'datetime', 'timestamp'],
        answer: 2,
        explanation: 'Пример из MDN: `<time datetime="2026-12-05">5 декабря 2026</time>`.',
      },
    ],
  },

  {
    id: 'html-lists',
    moduleId: 'html-basics',
    num: 5,
    track: 'HTML',
    title: 'Списки в HTML: ul, ol, вложенные и списки описаний dl',
    duration: '11 мин',
    xp: 65,
    level: 'Начальный',
    summary:
      'В HTML есть три вида списков: маркированные (`<ul>`), нумерованные (`<ol>`) и списки описаний (`<dl>`). На практике из `<ul>` строят даже меню навигации, карточки и хлебные крошки!',
    sources: [
      {
        provider: 'MDN',
        title: 'Lists in HTML',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Lists',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Lists',
        url: 'https://www.w3schools.com/html/html_lists.asp',
      },
    ],
    theory: [
      {
        heading: 'Три типа списков',
        table: {
          headers: ['Тип', 'Тег-контейнер', 'Элементы внутри', 'Когда применять'],
          rows: [
            ['Маркированный', '<ul> (unordered)', '<li>', 'Когда порядок не важен (ингредиенты, меню, преимущества)'],
            ['Нумерованный', '<ol> (ordered)', '<li>', 'Когда порядок важен (рецепт, инструкция, рейтинг)'],
            ['Список описаний', '<dl> (description)', '<dt> (термин) и <dd> (описание)', 'Глоссарий, характеристики товара, FAQ'],
          ],
        },
        paragraphs: [
          'У `<ol>` есть полезные атрибуты: `start="5"` (начать нумерацию с 5), `type="A"` (буквы/римские `I`/`i`) и `reversed` (обратный отсчёт).',
        ],
      },
      {
        heading: 'Правильная вложенность списков',
        paragraphs: [
          'Внутри `<ul>` или `<ol>` **прямыми дочерними элементами** могут быть только `<li>`! Если нужно вложить подсписок, помещайте его **внутрь** `<li>`, а не рядом с ним.',
        ],
        code: {
          lang: 'html',
          title: 'Вложенный список и список описаний',
          snippet: `<ul>\n  <li>Фронтенд\n    <ul>\n      <li>HTML</li>\n      <li>CSS</li>\n    </ul>\n  </li>\n  <li>Бэкенд</li>\n</ul>\n\n<dl>\n  <dt>DOM</dt>\n  <dd>Объектная модель документа, которую строит браузер из HTML.</dd>\n</dl>`,
          tryHtml: `<h3>Стек веб-разработки</h3>\n<ul>\n  <li>Фронтенд\n    <ul>\n      <li>HTML5</li>\n      <li>CSS3</li>\n    </ul>\n  </li>\n  <li>Инструменты</li>\n</ul>\n<h3>Глоссарий</h3>\n<dl>\n  <dt><strong>HTML</strong></dt>\n  <dd>Язык разметки структуры веб-страницы.</dd>\n</dl>`,
        },
      },
    ],
    keyTakeaways: [
      'Внутри `<ul>` и `<ol>` разрешены только `<li>` на первом уровне.',
      'Вложенный список всегда кладётся **внутрь** тега `<li>`.',
      'Для пар «термин — определение» идеально подходит `<dl>` + `<dt>` + `<dd>`.',
    ],
    taskIntro:
      'Создайте страницу рецепта: маркированный список ингредиентов `<ul>` (минимум 3 пункта + **вложенный** `<ul>` для специй), нумерованный список шагов `<ol>` (минимум 3 шага) и короткий список характеристик `<dl>` (минимум 2 пары `<dt>`/`<dd>`).',
    bonusChallenge:
      'Добавьте к `<ol>` атрибут `start="1"` или создайте второй список с обратным отсчётом `reversed`.',
    defaultTab: 'html',
    starterHtml: `<h1>Рецепт пасты с соусом песто</h1>

<h2>Ингредиенты</h2>
<!-- Добавьте <ul> с 3+ <li> и вложенным <ul> внутри одного из <li> -->

<h2>Приготовление</h2>
<!-- Добавьте нумерованный список <ol> с 3+ шагами -->

<h2>О блюде</h2>
<!-- Добавьте список описаний <dl> с <dt> и <dd> -->`,
    starterCss: `body { max-width: 600px; line-height: 1.6; }
h1 { color: #15803d; }
h2 { color: #0f172a; margin-top: 20px; font-size: 18px; }
dt { font-weight: 700; color: #334155; margin-top: 8px; }
dd { margin-left: 16px; color: #475569; }`,
    solutionHtml: `<h1>Рецепт пасты с соусом песто</h1>

<h2>Ингредиенты</h2>
<ul>
  <li>Спагетти — 200 г</li>
  <li>Соус песто — 3 ст. ложки</li>
  <li>Специи и добавки
    <ul>
      <li>Пармезан — 40 г</li>
      <li>Соль и чёрный перец по вкусу</li>
    </ul>
  </li>
</ul>

<h2>Приготовление</h2>
<ol>
  <li>Доведите подсоленную воду до кипения.</li>
  <li>Отварите пасту до состояния аль денте (8–10 минут).</li>
  <li>Слейте воду, добавьте соус песто и посыпьте сыром.</li>
</ol>

<h2>О блюде</h2>
<dl>
  <dt>Время готовки</dt>
  <dd>15 минут</dd>
  <dt>Сложность</dt>
  <dd>Лёгкая — подойдёт новичкам</dd>
</dl>`,
    solutionCss: `body { max-width: 600px; line-height: 1.6; }
h1 { color: #15803d; }
h2 { color: #0f172a; margin-top: 20px; font-size: 18px; }
dt { font-weight: 700; color: #334155; margin-top: 8px; }
dd { margin-left: 16px; color: #475569; }`,
    hints: [
      'Не закрывайте `<li>` перед вложенным `<ul>`: `<li>Специи <ul><li>Соль</li></ul></li>`.',
      'Для шагов используйте `<ol><li>Шаг 1</li><li>Шаг 2</li><li>Шаг 3</li></ol>`.',
      'Для характеристик: `<dl><dt>Время</dt><dd>15 мин</dd><dt>Порции</dt><dd>2</dd></dl>`.',
    ],
    checks: [
      { id: 'ul', label: 'Есть маркированный список <ul> (минимум 3 пункта <li>)', type: 'count', selector: 'ul > li', min: 3, hint: 'Добавьте `<ul>` с тремя `<li>`.' },
      { id: 'nested', label: 'Внутри одного из <li> есть вложенный список <ul> или <ol>', type: 'exists', selector: 'li > ul > li, li > ol > li', hint: 'Поместите `<ul><li>...</li></ul>` прямо внутрь `<li>...</li>`.' },
      { id: 'ol', label: 'Есть нумерованный список <ol> (минимум 3 шага <li>)', type: 'count', selector: 'ol > li', min: 3, hint: 'Добавьте `<ol>` с тремя `<li>`.' },
      { id: 'dl-dt', label: 'Есть список описаний <dl> с минимум 2 терминами <dt>', type: 'count', selector: 'dl > dt', min: 2, hint: 'Добавьте минимум два `<dt>` внутрь `<dl>`.' },
      { id: 'dl-dd', label: 'У терминов есть минимум 2 описания <dd>', type: 'count', selector: 'dl > dd', min: 2, hint: 'После каждого `<dt>` добавьте `<dd>...</dd>`.' },
    ],
    quiz: [
      {
        q: 'Какой тег используется для нумерованного списка?',
        options: ['<ul>', '<ol>', '<dl>', '<nl>'],
        answer: 1,
        explanation: '`<ol>` — ordered list (упорядоченный / нумерованный список).',
      },
      {
        q: 'Куда правильно помещать вложенный подсписок `<ul>`?',
        options: [
          'Прямо между двумя закрытыми `</li>` и `<li>`',
          'Внутри открытого элемента `<li>` перед `</li>`',
          'Внутри `<head>`',
          'После закрывающего `</ul>`',
        ],
        answer: 1,
        explanation: 'По стандарту HTML прямыми детьми `<ul>`/`<ol>` могут быть только `<li>` (плюс `<script>`/`<template>`).',
      },
      {
        q: 'Что обозначает `<dd>` в списке описаний `<dl>`?',
        options: ['Заголовок документа', 'Описание (определение) термина', 'Дату публикации', 'Разделительную линию'],
        answer: 1,
        explanation: '`<dt>` — description term (термин), `<dd>` — description details (описание термина).',
      },
    ],
  },

  // ======================== MODULE 2: ССЫЛКИ, МЕДИА, ТАБЛИЦЫ, СЕМАНТИКА ========================
  {
    id: 'html-links',
    moduleId: 'html-media-sem',
    num: 6,
    track: 'HTML',
    title: 'Гиперссылки (<a>): пути, якоря, target и безопасность',
    duration: '12 мин',
    xp: 70,
    level: 'Начальный',
    summary:
      'Именно ссылки (`<a>`, anchor) превращают отдельные файлы во Всемирную паутину. Изучите абсолютные и относительные URL, якорную навигацию (`#id`), `mailto:`, `tel:` и безопасное открытие в новой вкладке.',
    sources: [
      {
        provider: 'MDN',
        title: 'Creating links',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Creating_links',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Links & Bookmarks',
        url: 'https://www.w3schools.com/html/html_links.asp',
      },
    ],
    theory: [
      {
        heading: 'Синтаксис и главные атрибуты <a>',
        table: {
          headers: ['Атрибут / схема', 'Пример', 'Поведение'],
          rows: [
            ['href="https://..."', 'href="https://developer.mozilla.org"', 'Абсолютный URL (переход на внешний сайт)'],
            ['href="about.html"', 'href="./pages/about.html"', 'Относительный путь внутри вашего проекта (`../` — на папку выше)'],
            ['href="#section"', 'href="#contacts"', 'Якорь: плавно прокручивает к элементу с `id="contacts"`'],
            ['mailto: / tel:', 'href="mailto:hi@site.ru"', 'Открывает почтовый клиент или звонилку на телефоне'],
            ['target="_blank"', 'target="_blank" rel="noopener noreferrer"', 'Открывает ссылку в новой вкладке безопасно'],
            ['download', '<a href="cv.pdf" download>', 'Предлагает скачать файл вместо открытия'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Примеры всех видов ссылок',
          snippet: `<nav>\n  <a href="#features">Возможности</a> |\n  <a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">MDN Docs</a> |\n  <a href="mailto:hello@example.com">Написать письмо</a>\n</nav>\n\n<section id="features">\n  <h2>Возможности</h2>\n</section>`,
        },
        callout: {
          type: 'a11y',
          title: 'Пишите понятный текст ссылки (MDN Best Practice)',
          text: 'Избегайте «Нажмите сюда» или «Подробнее». Пользователи скринридеров часто просматривают список всех ссылок отдельно от текста. Лучше: «Скачать прайс-лист (PDF, 2 МБ)» или «Открыть документацию MDN».',
        },
      },
    ],
    keyTakeaways: [
      'Для перехода по странице используйте `href="#id"` + соответствующий `id="..."` у целевого элемента.',
      'С `target="_blank"` всегда добавляйте `rel="noopener noreferrer"`.',
      'Внутри `<a>` можно оборачивать не только текст, но и картинки или целые карточки.',
    ],
    taskIntro:
      'Соберите блок навигации с четырьмя ссылками: внешней (на MDN или W3Schools, открывающейся в **новой вкладке** с `rel="noopener noreferrer"`), якорной `#contacts` (плюс элемент с `id="contacts"`), почтовой `mailto:` и телефонной `tel:`.',
    bonusChallenge:
      'Добавьте внизу страницы ссылку «Наверх» (`href="#top"`), ведущую к заголовку с `id="top"`.',
    defaultTab: 'html',
    starterHtml: `<h1 id="top">Центр обучения веб-разработке</h1>
<nav class="menu">
  <!-- Добавьте 4 ссылки сюда -->
</nav>

<div class="spacer">Прокрутите ниже или нажмите на якорную ссылку…</div>

<section>
  <h2>Контакты</h2>
  <p>Мы отвечаем каждый день с 10:00 до 19:00.</p>
</section>`,
    starterCss: `.menu { display: flex; flex-wrap: wrap; gap: 12px; padding: 12px; background: #f1f5f9; border-radius: 10px; }
.menu a { color: #0284c7; font-weight: 600; text-decoration: none; }
.menu a:hover { text-decoration: underline; }
.spacer { margin: 28px 0; padding: 48px 20px; border: 1px dashed #cbd5e1; border-radius: 10px; text-align: center; color: #64748b; }`,
    solutionHtml: `<h1 id="top">Центр обучения веб-разработке</h1>
<nav class="menu">
  <a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">Документация MDN</a>
  <a href="#contacts">Перейти к контактам</a>
  <a href="mailto:mentor@markuplab.ru">Написать на почту</a>
  <a href="tel:+79991234567">Позвонить нам</a>
</nav>

<div class="spacer">Прокрутите ниже или нажмите на якорную ссылку…</div>

<section id="contacts">
  <h2>Контакты</h2>
  <p>Мы отвечаем каждый день с 10:00 до 19:00.</p>
  <a href="#top">↑ Вернуться наверх</a>
</section>`,
    solutionCss: `.menu { display: flex; flex-wrap: wrap; gap: 12px; padding: 12px; background: #f1f5f9; border-radius: 10px; }
.menu a { color: #0284c7; font-weight: 600; text-decoration: none; }
.menu a:hover { text-decoration: underline; }
.spacer { margin: 28px 0; padding: 48px 20px; border: 1px dashed #cbd5e1; border-radius: 10px; text-align: center; color: #64748b; }`,
    hints: [
      'Внешняя ссылка: `<a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">MDN</a>`.',
      'Якорь: `<a href="#contacts">Контакты</a>` и добавьте `id="contacts"` на тег `<section id="contacts">`.',
      'Почта и телефон: `href="mailto:test@example.com"` и `href="tel:+79991234567"`.',
    ],
    checks: [
      { id: 'ext', label: 'Есть внешняя ссылка (https://...) с target="_blank"', type: 'attr', selector: 'a[href^="https://"]', attr: 'target', equals: '_blank', hint: 'Добавьте `target="_blank"` внешней ссылке.' },
      { id: 'rel', label: 'У ссылки с target="_blank" указан rel="noopener..."', type: 'attr', selector: 'a[target="_blank"]', attr: 'rel', includes: 'noopener', hint: 'Добавьте `rel="noopener noreferrer"`.' },
      { id: 'anchor', label: 'Есть якорная ссылка href="#contacts"', type: 'exists', selector: 'a[href="#contacts"]', hint: 'Добавьте `<a href="#contacts">Контакты</a>`.' },
      { id: 'target-id', label: 'На странице есть элемент с id="contacts"', type: 'exists', selector: '#contacts', hint: 'Добавьте `id="contacts"` к `<section>`.' },
      { id: 'mailto', label: 'Есть ссылка для письма (mailto:)', type: 'exists', selector: 'a[href^="mailto:"]', hint: 'Пример: `<a href="mailto:info@site.ru">Почта</a>`.' },
      { id: 'tel', label: 'Есть ссылка для звонка (tel:)', type: 'exists', selector: 'a[href^="tel:"]', hint: 'Пример: `<a href="tel:+79990000000">Телефон</a>`.' },
    ],
    quiz: [
      {
        q: 'Какой символ указывает в `href`, что ссылка ведёт на якорь (элемент с `id`) на этой же странице?',
        options: ['.', '@', '#', '/'],
        answer: 2,
        explanation: 'Символ `#` (хэш) обозначает фрагмент URL — браузер ищет элемент с таким `id`.',
      },
      {
        q: 'Что означает `../images/logo.png` в относительном пути?',
        options: [
          'Искать в корне диска C:',
          'Подняться на одну папку вверх, затем открыть папку images',
          'Скачать картинку из интернета',
          'Открыть скрытый файл',
        ],
        answer: 1,
        explanation: 'Две точки `..` поднимают путь на один уровень выше в структуре каталогов.',
      },
      {
        q: 'Зачем к `target="_blank"` рекомендуют добавлять `rel="noopener noreferrer"`?',
        options: [
          'Чтобы ссылка открылась быстрее',
          'Для защиты от доступа открытой вкладки к исходной странице и утечки referrer',
          'Чтобы убрать подчёркивание',
          'Чтобы ссылка работала офлайн',
        ],
        answer: 1,
        explanation: 'Это стандартная мера веб-безопасности (защита от reverse tabnabbing).',
      },
    ],
  },

  {
    id: 'html-images',
    moduleId: 'html-media-sem',
    num: 7,
    track: 'HTML',
    title: 'Изображения, <figure> и векторная графика <svg>',
    duration: '13 мин',
    xp: 75,
    level: 'Начальный',
    summary:
      'Узнайте, как правильно вставлять изображения через `<img>`, подписывать их семантически с помощью `<figure>` и `<figcaption>`, предотвращать «скачки» макета (`width`/`height`) и рисовать чёткий векторный `<svg>`.',
    sources: [
      {
        provider: 'MDN',
        title: 'HTML images & Including vector graphics',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_images',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Images & SVG',
        url: 'https://www.w3schools.com/html/html_images.asp',
      },
    ],
    theory: [
      {
        heading: 'Элемент <img> и обязательный атрибут alt',
        paragraphs: [
          '`<img>` — это пустой (void) элемент. У него два ключевых атрибута: **`src`** (путь к файлу или data URI) и **`alt`** (альтернативное текстовое описание).',
          'Текст в `alt` отображается, если картинка не загрузилась, озвучивается скринридерами для незрячих пользователей и помогает Google Картинкам понять содержимое. Если картинка чисто декоративная, пишите пустой `alt=""`.',
        ],
        bullets: [
          '**`width` и `height`** (в пикселях, без `px`) резервируют место до загрузки картинки — страница не «прыгает» (Cumulative Layout Shift).',
          '**`loading="lazy"`** откладывает загрузку картинок ниже экрана — ускоряет открытие сайта.',
          '**Форматы:** WebP / AVIF (лучшие для фото), PNG (прозрачность), SVG (иконки и логотипы — никогда не размываются!).',
        ],
      },
      {
        heading: 'Подписи через <figure> и <figcaption> + встроенный <svg>',
        paragraphs: [
          'Когда к иллюстрации, графику или диаграмме нужна подпись, оборачивайте их в `<figure>`, а саму подпись — в `<figcaption>`.',
          'Встроенный **`<svg>`** (Scalable Vector Graphics) позволяет рисовать логотипы, иконки и фигуры прямо в HTML: `<circle>`, `<rect>`, `<line>`, `<polygon>`, `<path>`.',
        ],
        code: {
          lang: 'html',
          title: 'Иллюстрация с подписью и встроенный SVG',
          snippet: `<figure>\n  <svg width="240" height="120" viewBox="0 0 240 120" role="img" aria-label="Закат над горами">\n    <rect width="240" height="120" rx="12" fill="#0f172a" />\n    <circle cx="175" cy="40" r="20" fill="#fb923c" />\n    <polygon points="0,120 85,42 165,120" fill="#334155" />\n    <polygon points="105,120 175,58 240,120" fill="#1e293b" />\n  </svg>\n  <figcaption>Векторный пейзаж на чистом SVG — чёткий при любом масштабе.</figcaption>\n</figure>`,
          tryHtml: `<figure>\n  <svg width="260" height="130" viewBox="0 0 240 120" role="img" aria-label="Закат над горами">\n    <rect width="240" height="120" rx="12" fill="#0f172a" />\n    <circle cx="175" cy="40" r="20" fill="#fb923c" />\n    <polygon points="0,120 85,42 165,120" fill="#334155" />\n    <polygon points="105,120 175,58 240,120" fill="#1e293b" />\n  </svg>\n  <figcaption>Векторный пейзаж на чистом SVG.</figcaption>\n</figure>`,
        },
      },
    ],
    keyTakeaways: [
      'Никогда не забывайте атрибут `alt` у `<img>` (`alt=""` — только для декора).',
      'Задавайте `width` и `height`, а для изображений вне первого экрана — `loading="lazy"`.',
      'Используйте `<figure>` + `<figcaption>` для семантической связи картинки и подписи.',
    ],
    taskIntro:
      'Оформите карточку с изображением: оберните готовый `<img>` (встроенный data-URI, чтобы работало даже офлайн!) в `<figure>`, добавьте осмысленный `alt`, `width`, `loading="lazy"`, подпись `<figcaption>` и нарисуйте рядом свой мини-логотип на `<svg>` (с `<rect>` и `<circle>`).',
    bonusChallenge:
      'Добавьте в `<svg>` текстовую подпись `<text x="50" y="55" fill="white">ML</text>` или треугольник `<polygon>`.',
    defaultTab: 'html',
    starterHtml: `<h2>Галерея и векторный логотип</h2>

<!-- 1. Оберните <img> в <figure>, добавьте alt, width="260", loading="lazy" и <figcaption> -->
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='140'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%230284c7'/%3E%3Cstop offset='1' stop-color='%2338bdf8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='260' height='140' rx='12' fill='url(%23g)'/%3E%3Ccircle cx='200' cy='42' r='22' fill='%23fde047'/%3E%3Cpolygon points='10,140 100,52 190,140' fill='%230369a1'/%3E%3C/svg%3E" />

<h3>Мой SVG-значок</h3>
<!-- 2. Создайте <svg width="96" height="96"> с <rect> и <circle> внутри -->`,
    starterCss: `figure {
  display: inline-block;
  margin: 0 0 18px;
  padding: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
}
figcaption {
  margin-top: 8px;
  font-size: 13px;
  color: #475569;
  text-align: center;
}`,
    solutionHtml: `<h2>Галерея и векторный логотип</h2>

<figure>
  <img
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='140'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%230284c7'/%3E%3Cstop offset='1' stop-color='%2338bdf8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='260' height='140' rx='12' fill='url(%23g)'/%3E%3Ccircle cx='200' cy='42' r='22' fill='%23fde047'/%3E%3Cpolygon points='10,140 100,52 190,140' fill='%230369a1'/%3E%3C/svg%3E"
    alt="Горы на фоне голубого неба и жёлтого солнца"
    width="260"
    height="140"
    loading="lazy"
  />
  <figcaption>Горный пейзаж — пример иллюстрации с подписью.</figcaption>
</figure>

<h3>Мой SVG-значок</h3>
<svg width="96" height="96" viewBox="0 0 96 96" role="img" aria-label="Логотип">
  <rect width="96" height="96" rx="20" fill="#0f172a" />
  <circle cx="48" cy="48" r="26" fill="#f97316" />
  <circle cx="48" cy="48" r="12" fill="#38bdf8" />
</svg>`,
    solutionCss: `figure {
  display: inline-block;
  margin: 0 0 18px;
  padding: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
}
figcaption {
  margin-top: 8px;
  font-size: 13px;
  color: #475569;
  text-align: center;
}`,
    hints: [
      'Оберните `<img>` в `<figure> ... <figcaption>Подпись</figcaption></figure>`.',
      'Добавьте к `<img>` атрибуты `alt="Горы и солнце" width="260" loading="lazy"`.',
      'SVG: `<svg width="96" height="96"><rect width="96" height="96" fill="#0f172a"/><circle cx="48" cy="48" r="24" fill="#f97316"/></svg>`.',
    ],
    checks: [
      { id: 'fig-img', label: 'Тег <img> находится внутри <figure>', type: 'exists', selector: 'figure img', hint: 'Поместите `<img>` внутрь `<figure>...</figure>`.' },
      { id: 'alt', label: 'У <img> задан непустой атрибут alt', type: 'attr', selector: 'img', attr: 'alt', regex: /.{3,}/, hint: 'Опишите картинку в `alt="..."`.' },
      { id: 'width', label: 'У <img> указан атрибут width', type: 'attr', selector: 'img', attr: 'width', nonEmpty: true, hint: 'Добавьте `width="260"`.' },
      { id: 'lazy', label: 'Включена ленивая загрузка loading="lazy"', type: 'attr', selector: 'img', attr: 'loading', equals: 'lazy', hint: 'Добавьте `loading="lazy"` к `<img>`.' },
      { id: 'caption', label: 'Добавлена подпись <figcaption> внутри <figure>', type: 'text', selector: 'figure figcaption', minLen: 3, hint: 'Добавьте `<figcaption>Описание</figcaption>`.' },
      { id: 'svg', label: 'Создан встроенный <svg> с фигурами <rect> и <circle>', test: ({ doc }) => Boolean(doc.querySelector('svg rect') && doc.querySelector('svg circle')), hint: 'Внутри `<svg>` добавьте `<rect ... />` и `<circle ... />`.' },
    ],
    quiz: [
      {
        q: 'Какой формат графики НЕ теряет чёткость при любом увеличении?',
        options: ['JPEG', 'PNG', 'SVG', 'GIF'],
        answer: 2,
        explanation: 'SVG — векторный формат, описывающий фигуры математическими формулами, а не сеткой пикселей.',
      },
      {
        q: 'Какое значение `alt` следует указать для чисто декоративной картинки-разделителя?',
        options: ['Не писать атрибут alt вообще', 'alt=""', 'alt="image1.png"', 'alt="none"'],
        answer: 1,
        explanation: 'Пустой `alt=""` говорит скринридеру пропустить картинку. Если убрать `alt` совсем, скринридер прочитает имя файла.',
      },
      {
        q: 'Что делает атрибут `loading="lazy"`?',
        options: [
          'Снижает качество картинки',
          'Откладывает загрузку изображения до приближения при прокрутке',
          'Делает картинку чёрно-белой',
          'Повторяет картинку фоном',
        ],
        answer: 1,
        explanation: 'Нативный lazy loading экономит трафик и ускоряет первую отрисовку страницы.',
      },
    ],
  },

  {
    id: 'html-media',
    moduleId: 'html-media-sem',
    num: 8,
    track: 'HTML',
    title: 'Видео, аудио и встраивание (<iframe>)',
    duration: '10 мин',
    xp: 65,
    level: 'Базовый',
    summary:
      'HTML5 позволяет встраивать видео (`<video>`) и звук (`<audio>`) без сторонних плагинов, подключать субтитры (`<track>`) и отображать сторонние страницы/виджеты внутри `<iframe>`.',
    sources: [
      {
        provider: 'MDN',
        title: 'HTML video and audio',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_video_and_audio',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Video, Audio & Iframes',
        url: 'https://www.w3schools.com/html/html5_video.asp',
      },
    ],
    theory: [
      {
        heading: 'Элементы <video> и <audio>',
        paragraphs: [
          'Оба элемента поддерживают вложенные теги **`<source>`**, чтобы браузер сам выбрал первый понятный формат (например, `video/webm` или `video/mp4`). Текст внутри `<video>...</video>` показывается как запасной вариант (fallback).',
        ],
        table: {
          headers: ['Атрибут', 'Описание'],
          rows: [
            ['controls', 'Показывает стандартную панель управления (play, громкость, полоса прокрутки)'],
            ['autoplay', 'Автозапуск (современные браузеры разрешают его только вместе с `muted`!)'],
            ['muted', 'Отключает звук по умолчанию'],
            ['loop', 'Зацикливает воспроизведение'],
            ['poster="img.jpg"', 'Обложка (кадр-превью) до запуска видео'],
            ['preload="metadata"', 'Загружать ли данные заранее (`none`, `metadata`, `auto`)'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Видеоплеер с несколькими форматами и субтитрами',
          snippet: `<video controls width="400" preload="metadata">\n  <source src="lesson.webm" type="video/webm" />\n  <source src="lesson.mp4" type="video/mp4" />\n  <track kind="subtitles" src="ru.vtt" srclang="ru" label="Русский" />\n  Ваш браузер не поддерживает HTML5-видео.\n</video>`,
        },
      },
      {
        heading: 'Встраивание через <iframe>',
        paragraphs: [
          'Элемент **`<iframe>`** (inline frame) встраивает другой HTML-документ внутрь вашей страницы (например, карту, YouTube-ролик или песочницу кода). Для доступности всегда указывайте атрибут **`title`**, а для безопасности — **`sandbox`**.',
        ],
        callout: {
          type: 'tip',
          title: 'Атрибут srcdoc',
          text: 'У `<iframe>` есть атрибут `srcdoc`, позволяющий передать HTML-код мини-документа напрямую без внешнего URL — именно так работает превью в этом приложении!',
        },
      },
    ],
    keyTakeaways: [
      'Всегда добавляйте `controls`, иначе пользователь не сможет нажать Play.',
      'Для доступности видео добавляйте `<track kind="subtitles">`, а для `<iframe>` — атрибут `title`.',
      'Автовоспроизведение (`autoplay`) работает в Chrome/Firefox/Safari только с атрибутом `muted`.',
    ],
    taskIntro:
      'Соберите медиаблок: добавьте `<video>` с `controls`, двумя `<source>` (`webm` и `mp4`) и резервным текстом; добавьте `<audio>` с `controls` и `<source>`; встройте мини-виджет через `<iframe>` с `title` и `srcdoc`.',
    bonusChallenge:
      'Добавьте внутрь `<video>` тег субтитров `<track kind="subtitles" srclang="ru" label="Русский" src="subs.vtt">`.',
    defaultTab: 'html',
    starterHtml: `<h2>Медиатека курса</h2>

<h3>1. Видеоурок</h3>
<!-- Создайте <video controls width="360"> с <source> внутри -->

<h3>2. Аудиоподкаст</h3>
<!-- Создайте <audio controls> с <source> внутри -->

<h3>3. Встроенный виджет (iframe)</h3>
<!-- Создайте <iframe title="..." srcdoc="..." width="360" height="90"></iframe> -->`,
    starterCss: `video, iframe {
  display: block;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #0f172a;
}
iframe { background: #ffffff; }
audio { width: 360px; max-width: 100%; }`,
    solutionHtml: `<h2>Медиатека курса</h2>

<h3>1. Видеоурок</h3>
<video controls width="360" muted preload="metadata">
  <source src="intro.webm" type="video/webm" />
  <source src="intro.mp4" type="video/mp4" />
  <track kind="subtitles" src="intro-ru.vtt" srclang="ru" label="Русский" />
  Ваш браузер не поддерживает встроенное видео.
</video>

<h3>2. Аудиоподкаст</h3>
<audio controls preload="none">
  <source src="podcast.mp3" type="audio/mpeg" />
  Ваш браузер не поддерживает аудио.
</audio>

<h3>3. Встроенный виджет (iframe)</h3>
<iframe
  title="Мини-карточка HTML5"
  width="360"
  height="90"
  srcdoc="<body style='font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:70px;margin:0;background:#f0f9ff;color:#0369a1;font-weight:600;'>Привет из встроенного iframe!</body>"
></iframe>`,
    solutionCss: `video, iframe {
  display: block;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #0f172a;
}
iframe { background: #ffffff; }
audio { width: 360px; max-width: 100%; }`,
    hints: [
      'Добавьте `<video controls width="360"><source src="a.webm" type="video/webm"><source src="a.mp4" type="video/mp4">Нет поддержки</video>`.',
      'Добавьте `<audio controls><source src="a.mp3" type="audio/mpeg"></audio>`.',
      'Для iframe укажите `title="Виджет"` и `srcdoc="<p>Привет!</p>"`.',
    ],
    checks: [
      { id: 'video', label: 'Есть <video> с атрибутом controls', type: 'exists', selector: 'video[controls]', hint: 'Добавьте `<video controls>...</video>`.' },
      { id: 'video-src', label: 'Внутри <video> указано минимум 2 тега <source>', type: 'count', selector: 'video source[src]', min: 2, hint: 'Укажите 2 `<source>` (например webm и mp4).' },
      { id: 'audio', label: 'Есть <audio> с атрибутом controls и <source>', type: 'exists', selector: 'audio[controls] source', hint: 'Добавьте `<audio controls><source src="track.mp3" type="audio/mpeg"></audio>`.' },
      { id: 'iframe-title', label: 'Есть <iframe> с непустым атрибутом title', type: 'attr', selector: 'iframe', attr: 'title', nonEmpty: true, hint: 'Атрибут `title` обязателен для доступности iframe.' },
      { id: 'iframe-doc', label: 'У <iframe> задан атрибут srcdoc с содержимым', type: 'attr', selector: 'iframe', attr: 'srcdoc', nonEmpty: true, hint: 'Добавьте `srcdoc="<p>Мини-виджет</p>"`.' },
    ],
    quiz: [
      {
        q: 'При каком условии современные браузеры разрешают `autoplay` у `<video>`?',
        options: [
          'Только если задан width="100%"',
          'Только если дополнительно указан атрибут `muted`',
          'Только в формате AVI',
          'Всегда без ограничений',
        ],
        answer: 1,
        explanation: 'Чтобы защитить пользователей от внезапного громкого звука, браузеры блокируют autoplay со звуком.',
      },
      {
        q: 'Какой тег используется для подключения субтитров к видео?',
        options: ['<caption>', '<subtitle>', '<track>', '<source>'],
        answer: 2,
        explanation: 'Элемент `<track kind="subtitles" src="ru.vtt" srclang="ru">` подключает текстовые дорожки WebVTT.',
      },
      {
        q: 'Зачем нужен атрибут `title` у тега `<iframe>`?',
        options: [
          'Меняет URL страницы',
          'Описывает содержимое фрейма для программ чтения с экрана (доступность)',
          'Убирает рамку',
          'Включает звук',
        ],
        answer: 1,
        explanation: 'По рекомендациям MDN и WCAG, каждый `<iframe>` должен иметь осмысленный `title`.',
      },
    ],
  },

  {
    id: 'html-tables',
    moduleId: 'html-media-sem',
    num: 9,
    track: 'HTML',
    title: 'Таблицы и их доступность (thead, tbody, scope, colspan)',
    duration: '14 мин',
    xp: 80,
    level: 'Базовый',
    summary:
      'Таблицы предназначены **только для табличных данных** (прайсы, расписания, статистика), а не для вёрстки макета. Научитесь создавать доступные таблицы со структурой `<thead>`, `<tbody>`, `<tfoot>`, `<caption>` и объединением ячеек.',
    sources: [
      {
        provider: 'MDN',
        title: 'HTML table basics & Table accessibility',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_table_basics',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Tables',
        url: 'https://www.w3schools.com/html/html_tables.asp',
      },
    ],
    theory: [
      {
        heading: 'Структура правильной таблицы',
        table: {
          headers: ['Тег', 'Расшифровка', 'Назначение'],
          rows: [
            ['<table>', 'Table', 'Корневой контейнер таблицы'],
            ['<caption>', 'Caption', 'Заголовок таблицы (ставится сразу после `<table>`)'],
            ['<thead>', 'Table Head', 'Группа строк «шапки» таблицы'],
            ['<tbody>', 'Table Body', 'Основная часть с данными'],
            ['<tfoot>', 'Table Foot', 'Итоговая строка (сумма, среднее)'],
            ['<tr>', 'Table Row', 'Одна строка таблицы'],
            ['<th>', 'Table Header', 'Ячейка-заголовок (используйте `scope="col"` или `scope="row"`)'],
            ['<td>', 'Table Data', 'Обычная ячейка с данными'],
          ],
        },
        paragraphs: [
          'Для объединения ячеек используются атрибуты **`colspan="N"`** (растянуть на N столбцов по горизонтали) и **`rowspan="N"`** (растянуть на N строк по вертикали).',
        ],
        code: {
          lang: 'html',
          title: 'Доступная таблица расходов',
          snippet: `<table>\n  <caption>Бюджет на март</caption>\n  <thead>\n    <tr>\n      <th scope="col">Категория</th>\n      <th scope="col">Сумма</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <th scope="row">Книги</th>\n      <td>2 500 ₽</td>\n    </tr>\n    <tr>\n      <th scope="row">Курсы</th>\n      <td>4 000 ₽</td>\n    </tr>\n  </tbody>\n  <tfoot>\n    <tr>\n      <td colspan="2">Итого: 6 500 ₽</td>\n    </tr>\n  </tfoot>\n</table>`,
          tryHtml: `<table>\n  <caption>Бюджет на март</caption>\n  <thead>\n    <tr><th scope="col">Категория</th><th scope="col">Сумма</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope="row">Книги</th><td>2 500 ₽</td></tr>\n    <tr><th scope="row">Курсы</th><td>4 000 ₽</td></tr>\n  </tbody>\n  <tfoot>\n    <tr><td colspan="2"><strong>Итого: 6 500 ₽</strong></td></tr>\n  </tfoot>\n</table>`,
        },
      },
    ],
    keyTakeaways: [
      'Добавляйте `<caption>` и `scope="col"` / `scope="row"` для доступности (MDN Table accessibility).',
      'В CSS используйте `border-collapse: collapse`, чтобы границы соседних ячеек не двоились.',
      'Никогда не верстайте раскладку всего сайта таблицами — для этого есть Flexbox и CSS Grid.',
    ],
    taskIntro:
      'Соберите таблицу сравнения тарифных планов (`<table>`): с заголовком `<caption>`, секциями `<thead>`, `<tbody>`, `<tfoot>`, тремя столбцами (`<th scope="col">`), минимум тремя строками данных в `<tbody>` и объединённой итоговой ячейкой `colspan` в `<tfoot>`.',
    bonusChallenge:
      'Добавьте зебра-подсветку строк в CSS: `tbody tr:nth-child(even) { background: #f8fafc; }`.',
    defaultTab: 'html',
    starterHtml: `<table>
  <!-- Добавьте caption, thead, tbody (3 строки), tfoot (с colspan) -->
</table>`,
    starterCss: `table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  border-radius: 8px;
  overflow: hidden;
}
caption {
  font-weight: 700;
  font-size: 17px;
  margin-bottom: 10px;
  text-align: left;
  color: #0f172a;
}
th, td {
  border: 1px solid #cbd5e1;
  padding: 10px 12px;
  text-align: left;
}
thead th { background: #0f172a; color: #ffffff; }
tbody tr:nth-child(even) { background: #f8fafc; }
tfoot td { background: #e0f2fe; font-weight: 600; color: #0369a1; }`,
    solutionHtml: `<table>
  <caption>Тарифы облачного хостинга</caption>
  <thead>
    <tr>
      <th scope="col">Тариф</th>
      <th scope="col">Диск SSD</th>
      <th scope="col">Цена / мес</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Старт</th>
      <td>10 ГБ</td>
      <td>Бесплатно</td>
    </tr>
    <tr>
      <th scope="row">Про</th>
      <td>100 ГБ</td>
      <td>590 ₽</td>
    </tr>
    <tr>
      <th scope="row">Команда</th>
      <td>500 ГБ</td>
      <td>1 990 ₽</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td colspan="3">При оплате за год действует скидка 20%</td>
    </tr>
  </tfoot>
</table>`,
    solutionCss: `table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
caption {
  font-weight: 700;
  font-size: 17px;
  margin-bottom: 10px;
  text-align: left;
  color: #0f172a;
}
th, td {
  border: 1px solid #cbd5e1;
  padding: 10px 12px;
  text-align: left;
}
thead th { background: #0f172a; color: #ffffff; }
tbody tr:nth-child(even) { background: #f8fafc; }
tfoot td { background: #e0f2fe; font-weight: 600; color: #0369a1; }`,
    hints: [
      'Сразу после `<table>` добавьте `<caption>Название таблицы</caption>`.',
      'В `<thead>` поместите `<tr>` с тремя `<th scope="col">...</th>`.',
      'В `<tfoot>` используйте `<td colspan="3">...</td>` (или `colspan="2"`).',
    ],
    checks: [
      { id: 'caption', label: 'Есть заголовок таблицы <caption>', type: 'text', selector: 'table caption', minLen: 3, hint: 'Добавьте `<caption>...</caption>` сразу после `<table>`.' },
      { id: 'thead', label: 'В <thead> минимум 3 заголовка <th scope="col">', type: 'count', selector: 'thead th[scope="col"]', min: 3, hint: 'Используйте `<th scope="col">` для заголовков столбцов.' },
      { id: 'tbody', label: 'В <tbody> минимум 3 строки <tr>', type: 'count', selector: 'tbody tr', min: 3, hint: 'Добавьте минимум 3 строки `<tr>` в `<tbody>`.' },
      { id: 'td', label: 'В <tbody> заполнены ячейки <td>', type: 'count', selector: 'tbody td', min: 6, hint: 'Заполните данные в ячейках `<td>`.' },
      { id: 'tfoot', label: 'Есть секция <tfoot> с объединённой ячейкой colspan', type: 'exists', selector: 'tfoot [colspan]', hint: 'В `<tfoot>` добавьте `<td colspan="3">Примечание</td>`.' },
    ],
    quiz: [
      {
        q: 'Какой атрибут объединяет ячейку на 3 столбца по горизонтали?',
        options: ['rowspan="3"', 'colspan="3"', 'span="3"', 'merge="3"'],
        answer: 1,
        explanation: '`colspan` (column span) растягивает ячейку по столбцам, `rowspan` — по строкам.',
      },
      {
        q: 'Какое CSS-свойство убирает двойные рамки между ячейками таблицы?',
        options: ['border-merge: true', 'border-collapse: collapse', 'table-border: single', 'border-spacing: none'],
        answer: 1,
        explanation: '`border-collapse: collapse` объединяет смежные границы ячеек в одну аккуратную линию.',
      },
      {
        q: 'Для чего нужен атрибут `scope="col"` у элемента `<th>`?',
        options: [
          'Меняет ширину колонки',
          'Явно связывает заголовок со всем столбцом для скринридеров',
          'Сортирует столбец по алфавиту',
          'Делает текст жирным',
        ],
        answer: 1,
        explanation: '`scope="col"` и `scope="row"` помогают вспомогательным технологиям озвучивать, к какому заголовку относится каждая ячейка.',
      },
    ],
  },

  {
    id: 'html-semantics',
    moduleId: 'html-media-sem',
    num: 10,
    track: 'HTML',
    title: 'Семантика HTML5, блочные и строчные элементы (div vs span)',
    duration: '14 мин',
    xp: 80,
    level: 'Базовый',
    summary:
      'Вместо «супа из `<div>`» современный HTML5 предлагает говорящие структурные теги: `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>` и интерактивный `<details>`.',
    sources: [
      {
        provider: 'MDN',
        title: 'Structuring documents',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Structuring_documents',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Semantic Elements & Block/Inline',
        url: 'https://www.w3schools.com/html/html5_semantic_elements.asp',
      },
    ],
    theory: [
      {
        heading: 'Главные семантические контейнеры HTML5',
        table: {
          headers: ['Тег', 'Назначение (по MDN и W3Schools)'],
          rows: [
            ['<header>', 'Шапка сайта или отдельной статьи (логотип, заголовок, поиск)'],
            ['<nav>', 'Блок основной навигации со ссылками'],
            ['<main>', 'Уникальное главное содержимое страницы (только один видимый `<main>`!)'],
            ['<article>', 'Самостоятельный фрагмент (пост в блоге, новость, карточка товара, комментарий)'],
            ['<section>', 'Тематический раздел документа, обычно со своим заголовком `<h2>`–`<h6>`'],
            ['<aside>', 'Боковая панель или косвенно связанный контент (реклама, ссылки по теме)'],
            ['<footer>', 'Подвал сайта или статьи (автор, контакты, копирайт)'],
            ['<details> + <summary>', 'Встроенный раскрывающийся блок (аккордеон) БЕЗ JavaScript!'],
          ],
        },
      },
      {
        heading: '<div> и <span>: блочные vs строчные',
        paragraphs: [
          'Когда подходящего семантического тега нет (нужна чистая «обёртка» для CSS-стилизации), используют **`<div>`** или **`<span>`**:',
        ],
        bullets: [
          '**Блочный (`<div>`, `<p>`, `<h1>`, `<ul>`, `<section>`)** — всегда начинается с новой строки и занимает всю доступную ширину (100%).',
          '**Строчный (`<span>`, `<a>`, `<strong>`, `<em>`, `<code>`)** — располагается в одной строке с текстом и занимает только ширину своего содержимого.',
        ],
        code: {
          lang: 'html',
          title: 'Раскрывающийся FAQ без JavaScript',
          snippet: `<details>\n  <summary>Нужен ли JavaScript для этого блока?</summary>\n  <p>Нет! Теги &lt;details&gt; и &lt;summary&gt; работают прямо в HTML5.</p>\n</details>`,
          tryHtml: `<details open>\n  <summary><strong>Зачем нужна семантика HTML5?</strong></summary>\n  <p>Она улучшает SEO, доступность (A11y) и читаемость кода для команды.</p>\n</details>`,
        },
      },
    ],
    keyTakeaways: [
      'На странице должен быть только один основной `<main>`.',
      'Используйте `<div>` и `<span>` только когда нет подходящего смыслового тега.',
      '`<details>` + `<summary>` создают интерактивный аккордеон на чистом HTML.',
    ],
    taskIntro:
      'Замените «div-суп» на чистую семантическую разметку блога: `<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, `<footer>` и добавьте интерактивный блок `<details>` с `<summary>`.',
    bonusChallenge:
      'Выделите внутри заголовка или абзаца одно слово с помощью строчного `<span class="accent">` и задайте ему оранжевый цвет в CSS.',
    defaultTab: 'html',
    starterHtml: `<!-- Перепишите эти <div> на семантические теги HTML5 -->
<div class="header">
  <h1>Веб-журнал</h1>
  <div class="nav">
    <a href="#news">Новости</a>
    <a href="#guides">Гайды</a>
  </div>
</div>

<div class="layout">
  <div class="main">
    <div class="post">
      <h2>Почему семантика важна</h2>
      <p>Браузеры и поисковые роботы лучше понимают <span class="accent">структурированный</span> код.</p>
    </div>
    <!-- Добавьте сюда <details> с <summary> -->
  </div>
  <div class="sidebar">
    <h3>Полезные ссылки</h3>
    <p>MDN Web Docs и W3Schools</p>
  </div>
</div>

<div class="footer">© 2026 Веб-журнал</div>`,
    starterCss: `header, footer { background: #0f172a; color: #f8fafc; padding: 14px 18px; border-radius: 10px; }
header h1 { margin: 0 0 6px; font-size: 20px; }
nav a { color: #38bdf8; margin-right: 14px; text-decoration: none; font-weight: 500; }
.layout { display: flex; gap: 16px; margin: 14px 0; }
main { flex: 2; }
article { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 10px; }
aside { flex: 1; background: #fff7ed; border: 1px solid #fed7aa; padding: 14px; border-radius: 10px; }
details { margin-top: 12px; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; background: #ffffff; }
summary { cursor: pointer; font-weight: 600; }
.accent { color: #ea580c; font-weight: 700; }
footer { font-size: 13px; color: #94a3b8; }`,
    solutionHtml: `<header>
  <h1>Веб-журнал</h1>
  <nav>
    <a href="#news">Новости</a>
    <a href="#guides">Гайды</a>
  </nav>
</header>

<div class="layout">
  <main>
    <article>
      <h2>Почему семантика важна</h2>
      <p>Браузеры и поисковые роботы лучше понимают <span class="accent">структурированный</span> код.</p>
    </article>

    <details>
      <summary>Частый вопрос: можно ли использовать div?</summary>
      <p>Да, когда нужна чисто визуальная обёртка для раскладки (как <code>.layout</code> выше).</p>
    </details>
  </main>

  <aside>
    <h3>Полезные ссылки</h3>
    <p>MDN Web Docs и W3Schools</p>
  </aside>
</div>

<footer>© 2026 Веб-журнал</footer>`,
    solutionCss: `header, footer { background: #0f172a; color: #f8fafc; padding: 14px 18px; border-radius: 10px; }
header h1 { margin: 0 0 6px; font-size: 20px; }
nav a { color: #38bdf8; margin-right: 14px; text-decoration: none; font-weight: 500; }
.layout { display: flex; gap: 16px; margin: 14px 0; }
main { flex: 2; }
article { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 10px; }
aside { flex: 1; background: #fff7ed; border: 1px solid #fed7aa; padding: 14px; border-radius: 10px; }
details { margin-top: 12px; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; background: #ffffff; }
summary { cursor: pointer; font-weight: 600; }
.accent { color: #ea580c; font-weight: 700; }
footer { font-size: 13px; color: #94a3b8; }`,
    hints: [
      'CSS уже настроен под теги `header`, `nav`, `main`, `article`, `aside`, `footer` — как только вы замените `div`, страница сразу преобразится!',
      'Обёртку `<div class="layout">` оставьте — это отличный пример уместного использования `<div>` для Flexbox-раскладки.',
      'Внутри `<main>` добавьте `<details><summary>Вопрос</summary><p>Ответ</p></details>`.',
    ],
    checks: [
      { id: 'header-nav', label: 'Шапка оформлена через <header> с <nav> внутри', type: 'exists', selector: 'header nav', hint: 'Замените `<div class="header">` на `<header>` и `<div class="nav">` на `<nav>`.' },
      { id: 'main', label: 'Основной контент обёрнут в <main>', type: 'exists', selector: 'main', hint: 'Замените `<div class="main">` на `<main>`.' },
      { id: 'article', label: 'Статья оформлена тегом <article> внутри <main>', type: 'exists', selector: 'main article', hint: 'Замените `<div class="post">` на `<article>`.' },
      { id: 'aside', label: 'Боковая панель оформлена через <aside>', type: 'exists', selector: 'aside', hint: 'Замените `<div class="sidebar">` на `<aside>`.' },
      { id: 'footer', label: 'Подвал оформлен тегом <footer>', type: 'exists', selector: 'footer', hint: 'Замените `<div class="footer">` на `<footer>`.' },
      { id: 'details', label: 'Добавлен интерактивный <details> с <summary>', type: 'text', selector: 'details > summary', minLen: 2, hint: 'Добавьте `<details><summary>Заголовок</summary><p>Текст</p></details>`.' },
    ],
    quiz: [
      {
        q: 'Какой элемент является строчным (inline) по умолчанию?',
        options: ['<div>', '<section>', '<span>', '<article>'],
        answer: 2,
        explanation: '`<span>` — строчный элемент, не создаёт переноса строки.',
      },
      {
        q: 'Какой тег лучше всего подходит для самостоятельного поста в блоге или карточки новости?',
        options: ['<aside>', '<article>', '<nav>', '<span>'],
        answer: 1,
        explanation: '`<article>` представляет независимый, самодостаточный фрагмент контента, который имеет смысл даже вне сайта (например, в RSS).',
      },
      {
        q: 'Сколько видимых элементов `<main>` должно быть на одной HTML-странице?',
        options: ['Ровно один', 'По одному на каждый абзац', 'Минимум три', 'Не имеет значения'],
        answer: 0,
        explanation: 'По стандарту HTML на странице должен быть один видимый `<main>` с уникальным основным содержанием.',
      },
    ],
  },
];

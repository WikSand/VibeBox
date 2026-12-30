/**
 * Block 1 of the unified Full-Stack Web Course (HTML5 + CSS3 + JavaScript):
 * 9 structured theory lessons (Concept Dossier format) + 81 interactive cards + 27 quizzes.
 */
export const WEB_BLOCK1_MODULES = [
  {
    "id": "web-b1-html",
    "track": "THEORY",
    "title": "Блок 1.1 · Теория и карточки: HTML5",
    "subtitle": "Полный синтаксис разметки, семантика, медиа, таблицы и формы"
  },
  {
    "id": "web-b1-css",
    "track": "THEORY",
    "title": "Блок 1.2 · Теория и карточки: CSS3",
    "subtitle": "Селекторы, каскад, Box Model, Flexbox, Grid, адаптив и анимации"
  },
  {
    "id": "web-b1-js",
    "track": "THEORY",
    "title": "Блок 1.3 · Теория и карточки: JavaScript",
    "subtitle": "Типы, условия, циклы, функции, массивы, DOM, события и Web API"
  }
];

export const WEB_BLOCK1_LESSONS = [
  {
    "id": "web-b1-html-core",
    "moduleId": "web-b1-html",
    "num": 1,
    "track": "THEORY",
    "theoryOnly": true,
    "title": "HTML5: Каркас документа, текст и списки",
    "duration": "15 мин",
    "xp": 60,
    "level": "Блок 1 · Теория",
    "summary": "Полная анатомия HTML5-документа: `<!DOCTYPE>`, `<head>`, метаданные, заголовки `h1–h6`, семантика текста, void-теги, атрибуты и все три вида списков (`ul`, `ol`, `dl`).",
    "sources": [
      {
        "provider": "MDN",
        "title": "HTML basics & Text fundamentals",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax"
      },
      {
        "provider": "W3Schools",
        "title": "HTML Elements, Formatting & Lists",
        "url": "https://www.w3schools.com/html/html_elements.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Каркас HTML5-документа — каждый элемент по отдельности",
        "concepts": [
          {
            "name": "<!DOCTYPE html>",
            "tag": "HTML5",
            "subtitle": "Объявление стандарта HTML5",
            "what": "Служебная инструкция браузеру: «это современный HTML5-документ, рисуй его строго по актуальным правилам (standards mode)».",
            "syntax": "<!DOCTYPE html>",
            "where": [
              "Всегда ставится самой **первой строкой** в любом полноценном `.html` файле (до `<html>`).",
              "Нужна на каждой странице сайта, иначе браузер включит устаревший режим совместимости 90-х (`quirks mode`) и сломает расчёт отступов и ширин."
            ],
            "usage": {
              "lang": "html",
              "code": "<!DOCTYPE html>\n<html lang=\"ru\">\n  <!-- остальной документ -->\n</html>",
              "note": "Тег не парный, не закрывается и не требует атрибутов. Регистр не важен, но стандартная запись — `<!DOCTYPE html>`."
            },
            "caution": "Перед `<!DOCTYPE html>` не должно быть никакого текста или HTML-тегов — иначе директива не сработает."
          },
          {
            "name": "<html lang=\"ru\">",
            "tag": "HTML5",
            "subtitle": "Корневой контейнер всей страницы",
            "what": "Главный парный элемент, внутри которого лежит весь документ. Атрибут `lang` сообщает язык страницы браузеру, переводчику, поисковикам и программам чтения с экрана.",
            "syntax": "<html lang=\"код-языка\">\n  <head>...</head>\n  <body>...</body>\n</html>",
            "where": [
              "Оборачивает `<head>` и `<body>` в каждом HTML-документе.",
              "`lang=\"ru\"` — для русскоязычного сайта, `lang=\"en\"` — для англоязычного. По нему работают переносы слов, голосовой синтез и автоперевод."
            ],
            "usage": {
              "lang": "html",
              "code": "<html lang=\"ru\">\n  <head>...</head>\n  <body>...</body>\n</html>",
              "note": "Внутри `<html>` напрямую должны быть ровно два элемента: `<head>` и `<body>`."
            }
          },
          {
            "name": "<head>, <meta>, <title>, <link>, <script>",
            "tag": "HTML5",
            "subtitle": "Служебная секция (метаданные и подключение файлов)",
            "what": "Невидимая «панель настроек» страницы: задаёт кодировку текста, адаптацию под мобильные, название вкладки браузера, подключает CSS-стили и JS-скрипты.",
            "syntax": "<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n  <title>Название вкладки</title>\n  <link rel=\"stylesheet\" href=\"style.css\" />\n  <script src=\"script.js\" defer></script>\n</head>",
            "where": [
              "`<meta charset=\"UTF-8\">` — чтобы кириллица и эмодзи никогда не превращались в «кракозябры».",
              "`<meta name=\"viewport\" ...>` — чтобы сайт на смартфоне не сжимался в мелкую копию десктопа.",
              "`<title>` — текст во вкладке браузера, закладках и заголовке выдачи Google/Яндекс.",
              "`<link rel=\"stylesheet\">` — подключение внешнего CSS; `<script defer>` — подключение JS без блокировки загрузки страницы."
            ],
            "usage": {
              "lang": "html",
              "code": "<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n  <meta name=\"description\" content=\"Личная визитка фронтенд-разработчика\" />\n  <title>Алекс — Портфолио</title>\n  <link rel=\"stylesheet\" href=\"style.css\" />\n  <script src=\"script.js\" defer></script>\n</head>",
              "note": "Атрибут `defer` заставляет браузер сначала разобрать весь HTML, а уже потом запустить `script.js` — поэтому `document.querySelector()` всегда найдёт все кнопки."
            },
            "caution": "Не путайте `<title>` (название вкладки внутри `<head>`) и `<h1>` (видимый главный заголовок внутри `<body>`)."
          },
          {
            "name": "<body>",
            "tag": "HTML5",
            "subtitle": "Видимое содержимое страницы",
            "what": "Контейнер для всего, что реально видит и с чем взаимодействует пользователь: тексты, кнопки, картинки, формы, карточки товаров.",
            "syntax": "<body>\n  <!-- Весь видимый интерфейс -->\n</body>",
            "where": [
              "Идёт сразу после закрывающего `</head>` и бывает ровно один на весь документ."
            ],
            "usage": {
              "lang": "html",
              "code": "<body>\n  <h1>Привет, мир!</h1>\n  <p>Этот текст виден пользователю в окне браузера.</p>\n</body>",
              "tryHtml": "<h1>Привет, мир!</h1>\n<p>Этот текст виден пользователю в окне браузера.</p>",
              "note": "В тренажёре и Песочнице VibeBox вы обычно пишете сразу то, что находится внутри `<body>` — каркас браузер достраивает автоматически."
            }
          }
        ]
      },
      {
        "heading": "2. Парные теги, пустые (void) теги и атрибуты",
        "concepts": [
          {
            "name": "Парные теги vs пустые (void) теги",
            "tag": "HTML5",
            "subtitle": "Как записываются элементы и вложенность",
            "what": "**Парные теги** оборачивают содержимое (`<p>...</p>`). **Пустые (void) теги** сами являются объектом (картинкой, полем, линией) — в них нельзя вложить текст, поэтому закрывающего тега у них нет.",
            "syntax": "<!-- Парный тег с атрибутом -->\n<тег атрибут=\"значение\">Содержимое</тег>\n\n<!-- Пустой (void) тег -->\n<br>   <hr>   <img src=\"...\" alt=\"...\">   <input type=\"text\">",
            "where": [
              "Парные (`h1–h6`, `p`, `div`, `button`, `ul`, `a`) — когда внутри есть текст или другие теги.",
              "Пустые (`<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`) — когда элемент самодостаточен."
            ],
            "usage": {
              "lang": "html",
              "code": "<p>Первая строка<br>Вторая строка внутри того же абзаца</p>\n<hr>\n<p>Новый абзац после разделительной линии</p>",
              "note": "Вложенные парные теги закрываются в обратном порядке (как матрёшка): `<p><strong>Текст</strong></p>`, а НЕ `<p><strong>Текст</p></strong>`."
            },
            "caution": "Не используйте `<br><br><br>` ради пустых отступов между блоками — для отступов всегда используется CSS (`margin` / `gap`)."
          },
          {
            "name": "Атрибуты: id, class, булевы и data-*",
            "tag": "HTML5",
            "subtitle": "Дополнительные свойства и метки на элементах",
            "what": "Пары `имя=\"значение\"` в открывающем теге, которые задают поведение, стиль или прикрепляют данные для JavaScript.",
            "syntax": "<div id=\"уникальный\" class=\"класс1 класс2\" data-price=\"990\" hidden>...</div>",
            "where": [
              "`class=\"card featured\"` — главный способ навешивать CSS-стили (можно повторять на сотнях элементов).",
              "`id=\"cart-count\"` — строго **уникальное** имя (1 раз на странице) для якорей `#id`, связи `<label for>` и поиска в JS.",
              "Булевы (`required`, `disabled`, `hidden`, `checked`) — включают состояние самим фактом присутствия, значение писать не нужно.",
              "`data-*` (`data-product-id=\"5\"`) — передача любых данных из HTML прямо в JS через `el.dataset.productId`."
            ],
            "usage": {
              "lang": "html",
              "code": "<button class=\"btn primary\" data-add-id=\"42\" title=\"Добавить в корзину\">\n  Купить\n</button>",
              "note": "В Проекте 2 (Маркетплейс) именно через `data-add=\"...\"` одна функция JS поймёт, какой товар нажал пользователь."
            },
            "caution": "Никогда не задавайте одинаковый `id` двум разным элементам на одной странице — для повторяющихся блоков используйте `class`."
          }
        ]
      },
      {
        "heading": "3. Разметка текста и все 3 вида списков",
        "concepts": [
          {
            "name": "<h1>–<h6>, <p>, <strong>, <em>, <code>, <pre>",
            "tag": "HTML5",
            "subtitle": "Иерархия заголовков и смысловое выделение текста",
            "what": "Теги, которые задают структуру текста как в книге: главный заголовок, разделы, абзацы, важные акценты, цитаты и фрагменты кода.",
            "syntax": "<h1>Главный заголовок (1 на страницу)</h1>\n<h2>Раздел</h2>\n<h3>Подраздел</h3>\n<p>Абзац с <strong>важным</strong>, <em>акцентом</em>, <mark>маркером</mark> и <code>кодом</code>.</p>\n<pre><code>Многострочный код\n  с сохранением пробелов</code></pre>",
            "where": [
              "`<h1>` — строго один главный заголовок страницы; `<h2>`–`<h6>` — вложенные разделы без пропуска уровней.",
              "`<strong>` (важность, жирный) и `<em>` (ударение, курсив) — вместо бессмысленных `<b>` и `<i>`.",
              "`<sub>` / `<sup>` — формулы (`H<sub>2</sub>O`) и степени (`x<sup>2</sup>`); `<abbr title=\"...\">` — расшифровка сокращений; `<time datetime=\"2026-12-16\">` — дата для машин.",
              "`<pre>` — когда нужно сохранить все пробелы и переносы строк (обычный `<p>` схлопывает 10 пробелов в один)."
            ],
            "usage": {
              "lang": "html",
              "code": "<h2>Формулы и заметки</h2>\n<p><strong>Важно:</strong> формула воды — H<sub>2</sub>O, а <abbr title=\"HyperText Markup Language\">HTML</abbr> задаёт <em>смысл</em>.</p>\n<blockquote cite=\"https://developer.mozilla.org/\">Хорошая разметка понятна и человеку, и браузеру.</blockquote>",
              "tryHtml": "<h2>Формулы и заметки</h2>\n<p><strong>Важно:</strong> формула воды — H<sub>2</sub>O, а <abbr title=\"HyperText Markup Language\">HTML</abbr> задаёт <em>смысл</em>.</p>\n<blockquote>Хорошая разметка понятна и человеку, и браузеру.</blockquote>",
              "note": "Никогда не выбирайте `<h4>` вместо `<h2>` просто потому, что шрифт меньше — размер всегда регулируется в CSS (`font-size`)."
            }
          },
          {
            "name": "<ul>, <ol>, <dl>",
            "tag": "HTML5",
            "subtitle": "Маркированные, нумерованные и списки описаний",
            "what": "Три специализированных контейнера для перечисления однотипных пунктов, пошаговых инструкций и пар «термин — значение».",
            "syntax": "<!-- 1. Маркированный (порядок не важен) -->\n<ul><li>Пункт</li></ul>\n\n<!-- 2. Нумерованный (порядок важен) -->\n<ol start=\"1\"><li>Шаг 1</li></ol>\n\n<!-- 3. Термин — определение -->\n<dl>\n  <dt>Термин</dt>\n  <dd>Расшифровка или значение</dd>\n</dl>",
            "where": [
              "`<ul>` — меню навигации, список навыков в визитке, список желаний, теги.",
              "`<ol>` — рецепты, пошаговые инструкции, рейтинги, хлебные крошки.",
              "`<dl>` — характеристики товара (Экран → 27″, Память → 16 ГБ), глоссарии."
            ],
            "usage": {
              "lang": "html",
              "code": "<ul>\n  <li>Frontend\n    <ul>\n      <li>HTML5 и CSS3</li>\n      <li>JavaScript</li>\n    </ul>\n  </li>\n  <li>Инструменты (Git, DevTools)</li>\n</ul>",
              "note": "Обратите внимание: вложенный `<ul>` лежит **внутри** `<li>Frontend ...</li>`, а не снаружи между двумя `<li>`."
            },
            "caution": "Прямыми дочерними элементами `<ul>` и `<ol>` могут быть только `<li>`. Класть `<div>` или `<h3>` напрямую в `<ul>` — ошибка разметки."
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Всегда начинайте документ с `<!DOCTYPE html>`, `<html lang=\"ru\">`, `<meta charset=\"UTF-8\">` и `viewport`.",
      "Выбирайте теги по смыслу (`<strong>`, `<em>`, `<h1>–<h6>`), а размер и внешний вид задавайте через CSS.",
      "Пользовательские атрибуты `data-*` — стандартный мост для передачи данных из HTML в JavaScript."
    ],
    "cards": [
      {
        "id": "b1-l1-c1",
        "tag": "HTML5",
        "front": "Что делает строка `<!DOCTYPE html>` в самом начале документа?",
        "back": "Включает стандартный режим отображения (standards mode) HTML5",
        "options": [
          "Включает стандартный режим отображения (standards mode) HTML5",
          "Подключает файл style.css",
          "Задаёт кодировку UTF-8",
          "Загружает движок JavaScript"
        ],
        "correctIdx": 0,
        "explain": "Без `<!DOCTYPE html>` браузер переходит в устаревший режим совместимости (quirks mode), ломая расчёты Box Model."
      },
      {
        "id": "b1-l1-c2",
        "tag": "HTML5",
        "front": "Какой мета-тег обязателен, чтобы сайт корректно масштабировался на телефонах?",
        "back": "`<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">`",
        "options": [
          "`<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">`",
          "`<meta charset=\"mobile\">`",
          "`<meta name=\"responsive\" content=\"true\">`",
          "`<link rel=\"viewport\" href=\"mobile.css\">`"
        ],
        "correctIdx": 0,
        "explain": "Без `viewport` мобильный браузер рендерит страницу как 980px и мелко сжимает её."
      },
      {
        "id": "b1-l1-c3",
        "tag": "HTML5",
        "front": "Какие из этих тегов являются пустыми (void) и НЕ имеют закрывающего тега?",
        "back": "`<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`",
        "options": [
          "`<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`",
          "`<p>`, `<div>`, `<span>`",
          "`<textarea>`, `<button>`, `<select>`",
          "`<title>`, `<script>`, `<style>`"
        ],
        "correctIdx": 0,
        "explain": "Пустые (void) элементы не могут содержать вложенных узлов и не требуют парного закрывающего тега."
      },
      {
        "id": "b1-l1-c4",
        "tag": "HTML5",
        "front": "Чем `<strong>` отличается от `<b>` в современном HTML5?",
        "back": "`<strong>` передаёт смысловую важность (для SEO и скринридеров), а `<b>` — только визуальное выделение",
        "options": [
          "`<strong>` передаёт смысловую важность (для SEO и скринридеров), а `<b>` — только визуальное выделение",
          "`<strong>` делает шрифт крупнее на 20%",
          "`<b>` нельзя использовать внутри `<p>`",
          "Ничем — в HTML5 это полные синонимы"
        ],
        "correctIdx": 0,
        "explain": "Семантические теги (`<strong>`, `<em>`) помогают вспомогательным технологиям передавать правильную интонацию."
      },
      {
        "id": "b1-l1-c5",
        "tag": "HTML5",
        "front": "Куда правильно вкладывать подсписок `<ul>` внутри основного списка?",
        "back": "Внутрь открытого тега `<li>` перед его закрывающим `</li>`",
        "options": [
          "Внутрь открытого тега `<li>` перед его закрывающим `</li>`",
          "Между закрытым `</li>` и следующим `<li>`",
          "Внутрь `<head>`",
          "Сразу после закрывающего `</ul>`"
        ],
        "correctIdx": 0,
        "explain": "По спецификации HTML прямыми дочерними элементами `<ul>` и `<ol>` могут быть только `<li>`."
      },
      {
        "id": "b1-l1-c6",
        "tag": "HTML5",
        "front": "Для чего предназначена тройка тегов `<dl>`, `<dt>` и `<dd>`?",
        "back": "Для списка «термин (`<dt>`) — определение (`<dd>`)»",
        "options": [
          "Для списка «термин (`<dt>`) — определение (`<dd>`)»",
          "Для выпадающего списка в форме",
          "Для нумерованного списка шагов",
          "Для загрузки файлов (`download list`)"
        ],
        "correctIdx": 0,
        "explain": "`<dl>` (description list) идеален для характеристик товара, глоссариев и пар ключ-значение."
      },
      {
        "id": "b1-l1-c7",
        "tag": "HTML5",
        "front": "Как записать химическую формулу `H₂O` и степень `x²` семантически?",
        "back": "`H<sub>2</sub>O` и `x<sup>2</sup>`",
        "options": [
          "`H<sub>2</sub>O` и `x<sup>2</sup>`",
          "`H<sup>2</sup>O` и `x<sub>2</sub>`",
          "`H<small>2</small>O` и `x<big>2</big>`",
          "`H<down>2</down>O` и `x<up>2</up>`"
        ],
        "correctIdx": 0,
        "explain": "`<sub>` — subscript (нижний индекс), `<sup>` — superscript (верхний индекс)."
      },
      {
        "id": "b1-l1-c8",
        "tag": "HTML5",
        "front": "Зачем использовать атрибут `data-id=\"42\"` на HTML-элементе?",
        "back": "Чтобы хранить произвольные данные прямо на элементе и читать их в JS через `el.dataset.id`",
        "options": [
          "Чтобы хранить произвольные данные прямо на элементе и читать их в JS через `el.dataset.id`",
          "Чтобы сделать элемент невидимым",
          "Чтобы автоматически отправить форму на сервер",
          "Чтобы заменить атрибут `class` в CSS"
        ],
        "correctIdx": 0,
        "explain": "`data-*` — официальный стандарт HTML5 для хранения пользовательских метаданных на DOM-узлах."
      },
      {
        "id": "b1-l1-c9",
        "tag": "HTML5",
        "front": "Как браузер обрабатывает 5 пробелов подряд и переносы строк внутри `<p>`?",
        "back": "Схлопывает их в один обычный пробел (кроме тега `<pre>`)",
        "options": [
          "Схлопывает их в один обычный пробел (кроме тега `<pre>`)",
          "Отображает все 5 пробелов и переносы точно как в коде",
          "Удаляет вообще все пробелы",
          "Выдаёт ошибку парсинга"
        ],
        "correctIdx": 0,
        "explain": "Чтобы сохранить точное форматирование и переносы (например, для кода), используют тег `<pre>`."
      }
    ],
    "quiz": [
      {
        "q": "Где располагается тег `<title>` и что он задаёт?",
        "options": [
          "В `<body>`, задаёт главный заголовок статьи",
          "В `<head>`, задаёт название вкладки браузера и заголовок в поиске",
          "В `<header>`, задаёт логотип сайта"
        ],
        "answer": 1,
        "explanation": "`<title>` всегда находится в `<head>`, а видимый главный заголовок страницы — это `<h1>` в `<body>`."
      },
      {
        "q": "Какой тег сохраняет пробелы, табуляцию и переносы строк без схлопывания?",
        "options": [
          "<p>",
          "<pre>",
          "<br>",
          "<span>"
        ],
        "answer": 1,
        "explanation": "`<pre>` (preformatted text) выводит текст с сохранением всех пробельных символов."
      },
      {
        "q": "Что означает атрибут `defer` у тега `<script src=\"app.js\" defer>`?",
        "options": [
          "Отключает скрипт",
          "Загружает скрипт параллельно и запускает после разбора всего HTML",
          "Запускает скрипт только при клике"
        ],
        "answer": 1,
        "explanation": "`defer` не блокирует рендеринг HTML и гарантирует готовый DOM к моменту запуска скрипта."
      }
    ]
  },
  {
    "id": "web-b1-html-sem-forms",
    "moduleId": "web-b1-html",
    "num": 2,
    "track": "THEORY",
    "theoryOnly": true,
    "title": "HTML5: Семантика, медиа, таблицы, формы и A11y",
    "duration": "16 мин",
    "xp": 65,
    "level": "Блок 1 · Теория",
    "summary": "Ориентиры страницы (`header`, `nav`, `main`, `article`, `section`, `aside`, `footer`), ссылки, медиа (`img`, `figure`, `svg`, `video`, `audio`), доступные таблицы, полный синтаксис форм с валидацией и базовый A11y/ARIA.",
    "sources": [
      {
        "provider": "MDN",
        "title": "Structuring documents & HTML forms",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_forms"
      },
      {
        "provider": "W3Schools",
        "title": "HTML Semantic, Tables & Forms",
        "url": "https://www.w3schools.com/html/html5_semantic_elements.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Семантические ориентиры страницы (вместо «супа из div»)",
        "concepts": [
          {
            "name": "<header>, <nav>, <main>, <article>, <section>, <aside>, <footer>",
            "tag": "HTML5",
            "subtitle": "Структурные зоны (Landmarks) любого сайта",
            "what": "Блочные контейнеры со смыслом: ведут себя визуально как `<div>`, но чётко объясняют браузеру, поисковикам и скринридерам, где шапка, где меню, где товар, а где подвал.",
            "syntax": "<header>Шапка + <nav aria-label=\"Меню\">...</nav></header>\n<main>\n  <section><h2>Раздел</h2><article>Самостоятельная карточка</article></section>\n  <aside>Боковая панель / фильтры</aside>\n</main>\n<footer>Подвал и контакты</footer>",
            "where": [
              "`<main>` — строго **один** на страницу, оборачивает уникальный главный контент.",
              "`<article>` — независимый блок, который имеет смысл сам по себе (карточка товара в маркетплейсе, пост, комментарий).",
              "`<section>` — тематический раздел внутри страницы (обычно со своим `<h2>`).",
              "`<aside>` — дополнительный блок (боковая корзина, фильтры, похожие статьи).",
              "`<div>` и `<span>` оставляйте только там, где нужна чисто техническая обёртка под CSS без смысла."
            ],
            "usage": {
              "lang": "html",
              "code": "<main>\n  <section id=\"catalog\">\n    <h2>Каталог</h2>\n    <article class=\"product\">\n      <h3>Наушники</h3>\n      <p>9 990 ₽</p>\n    </article>\n  </section>\n</main>",
              "note": "Нативные `<details><summary>Вопрос</summary><p>Ответ</p></details>` и `<dialog>` дают аккордеон и модальное окно прямо в HTML5."
            }
          }
        ]
      },
      {
        "heading": "2. Ссылки, изображения, вектор и таблицы",
        "concepts": [
          {
            "name": "<a href=\"...\">",
            "tag": "HTML5",
            "subtitle": "Гиперссылки, якоря, почта и телефон",
            "what": "Элемент навигации для перехода на другую страницу, к разделу текущей страницы или запуска почтового/телефонного приложения.",
            "syntax": "<a href=\"адрес\" target=\"_blank\" rel=\"noopener noreferrer\">Текст ссылки</a>",
            "where": [
              "Внешний сайт: `href=\"https://developer.mozilla.org/\"` (+ `target=\"_blank\" rel=\"noopener noreferrer\"`).",
              "Якорь по странице: `href=\"#contacts\"` → плавно прокрутит к элементу с `id=\"contacts\"`.",
              "Почта и звонок: `href=\"mailto:hi@site.ru\"` и `href=\"tel:+79991234567\"`."
            ],
            "usage": {
              "lang": "html",
              "code": "<nav aria-label=\"Быстрые ссылки\">\n  <a href=\"#skills\">Навыки</a>\n  <a href=\"mailto:alex@example.com\">Написать</a>\n  <a href=\"https://github.com\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub ↗</a>\n</nav>",
              "note": "Пишите понятный текст ссылки («Скачать резюме PDF»), а не «Нажмите сюда»."
            },
            "caution": "Если нужно выполнить действие на странице (открыть корзину, сменить тему) — это `<button>`, а не `<a href=\"#\">`!"
          },
          {
            "name": "<img>, <figure>, <svg>",
            "tag": "HTML5",
            "subtitle": "Изображения, подписи и векторная графика",
            "what": "`<img>` вставляет растровую картинку (`webp/png/jpg`), `<figure>` + `<figcaption>` связывают её с подписью, а `<svg>` рисует векторные иконки и логотипы кодом без потери чёткости.",
            "syntax": "<figure>\n  <img src=\"photo.webp\" alt=\"Описание\" width=\"320\" height=\"180\" loading=\"lazy\" />\n  <figcaption>Подпись к изображению</figcaption>\n</figure>",
            "where": [
              "`alt=\"...\"` обязателен на каждом `<img>`: виден при ошибке загрузки и читается скринридером. Для чистого декора пишите `alt=\"\"`.",
              "`width` и `height` резервируют место, чтобы верстка не «прыгала» при загрузке; `loading=\"lazy\"` ускоряет старт страницы.",
              "`<svg>` идеален для аватарок, иконок и логотипов — работает мгновенно даже полностью офлайн."
            ],
            "usage": {
              "lang": "html",
              "code": "<svg width=\"48\" height=\"48\" viewBox=\"0 0 48 48\" role=\"img\" aria-label=\"Аватар\">\n  <circle cx=\"24\" cy=\"24\" r=\"24\" fill=\"#4f46e5\" />\n  <circle cx=\"24\" cy=\"19\" r=\"8\" fill=\"#e0e7ff\" />\n</svg>",
              "note": "Для встроенного `<video>`/`<audio>` всегда указывайте `controls`, а автозапуск `autoplay` в браузерах работает только вместе с `muted`."
            }
          },
          {
            "name": "<table> (thead, tbody, tfoot, th, td)",
            "tag": "HTML5",
            "subtitle": "Доступные таблицы данных",
            "what": "Структура строго для **табличных данных** (прайсы, расписания, характеристики), разделённая на заголовок `<caption>`, шапку `<thead>`, тело `<tbody>` и итоги `<tfoot>`.",
            "syntax": "<table>\n  <caption>Название таблицы</caption>\n  <thead><tr><th scope=\"col\">Колонка</th></tr></thead>\n  <tbody><tr><td>Значение</td></tr></tbody>\n  <tfoot><tr><td colspan=\"2\">Итого</td></tr></tfoot>\n</table>",
            "where": [
              "Тарифы, сравнения, расписания, финансовые сводки.",
              "`colspan=\"N\"` объединяет ячейку на N столбцов, `rowspan=\"N\"` — на N строк."
            ],
            "usage": {
              "lang": "html",
              "code": "<table>\n  <thead><tr><th scope=\"col\">Курс</th><th scope=\"col\">Уроков</th></tr></thead>\n  <tbody><tr><td>HTML + CSS + JS</td><td>36</td></tr></tbody>\n</table>",
              "note": "В CSS добавьте `border-collapse: collapse`, чтобы соседние рамки сливались в одну чёткую линию."
            },
            "caution": "Никогда не используйте `<table>` для вёрстки колонок сайта — для макета существуют Flexbox и CSS Grid."
          }
        ]
      },
      {
        "heading": "3. Формы, встроенная валидация и доступность (A11y)",
        "concepts": [
          {
            "name": "<form>, <label>, <input>, <select>, <textarea>, <button>",
            "tag": "HTML5",
            "subtitle": "Сбор данных от пользователя и проверка браузером",
            "what": "Набор интерактивных полей для ввода текста, выбора опций и отправки данных с автоматической проверкой без единой строчки JavaScript.",
            "syntax": "<form id=\"my-form\">\n  <label for=\"mail\">Email</label>\n  <input id=\"mail\" name=\"email\" type=\"email\" required />\n  <select name=\"city\"><option value=\"msk\">Москва</option></select>\n  <textarea name=\"msg\" rows=\"3\" minlength=\"10\" required></textarea>\n  <button type=\"submit\">Отправить</button>\n</form>",
            "where": [
              "Типы `<input>`: `text`, `email`, `password`, `number` (`min`/`max`), `search`, `date`, `checkbox`, `radio` (один `name` на группу!), `range`, `color`.",
              "Атрибуты валидации: `required`, `minlength`, `maxlength`, `min`, `max`, `pattern=\"[0-9]{6}\"`.",
              "A11y: `<label for=\"id\">` привязывает подпись к полю; `<button aria-label=\"Закрыть\">✕</button>` даёт имя кнопке-иконке; `<fieldset>` + `<legend>` группируют связанные поля."
            ],
            "usage": {
              "lang": "html",
              "code": "<form id=\"contact-form\">\n  <fieldset>\n    <legend>Написать мне</legend>\n    <label for=\"u-email\">Почта</label>\n    <input id=\"u-email\" name=\"email\" type=\"email\" required placeholder=\"you@mail.ru\" />\n    <label><input type=\"radio\" name=\"role\" value=\"hr\" checked /> HR</label>\n    <label><input type=\"radio\" name=\"role\" value=\"client\" /> Заказчик</label>\n  </fieldset>\n  <button type=\"submit\">Отправить</button>\n  <button type=\"button\" id=\"clear-btn\">Очистить</button>\n</form>",
              "note": "Обратите внимание: у обеих радиокнопок одинаковый `name=\"role\"`, а у второй кнопки явно задан `type=\"button\"`."
            },
            "caution": "Кнопка `<button>` внутри `<form>` без атрибута `type` по умолчанию работает как `type=\"submit\"`! А `<textarea>` — парный тег, не `<input>`."
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Нативные элементы (`<button>`, `<a href>`, `<label for>`) автоматически работают с клавиатурой (`Tab`, `Enter`, `Space`).",
      "Внутри `<form>` кнопка без `type` считается `type=\"submit\"` — для обычных кнопок всегда пишите `type=\"button\"`.",
      "Связка `required` + `type=\"email\"` + `minlength` + `pattern` валидирует данные браузером ещё до запуска JS."
    ],
    "cards": [
      {
        "id": "b1-l2-c1",
        "tag": "HTML5",
        "front": "Сколько видимых элементов `<main>` рекомендуется иметь на одной странице?",
        "back": "Ровно один — он обозначает уникальное основное содержимое",
        "options": [
          "Ровно один — он обозначает уникальное основное содержимое",
          "По одному внутри каждой секции",
          "Минимум два (для шапки и контента)",
          "Только на страницах с формами"
        ],
        "correctIdx": 0,
        "explain": "По спецификации HTML и WCAG на странице должен быть один видимый ориентир `<main>`."
      },
      {
        "id": "b1-l2-c2",
        "tag": "HTML5",
        "front": "Чем `<article>` отличается от `<section>`?",
        "back": "`<article>` — самостоятельная единица (пост, товар), а `<section>` — тематический раздел документа",
        "options": [
          "`<article>` — самостоятельная единица (пост, товар), а `<section>` — тематический раздел документа",
          "`<article>` бывает только один на странице",
          "`<section>` не может содержать заголовки",
          "`<article>` используется только для текста без картинок"
        ],
        "correctIdx": 0,
        "explain": "Карточка товара в маркетплейсе или новость — это `<article>`, а блок «Каталог» или «Контакты» — `<section>`."
      },
      {
        "id": "b1-l2-c3",
        "tag": "HTML5",
        "front": "Что обязательно добавлять к ссылке с `target=\"_blank\"`?",
        "back": "`rel=\"noopener noreferrer\"`",
        "options": [
          "`rel=\"noopener noreferrer\"`",
          "`download=\"true\"`",
          "`type=\"external\"`",
          "`aria-blank=\"true\"`"
        ],
        "correctIdx": 0,
        "explain": "Это защищает исходную вкладку от доступа из новой страницы и не передаёт заголовок Referer."
      },
      {
        "id": "b1-l2-c4",
        "tag": "HTML5",
        "front": "Какое значение `alt` ставят на чисто декоративное изображение?",
        "back": "Пустой атрибут `alt=\"\"`",
        "options": [
          "Пустой атрибут `alt=\"\"`",
          "Вообще не писать атрибут `alt`",
          "`alt=\"decoration.png\"`",
          "`alt=\"null\"`"
        ],
        "correctIdx": 0,
        "explain": "С `alt=\"\"` скринридер пропустит картинку; если убрать `alt` совсем, он прочтёт имя файла."
      },
      {
        "id": "b1-l2-c5",
        "tag": "HTML5",
        "front": "Как объединить ячейку таблицы сразу на 3 столбца по горизонтали?",
        "back": "Атрибутом `colspan=\"3\"`",
        "options": [
          "Атрибутом `colspan=\"3\"`",
          "Атрибутом `rowspan=\"3\"`",
          "Атрибутом `span=\"3\"`",
          "Свойством `width=\"300%\"`"
        ],
        "correctIdx": 0,
        "explain": "`colspan` объединяет столбцы (columns), `rowspan` — строки (rows)."
      },
      {
        "id": "b1-l2-c6",
        "tag": "HTML5",
        "front": "Как объединить несколько `<input type=\"radio\">` в одну группу, чтобы выбирался только один вариант?",
        "back": "Задать им одинаковый атрибут `name`",
        "options": [
          "Задать им одинаковый атрибут `name`",
          "Задать им одинаковый `id`",
          "Задать им одинаковый `value`",
          "Положить их в один `<span>`"
        ],
        "correctIdx": 0,
        "explain": "`id` обязан быть уникальным, а общий `name` связывает радиокнопки в взаимоисключающую группу."
      },
      {
        "id": "b1-l2-c7",
        "tag": "HTML5",
        "front": "Как поведёт себя `<button>Закрыть</button>` без атрибута `type` внутри `<form>`?",
        "back": "Попробует отправить форму (по умолчанию `type=\"submit\"`)",
        "options": [
          "Попробует отправить форму (по умолчанию `type=\"submit\"`)",
          "Ничего не сделает",
          "Очистит все поля формы",
          "Закроет вкладку браузера"
        ],
        "correctIdx": 0,
        "explain": "Для кнопок-действий внутри форм всегда явно указывайте `type=\"button\"`."
      },
      {
        "id": "b1-l2-c8",
        "tag": "HTML5",
        "front": "Какой атрибут нужен кнопке, внутри которой только иконка (например `<button>🛒</button>`)?",
        "back": "`aria-label=\"Открыть корзину\"`",
        "options": [
          "`aria-label=\"Открыть корзину\"`",
          "`alt=\"Корзина\"`",
          "`placeholder=\"Корзина\"`",
          "`for=\"cart\"`"
        ],
        "correctIdx": 0,
        "explain": "Атрибут `alt` работает только на `<img>`, а текстовое имя кнопке-иконке даёт `aria-label`."
      },
      {
        "id": "b1-l2-c9",
        "tag": "HTML5",
        "front": "Чем `<textarea>` синтаксически отличается от `<input type=\"text\">`?",
        "back": "`<textarea>` — парный тег, его текст пишется между `<textarea>` и `</textarea>`",
        "options": [
          "`<textarea>` — парный тег, его текст пишется между `<textarea>` и `</textarea>`",
          "`<textarea>` не поддерживает `required`",
          "`<textarea>` — пустой тег и хранит текст в `value`",
          "`<textarea>` нельзя связать с `<label>`"
        ],
        "correctIdx": 0,
        "explain": "Многострочный текст хранится как содержимое между открывающим и закрывающим тегами `<textarea>`."
      }
    ],
    "quiz": [
      {
        "q": "Как `<label>` связывается с полем `<input>`?",
        "options": [
          "`for` у `<label>` совпадает с `name` у `<input>`",
          "`for` у `<label>` совпадает с `id` у `<input>`",
          "Через общий `class`"
        ],
        "answer": 1,
        "explanation": "`<label for=\"user-mail\">` связывается строго с `<input id=\"user-mail\">`."
      },
      {
        "q": "Какой тег создаёт раскрывающийся FAQ-блок на чистом HTML5 без JS?",
        "options": [
          "<accordion>",
          "<details> + <summary>",
          "<collapse>",
          "<dialog>"
        ],
        "answer": 1,
        "explanation": "`<details><summary>Вопрос</summary><p>Ответ</p></details>` работает нативно в браузере."
      },
      {
        "q": "Какой атрибут проверяет поле ввода по регулярному выражению?",
        "options": [
          "regex",
          "pattern",
          "match",
          "validate"
        ],
        "answer": 1,
        "explanation": "Атрибут `pattern` задаёт регулярное выражение, например `pattern=\"[0-9]{6}\"`."
      }
    ]
  },
  {
    "id": "web-b1-css-core",
    "moduleId": "web-b1-css",
    "num": 3,
    "track": "THEORY",
    "theoryOnly": true,
    "widget": "box-model",
    "title": "CSS3: Селекторы, каскад, цвета, единицы и Box Model",
    "duration": "16 мин",
    "xp": 65,
    "level": "Блок 1 · Теория",
    "summary": "Полный синтаксис селекторов и комбинаторов, расчёт специфичности, наследование, форматы цвета (`HEX`, `RGB`, `HSL`), единицы (`px`, `rem`, `em`, `vw`, `clamp`) и блочная модель `border-box`.",
    "sources": [
      {
        "provider": "MDN",
        "title": "CSS Selectors, Cascade & Box Model",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model"
      },
      {
        "provider": "W3Schools",
        "title": "CSS Selectors, Specificity & Box Model",
        "url": "https://www.w3schools.com/css/css_boxmodel.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Как CSS находит элементы: селекторы, комбинаторы и псевдо",
        "concepts": [
          {
            "name": "Базовые селекторы и комбинаторы ( , >, +, ~, [attr])",
            "tag": "CSS3",
            "subtitle": "Точный выбор нужных узлов в HTML-дереве",
            "what": "Правило CSS состоит из **селектора** (кого ищем) и блока `{ свойство: значение; }`. Комбинаторы позволяют выбирать элементы по их родственным связям без добавления лишних классов.",
            "syntax": "tag { ... }          /* по имени тега */\n.card { ... }        /* по классу (основной способ) */\n#hero { ... }        /* по уникальному id */\n.nav a { ... }       /* любой потомок внутри .nav */\nul > li { ... }      /* ТОЛЬКО прямой ребёнок ul */\nh2 + p { ... }       /* первый сосед p сразу после h2 */\nh2 ~ p { ... }       /* все следующие соседи p после h2 */\na[href^=\"https\"]     /* атрибут начинается с (^=, $=, *=) */",
            "where": [
              "95% стилей в проектах пишутся на **классах** (`.card`, `.btn-primary`) — их легко переиспользовать и переопределять.",
              "`ul > li` — когда нужно стилизовать верхний уровень меню, не задевая вложенные подпункты.",
              "`h2 + p` — выделить первый вводный абзац после заголовка.",
              "`input[required]` / `a[href$=\".pdf\"]` — оформление по атрибутам без новых классов."
            ],
            "usage": {
              "lang": "css",
              "code": ".menu > li { padding: 8px 12px; }\nh2 + p { font-weight: 700; color: #0f172a; }\na[href^=\"https://\"] { color: #0284c7; }",
              "note": "Через запятую можно применить один стиль сразу к нескольким селекторам: `h1, h2, h3 { margin-top: 0; }`."
            }
          },
          {
            "name": "Псевдоклассы (:) и псевдоэлементы (::)",
            "tag": "CSS3",
            "subtitle": "Состояния, позиции и декоративные вставки",
            "what": "**Псевдоклассы (`:`)** реагируют на действия пользователя или порядок элемента. **Псевдоэлементы (`::`)** создают виртуальную часть элемента (до/после контента, первую букву) без правки HTML.",
            "syntax": ".btn:hover { ... }              /* наведение мыши */\n.btn:focus-visible { ... }      /* фокус с клавиатуры (Tab) */\nli:nth-child(even) { ... }      /* каждый чётный (odd, 3n, 2n+1) */\nbutton:not(.disabled) { ... }   /* все, кроме .disabled */\nli::before { content: \"✓ \"; }  /* вставка до текста (content обязателен!) */",
            "where": [
              "`:hover` и `:active` — живая реакция кнопок и карточек товаров.",
              "`:nth-child(even)` — «зебра» в таблицах и списках.",
              "`::before` / `::after` — галочки, разделители в хлебных крошках, декоративные точки."
            ],
            "usage": {
              "lang": "css",
              "code": ".tasks li:nth-child(even) { background: #f1f5f9; }\n.tasks li::before {\n  content: \"✓ \";\n  color: #10b981;\n  font-weight: 700;\n}",
              "note": "Для ссылок соблюдайте каскадный порядок LVHA: `:link` → `:visited` → `:hover` → `:active`."
            },
            "caution": "Если в `::before` или `::after` забыть написать `content: \"\"` — псевдоэлемент вообще не появится в браузере."
          }
        ]
      },
      {
        "heading": "2. Каскад, специфичность и наследование",
        "concepts": [
          {
            "name": "Специфичность (A, B, C) и наследование",
            "tag": "CSS3",
            "subtitle": "Почему одно CSS-правило побеждает другое",
            "what": "Когда на один элемент действуют два противоречивых правила, браузер считает вес селектора как тройку `(ID, Классы/Атрибуты/Псевдоклассы, Теги/Псевдоэлементы)` и сравнивает слева направо.",
            "syntax": "/* Вес (A, B, C): */\n*                  → (0, 0, 0)\np, ::before        → (0, 0, 1)\n.btn, :hover       → (0, 1, 0)\n#header            → (1, 0, 0)  /* сильнее 100 классов! */\nstyle=\"...\"        → перебивает любые селекторы",
            "where": [
              "При **равном весе** всегда побеждает правило, написанное **ниже** в CSS-файле (каскад).",
              "**Наследуются** свойства текста (`color`, `font-family`, `font-size`, `line-height`) — задайте их один раз на `body`.",
              "**НЕ наследуются** `padding`, `margin`, `border`, `background`, `width`."
            ],
            "usage": {
              "lang": "css",
              "code": "body { color: #0f172a; font-family: system-ui, sans-serif; }\n.btn { background: #64748b; }\n.btn.primary { background: #4f46e5; } /* вес (0,2,0) > (0,1,0) */",
              "note": "Чтобы ссылка взяла цвет родителя вместо синего по умолчанию, напишите `color: inherit;`."
            },
            "caution": "Избегайте `!important` — он ломает каскад, и потом его приходится перебивать новым `!important`. Держите селекторы простыми на классах."
          }
        ]
      },
      {
        "heading": "3. Цвета, единицы и Блочная модель (Box Model)",
        "concepts": [
          {
            "name": "Цвета (HEX, RGB, HSL) и единицы (px, rem, em, vw, clamp)",
            "tag": "CSS3",
            "subtitle": "Задание палитры и адаптивных размеров",
            "what": "Цвета задаются в HEX (`#4f46e5`), RGB/RGBA (с прозрачностью) или HSL (тон/насыщенность/светлота). Единицы бывают жёсткими (`px`) и гибкими (`%`, `rem`, `em`, `vw/vh`, `ch`).",
            "syntax": "color: #4f46e5;                       /* HEX */\nbackground: rgba(79, 70, 229, 0.15);  /* RGB + прозрачность 15% */\nborder-color: hsl(243, 75%, 59%);     /* Тон 0-360, Насыщ., Светлота */\nfont-size: clamp(1rem, 2.5vw, 2rem);  /* резиновый размер [min..max] */\nwidth: calc(100% - 32px);             /* математика с разными единицами */",
            "where": [
              "`px` — тонкие рамки (`1px`), скругления, тени.",
              "`rem` — шрифты и отступы (считается от корневого `<html>` = `16px`, уважает масштаб пользователя).",
              "`em` — внутренние отступы кнопки, пропорциональные её шрифту; `ch` — ширина строки текста (`max-width: 65ch`).",
              "`clamp(min, ideal, max)` — адаптивные заголовки без `@media`."
            ],
            "usage": {
              "lang": "css",
              "code": "h1 { font-size: clamp(1.5rem, 3vw, 2.4rem); }\n.article { max-width: 65ch; line-height: 1.65; }",
              "note": "Внутри `calc(100% - 32px)` вокруг `+` и `-` обязательно ставьте пробелы!"
            }
          },
          {
            "name": "Box Model и box-sizing: border-box",
            "tag": "CSS3",
            "subtitle": "4 слоя каждого HTML-элемента",
            "what": "Любой элемент — это прямоугольник из 4 слоёв (изнутри наружу): **`content`** → **`padding`** (внутренний отступ с фоном) → **`border`** (рамка) → **`margin`** (прозрачный внешний отступ). Попробуйте слайдеры в виджете выше!",
            "syntax": "*, *::before, *::after {\n  box-sizing: border-box;\n}\n.box {\n  width: 300px;\n  padding: 16px 24px;   /* верх/низ 16, право/лево 24 */\n  border: 2px solid #4f46e5;\n  margin: 0 auto;       /* центрирование блока по горизонтали */\n}",
            "where": [
              "`box-sizing: border-box` ставится в самом начале **каждого** проекта: тогда `padding` и `border` входят внутрь `width`, и коробка не раздувается.",
              "`margin: 0 auto` центрирует блочный элемент с заданной `width` / `max-width`.",
              "Сокращение 4 значений идёт по часовой стрелке: `верх право низ лево`."
            ],
            "usage": {
              "lang": "css",
              "code": "*, *::before, *::after { box-sizing: border-box; }\n.card {\n  width: 320px;\n  padding: 20px;\n  border: 2px solid #cbd5e1;\n  margin: 16px auto;\n}",
              "note": "Вертикальные `margin` соседних блоков в обычном потоке схлопываются (остаётся больший, а не их сумма). Во Flexbox и Grid схлопывания нет."
            }
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Специфичность `#id` `(1,0,0)` всегда сильнее любого числа классов `(0,10,0)`.",
      "Без `content` псевдоэлементы `::before` и `::after` вообще не рендерятся.",
      "`box-sizing: border-box` включает `padding` и `border` внутрь `width`/`height`."
    ],
    "cards": [
      {
        "id": "b1-l3-c1",
        "tag": "CSS3",
        "front": "Какой селектор имеет более высокую специфичность?",
        "back": "`#nav a` `(1, 0, 1)`",
        "options": [
          "`#nav a` `(1, 0, 1)`",
          "`.header .menu .item .link` `(0, 4, 0)`",
          "`header nav ul li a` `(0, 0, 5)`",
          "`*:hover` `(0, 1, 0)`"
        ],
        "correctIdx": 0,
        "explain": "Специфичность сравнивается поразрядно слева направо: один `#id` перевешивает любое число классов."
      },
      {
        "id": "b1-l3-c2",
        "tag": "CSS3",
        "front": "Что выбирает комбинатор `ul > li`?",
        "back": "Только прямых дочерних `<li>` внутри `<ul>` (без вложенных подсписков)",
        "options": [
          "Только прямых дочерних `<li>` внутри `<ul>` (без вложенных подсписков)",
          "Все `<li>` на любой глубине внутри `<ul>`",
          "Первый `<li>`, идущий после `<ul>`",
          "Все `<ul>` и все `<li>`"
        ],
        "correctIdx": 0,
        "explain": "`>` — дочерний комбинатор (child combinator), пробел — любой потомок."
      },
      {
        "id": "b1-l3-c3",
        "tag": "CSS3",
        "front": "Что выбирает селектор `h2 + p`?",
        "back": "Первый `<p>`, который идёт сразу после `<h2>` на одном уровне",
        "options": [
          "Первый `<p>`, который идёт сразу после `<h2>` на одном уровне",
          "Все `<p>` внутри `<h2>`",
          "Все `<p>` после `<h2>` до конца блока",
          "Заголовок `<h2>` и все `<p>`"
        ],
        "correctIdx": 0,
        "explain": "`+` — следующий сосед, а `~` — все следующие соседи."
      },
      {
        "id": "b1-l3-c4",
        "tag": "CSS3",
        "front": "Без какого свойства псевдоэлементы `::before` и `::after` не появятся на экране?",
        "back": "`content` (например, `content: \"\"`)",
        "options": [
          "`content` (например, `content: \"\"`)",
          "`position: absolute`",
          "`display: block`",
          "`z-index: 1`"
        ],
        "correctIdx": 0,
        "explain": "Если не указать `content`, браузер вообще не создаст псевдоэлемент в дереве рендера."
      },
      {
        "id": "b1-l3-c5",
        "tag": "CSS3",
        "front": "Как изменится ширина блока `width: 200px; padding: 20px; border: 5px solid;` при `box-sizing: border-box`?",
        "back": "Останется ровно `200px` (`padding` и `border` войдут внутрь)",
        "options": [
          "Останется ровно `200px` (`padding` и `border` войдут внутрь)",
          "Станет `250px`",
          "Станет `225px`",
          "Станет `150px`"
        ],
        "correctIdx": 0,
        "explain": "В режиме `content-box` (по умолчанию) ширина раздулась бы до `200 + 40 + 10 = 250px`."
      },
      {
        "id": "b1-l3-c6",
        "tag": "CSS3",
        "front": "Чем `rem` отличается от `em`?",
        "back": "`rem` всегда считается от `font-size` корневого `<html>`, а `em` — от текущего/родительского шрифта",
        "options": [
          "`rem` всегда считается от `font-size` корневого `<html>`, а `em` — от текущего/родительского шрифта",
          "`rem` работает только для отступов, а `em` — для шрифтов",
          "`1rem` всегда ровно `10px`",
          "Ничем — это одно и то же"
        ],
        "correctIdx": 0,
        "explain": "`rem` не накапливает коэффициент масштабирования при глубокой вложенности элементов."
      },
      {
        "id": "b1-l3-c7",
        "tag": "CSS3",
        "front": "Что делает запись `margin: 12px 24px 8px 4px;`?",
        "back": "Задаёт отступы по часовой стрелке: верх `12`, право `24`, низ `8`, лево `4`",
        "options": [
          "Задаёт отступы по часовой стрелке: верх `12`, право `24`, низ `8`, лево `4`",
          "Лево `12`, верх `24`, право `8`, низ `4`",
          "Верх/низ `12`, право/лево `24`",
          "Вызывает синтаксическую ошибку"
        ],
        "correctIdx": 0,
        "explain": "Порядок 4 значений в `margin` и `padding` всегда идёт по часовой стрелке: Top → Right → Bottom → Left."
      },
      {
        "id": "b1-l3-c8",
        "tag": "CSS3",
        "front": "Какой эффект даёт схлопывание отступов (margin collapse)?",
        "back": "У двух вертикальных соседей с `margin-bottom: 30px` и `margin-top: 20px` зазор станет `30px` (наибольший)",
        "options": [
          "У двух вертикальных соседей с `margin-bottom: 30px` и `margin-top: 20px` зазор станет `30px` (наибольший)",
          "Оба отступа складываются в `50px`",
          "Оба отступа обнуляются",
          "Схлопываются только горизонтальные `margin`"
        ],
        "correctIdx": 0,
        "explain": "Вертикальные `margin` в обычном потоке схлопываются (во Flexbox и Grid схлопывания нет)."
      },
      {
        "id": "b1-l3-c9",
        "tag": "CSS3",
        "front": "Что делает функция `font-size: clamp(1rem, 3vw, 2rem);`?",
        "back": "Плавно масштабирует шрифт по `3vw`, но не меньше `1rem` и не больше `2rem`",
        "options": [
          "Плавно масштабирует шрифт по `3vw`, но не меньше `1rem` и не больше `2rem`",
          "Выбирает случайный размер из трёх",
          "Складывает все три значения",
          "Работает только внутри `@media`"
        ],
        "correctIdx": 0,
        "explain": "`clamp(min, preferred, max)` — современный способ делать адаптивную типографику в одну строку."
      }
    ],
    "quiz": [
      {
        "q": "Какое свойство НЕ наследуется от родителя по умолчанию?",
        "options": [
          "color",
          "font-family",
          "padding",
          "line-height"
        ],
        "answer": 2,
        "explanation": "Текстовые свойства наследуются, а свойства блочной модели (`padding`, `margin`, `border`) — нет."
      },
      {
        "q": "Что выберет `a[href$=\".pdf\"]`?",
        "options": [
          "Ссылки, начинающиеся с `.pdf`",
          "Ссылки, у которых `href` заканчивается на `.pdf`",
          "Все ссылки с ценой"
        ],
        "answer": 1,
        "explanation": "`^=` — начинается с, `$=` — заканчивается на, `*=` — содержит."
      },
      {
        "q": "Как отцентрировать блочный элемент с `max-width: 800px` по горизонтали?",
        "options": [
          "`text-align: center` на самом блоке",
          "`margin: 0 auto;`",
          "`padding: auto;`"
        ],
        "answer": 1,
        "explanation": "Автоматические левый и правый `margin` делят свободное пространство поровну."
      }
    ]
  },
  {
    "id": "web-b1-css-layout",
    "moduleId": "web-b1-css",
    "num": 4,
    "track": "THEORY",
    "theoryOnly": true,
    "widget": "flexbox",
    "title": "CSS3: Раскладка — display, Position, Flexbox и Grid",
    "duration": "17 мин",
    "xp": 70,
    "level": "Блок 1 · Теория",
    "summary": "Полный арсенал раскладки: поток документа (`block`/`inline`/`inline-block`), все 5 режимов `position` + `z-index`, одномерный **Flexbox** и двумерный **CSS Grid** (`fr`, `repeat`, `auto-fit`, `minmax`, `areas`).",
    "sources": [
      {
        "provider": "MDN",
        "title": "Flexbox, CSS Grid & Positioning",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox"
      },
      {
        "provider": "W3Schools",
        "title": "CSS Flexbox & Grid Layout",
        "url": "https://www.w3schools.com/css/css3_flexbox.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Поток (display) и позиционирование (position + z-index)",
        "concepts": [
          {
            "name": "display (block, inline, inline-block, none)",
            "tag": "CSS3",
            "subtitle": "Как элемент участвует в потоке документа",
            "what": "Определяет геометрическое поведение элемента: переносится ли он на новую строку и принимает ли `width` / `height`.",
            "syntax": "display: block;        /* вся ширина, с новой строки */\ndisplay: inline;       /* в строке; width/height НЕ работают! */\ndisplay: inline-block; /* в строке + работают width/height/padding */\ndisplay: none;         /* полностью убран из потока и с экрана */",
            "where": [
              "`inline-block` — бейджи, теги, кнопки-ссылки в строке.",
              "`display: none` — скрытие неактивных вкладок (`.tab-panel`) и выпадающих меню.",
              "`visibility: hidden` — когда нужно скрыть элемент, но **оставить** под него пустое место."
            ],
            "usage": {
              "lang": "css",
              "code": ".tab-panel { display: none; }\n.tab-panel.active { display: block; }\n.badge { display: inline-block; padding: 4px 10px; }",
              "note": "Если у `<span>` или `<a>` не срабатывает `width` — значит у него `display: inline`."
            }
          },
          {
            "name": "position (relative, absolute, fixed, sticky) и z-index",
            "tag": "CSS3",
            "subtitle": "Выход из обычного потока и наложение слоёв",
            "what": "Позволяет закреплять элементы поверх карточек (бейджи скидок), приклеивать шапки и выдвижные корзины к окну браузера и управлять порядком перекрытия (`z-index`).",
            "syntax": "/* Связка для бейджа на карточке: */\n.card { position: relative; }\n.badge { position: absolute; top: 12px; right: 12px; z-index: 2; }\n\n/* Выдвижная корзина / модалка: */\n.drawer { position: fixed; top: 0; right: 0; bottom: 0; z-index: 50; }\n\n/* Липкая шапка при прокрутке: */\n.topbar { position: sticky; top: 0; z-index: 10; }",
            "where": [
              "`relative` + `absolute` — бейдж «Хит» / «−20%» в углу карточки товара (Проект 2), счётчик уведомлений на иконке.",
              "`fixed` — выдвижная панель корзины поверх сайта, модальные окна, плавающая кнопка «Наверх».",
              "`sticky` — липкая шапка таблицы или панели фильтров внутри секции."
            ],
            "usage": {
              "lang": "css",
              "code": ".product { position: relative; padding: 16px; }\n.sale-badge {\n  position: absolute;\n  top: 12px;\n  right: 12px;\n  background: #f97316;\n  color: #fff;\n}",
              "note": "`z-index` (чем больше число, тем выше слой) работает только на элементах с `position ≠ static` или внутри flex/grid."
            },
            "caution": "Если забыть `position: relative` на карточке-родителе, дочерний `absolute`-бейдж улетит в угол всего окна!"
          }
        ]
      },
      {
        "heading": "2. Flexbox (одна ось) и CSS Grid (двумерная сетка)",
        "concepts": [
          {
            "name": "Flexbox (display: flex)",
            "tag": "CSS3",
            "subtitle": "Гибкое выравнивание вдоль одной оси (строка ИЛИ колонка)",
            "what": "Раскладывает прямых дочерних элементов в ряд (`row`) или столбик (`column`), управляет промежутками (`gap`), переносом (`flex-wrap`) и выравниванием. Покрутите селекты в тренажёре выше!",
            "syntax": ".container {\n  display: flex;\n  flex-direction: row | column;\n  justify-content: flex-start | center | space-between | space-evenly;\n  align-items: stretch | center | flex-start | flex-end;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n.child { flex: 1; } /* равномерно делит свободное место */",
            "where": [
              "Шапки сайтов: логотип слева, поиск по центру, корзина справа (`justify-content: space-between; align-items: center`).",
              "Идеальное центрирование чего угодно: `display: flex; justify-content: center; align-items: center;`.",
              "Внутренности карточки (`flex-direction: column`) + `margin-top: auto` на кнопке «Купить», чтобы все кнопки стояли на одной нижней линии."
            ],
            "usage": {
              "lang": "css",
              "code": ".navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 14px;\n}\n.card { display: flex; flex-direction: column; }\n.card-footer { margin-top: auto; }",
              "note": "Используйте `gap` вместо костылей с `margin-right` и `:last-child`."
            },
            "caution": "При `flex-direction: column` главная и поперечная оси меняются местами — `justify-content` начинает выравнивать по вертикали!"
          },
          {
            "name": "CSS Grid (display: grid)",
            "tag": "CSS3",
            "subtitle": "Двумерная сетка: строки И столбцы одновременно",
            "what": "Создаёт чёткую табличную сетку с гибкими долями (`fr`), автоматическим подбором колонок (`auto-fit` + `minmax`) и объединением ячеек (`grid-column: span 2` / `1 / -1`).",
            "syntax": ".grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}\n.wide { grid-column: span 2; }   /* на 2 колонки */\n.full { grid-column: 1 / -1; }   /* от первой до последней линии */",
            "where": [
              "Каталог товаров в маркетплейсе (Проект 2) — сам перестраивается из 4 колонок в 3 → 2 → 1 без медиа-запросов.",
              "Двухколоночный конструктор «Форма слева ↔ Открытка справа» (Проект 3).",
              "Bento-дашборды, фотогалереи, каркас страницы (шапка + сайдбар + контент + подвал)."
            ],
            "usage": {
              "lang": "css",
              "code": ".catalog {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 18px;\n}\n.banner { grid-column: 1 / -1; }",
              "note": "Золотое правило: **Grid** — для внешней сетки (2D), **Flexbox** — для рядов и внутренностей карточек (1D)."
            }
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Для бейджа в углу карточки: родителю `position: relative`, бейджу `position: absolute; top: 10px; right: 10px;`.",
      "Flexbox — для одной оси (шапки, панели, внутренности карточек), Grid — для двумерных сеток.",
      "`repeat(auto-fit, minmax(220px, 1fr))` автоматически подстраивает число колонок под любую ширину экрана."
    ],
    "cards": [
      {
        "id": "b1-l4-c1",
        "tag": "CSS3",
        "front": "Относительно чего позиционируется элемент с `position: absolute`?",
        "back": "Относительно ближайшего предка с `position`, отличным от `static` (обычно `relative`)",
        "options": [
          "Относительно ближайшего предка с `position`, отличным от `static` (обычно `relative`)",
          "Всегда относительно непосредственного родителя",
          "Всегда относительно `<footer>`",
          "Относительно самого себя"
        ],
        "correctIdx": 0,
        "explain": "Если у всех предков `position: static`, элемент привяжется к исходному блоку окна (viewport)."
      },
      {
        "id": "b1-l4-c2",
        "tag": "CSS3",
        "front": "Чем `position: fixed` отличается от `position: sticky`?",
        "back": "`fixed` всегда приклеен к окну, а `sticky` скроллится и «прилипает» только при достижении `top`/`bottom` внутри родителя",
        "options": [
          "`fixed` всегда приклеен к окну, а `sticky` скроллится и «прилипает» только при достижении `top`/`bottom` внутри родителя",
          "`sticky` не поддерживает `z-index`",
          "`fixed` не работает на мобильных",
          "Ничем — это синонимы"
        ],
        "correctIdx": 0,
        "explain": "`sticky` идеально подходит для заголовков секций и панелей фильтров, которые не должны выходить за свой блок."
      },
      {
        "id": "b1-l4-c3",
        "tag": "CSS3",
        "front": "За что отвечает `justify-content` во Flexbox?",
        "back": "За распределение и выравнивание элементов вдоль **главной оси** (`flex-direction`)",
        "options": [
          "За распределение и выравнивание элементов вдоль **главной оси** (`flex-direction`)",
          "Всегда только за горизонтальное выравнивание",
          "За перенос элементов на новую строку",
          "За толщину рамки"
        ],
        "correctIdx": 0,
        "explain": "Если `flex-direction: column`, главная ось становится вертикальной — и `justify-content` выравнивает по вертикали!"
      },
      {
        "id": "b1-l4-c4",
        "tag": "CSS3",
        "front": "Как идеально отцентрировать блок по горизонтали и вертикали внутри flex-контейнера?",
        "back": "`display: flex; justify-content: center; align-items: center;`",
        "options": [
          "`display: flex; justify-content: center; align-items: center;`",
          "`display: flex; text-align: center;`",
          "`display: flex; margin: center;`",
          "`display: flex; flex-wrap: center;`"
        ],
        "correctIdx": 0,
        "explain": "Для Grid есть ещё более короткая запись: `display: grid; place-items: center;`."
      },
      {
        "id": "b1-l4-c5",
        "tag": "CSS3",
        "front": "Как прижать кнопку к нижней границе flex-карточки (`flex-direction: column`)?",
        "back": "Задать кнопке (или подвалу карточки) `margin-top: auto;`",
        "options": [
          "Задать кнопке (или подвалу карточки) `margin-top: auto;`",
          "Задать кнопке `vertical-align: bottom;`",
          "Задать кнопке `float: bottom;`",
          "Задать родителю `flex-wrap: wrap;`"
        ],
        "correctIdx": 0,
        "explain": "Во Flexbox автоматический `margin` забирает всё свободное пространство с выбранной стороны."
      },
      {
        "id": "b1-l4-c6",
        "tag": "CSS3",
        "front": "Что означает единица `1fr` в CSS Grid?",
        "back": "1 долю (fraction) свободного пространства сетки",
        "options": [
          "1 долю (fraction) свободного пространства сетки",
          "1 фиксированный ряд",
          "100 пикселей",
          "1 фрейм анимации"
        ],
        "correctIdx": 0,
        "explain": "При `grid-template-columns: 1fr 2fr` первая колонка займёт 1/3, а вторая — 2/3 доступной ширины."
      },
      {
        "id": "b1-l4-c7",
        "tag": "CSS3",
        "front": "Что делает `grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));`?",
        "back": "Создаёт адаптивную сетку с колонками не уже `220px`, автоматически меняя их число под ширину экрана",
        "options": [
          "Создаёт адаптивную сетку с колонками не уже `220px`, автоматически меняя их число под ширину экрана",
          "Создаёт ровно 220 колонок",
          "Фиксирует ширину колонки строго на `220px` без растягивания",
          "Выстраивает элементы в одну строку с прокруткой"
        ],
        "correctIdx": 0,
        "explain": "Это главный приём современной адаптивной вёрстки каталогов и галерей."
      },
      {
        "id": "b1-l4-c8",
        "tag": "CSS3",
        "front": "Что делает запись `grid-column: 1 / -1;` у дочернего элемента Grid?",
        "back": "Растягивает элемент на всю ширину — от первой до самой последней линии сетки",
        "options": [
          "Растягивает элемент на всю ширину — от первой до самой последней линии сетки",
          "Скрывает элемент",
          "Удаляет первую колонку",
          "Переносит элемент на 1 пиксель влево"
        ],
        "correctIdx": 0,
        "explain": "Отрицательный индекс `-1` в Grid всегда указывает на последнюю линию явной сетки."
      },
      {
        "id": "b1-l4-c9",
        "tag": "CSS3",
        "front": "Почему `width: 200px` игнорируется на обычном теге `<span>`?",
        "back": "У `<span>` по умолчанию `display: inline`, который не принимает `width` и `height`",
        "options": [
          "У `<span>` по умолчанию `display: inline`, который не принимает `width` и `height`",
          "В HTML5 `<span>` запрещено стилизовать",
          "Нужно указывать `width` в процентах",
          "Забыт `z-index`"
        ],
        "correctIdx": 0,
        "explain": "Чтобы задавать размеры строчному тегу, смените его на `display: inline-block` или `block`."
      }
    ],
    "quiz": [
      {
        "q": "Какое свойство разрешает flex-элементам переноситься на следующую строку?",
        "options": [
          "flex-flow: break",
          "flex-wrap: wrap",
          "white-space: wrap"
        ],
        "answer": 1,
        "explanation": "По умолчанию `flex-wrap: nowrap` сжимает все элементы в одну строку."
      },
      {
        "q": "Чем `display: none` отличается от `visibility: hidden`?",
        "options": [
          "Ничем",
          "`display: none` полностью убирает элемент из раскладки, а `visibility: hidden` оставляет пустое место",
          "`visibility: hidden` удаляет узел из DOM"
        ],
        "answer": 1,
        "explanation": "`visibility: hidden` сохраняет геометрию элемента в потоке."
      },
      {
        "q": "Как растянуть ячейку Grid на 2 колонки от текущей позиции?",
        "options": [
          "`grid-column: span 2;`",
          "`colspan: 2;`",
          "`grid-width: 2fr;`"
        ],
        "answer": 0,
        "explanation": "`grid-column: span 2` (или `grid-row: span 2` для строк) объединяет соседние треки."
      }
    ]
  },
  {
    "id": "web-b1-css-modern",
    "moduleId": "web-b1-css",
    "num": 5,
    "track": "THEORY",
    "theoryOnly": true,
    "widget": "colors",
    "title": "CSS3: Медиа-запросы, переменные :root, эффекты и анимации",
    "duration": "15 мин",
    "xp": 65,
    "level": "Блок 1 · Теория",
    "summary": "Адаптивный дизайн (Mobile-First `@media`), CSS-переменные (`:root`, `var()`) для мгновенного переключения тем, градиенты, тени, `backdrop-filter`, `object-fit`, `transform`, `transition` и `@keyframes`.",
    "sources": [
      {
        "provider": "MDN",
        "title": "Responsive design, Custom properties & Animations",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design"
      },
      {
        "provider": "W3Schools",
        "title": "CSS Variables, Transitions & Animations",
        "url": "https://www.w3schools.com/css/css3_variables.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Адаптивный дизайн и дизайн-токены (:root)",
        "concepts": [
          {
            "name": "@media (медиа-запросы) и object-fit / aspect-ratio",
            "tag": "CSS3",
            "subtitle": "Адаптация интерфейса под телефоны, планшеты и десктоп",
            "what": "Условные блоки CSS, которые включаются при заданной ширине экрана, тёмной теме ОС или отключении анимаций.",
            "syntax": "/* Mobile-First: база для телефона, расширение для широких */\n.layout { display: grid; grid-template-columns: 1fr; }\n@media (min-width: 768px) {\n  .layout { grid-template-columns: 2fr 1fr; }\n}\nimg { max-width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }",
            "where": [
              "`min-width` (Mobile-First) — поэтапное расширение сетки с телефона на планшет (`768px`) и ноутбук (`1024px`).",
              "`max-width: 560px` — точечные правки под смартфоны (сложить шапку в колонку, сбросить `grid-column: span 1`).",
              "`object-fit: cover` — заполняет карточку фото без растягивания; `@media (prefers-reduced-motion: reduce)` — забота о чувствительности к анимациям."
            ],
            "usage": {
              "lang": "css",
              "code": "@media (max-width: 640px) {\n  .header { flex-direction: column; align-items: stretch; }\n  .featured { grid-column: span 1; }\n}",
              "note": "Всегда тестируйте результат переключателем **Desktop / Tablet / Mobile** в правом верхнем углу Превью."
            }
          },
          {
            "name": ":root и var(--имя, запасное)",
            "tag": "CSS3",
            "subtitle": "CSS-переменные (Custom Properties) и мгновенные темы",
            "what": "Живые переменные браузера. Вы задаёте цвета и радиусы один раз в `:root`, а при смене класса/атрибута (например `[data-theme=\"dark\"]`) переопределяете только значения — весь сайт перекрашивается сам.",
            "syntax": ":root {\n  --bg: #ffffff;\n  --text: #0f172a;\n  --accent: #4f46e5;\n}\n[data-theme=\"dark\"] {\n  --bg: #0f172a;\n  --text: #f8fafc;\n}\n.card { background: var(--bg); color: var(--text, #111); }",
            "where": [
              "Переключатель светлой и тёмной темы в **Проекте 1 (Карточка меня)**.",
              "3 праздничные палитры («Северная ночь», «Золотая ёлка», «Красная почта») в **Проекте 3 (Письмо Деду Морозу)**.",
              "Единые отступы, радиусы и фирменные цвета во всех компонентах."
            ],
            "usage": {
              "lang": "css",
              "code": ":root { --accent: #4f46e5; }\n.btn {\n  background: var(--accent, #0284c7);\n  color: #fff;\n}",
              "note": "Второй аргумент `var(--accent, #0284c7)` — запасной цвет (fallback), если переменная не задана."
            },
            "caution": "Имя CSS-переменной обязательно начинается с двух дефисов `--` и чувствительно к регистру (`--Bg` ≠ `--bg`)."
          }
        ]
      },
      {
        "heading": "2. Эффекты, transform, transition и @keyframes",
        "concepts": [
          {
            "name": "linear-gradient, box-shadow, backdrop-filter",
            "tag": "CSS3",
            "subtitle": "Объём, глубина и «матовое стекло»",
            "what": "Декоративные свойства, которые превращают плоские блоки в современный интерфейс без единой картинки.",
            "syntax": "background: linear-gradient(135deg, #0f172a 0%, #4f46e5 100%);\nbox-shadow: 0 14px 30px rgba(15, 23, 42, 0.18);\nbackdrop-filter: blur(12px); /* размывает фон ПОЗАДИ блока */",
            "where": [
              "`linear-gradient` — обложка визитки, акцентные кнопки, баннеры.",
              "`box-shadow` — приподнятые карточки, выдвижная корзина, модальные окна.",
              "`backdrop-filter: blur(12px)` — полупрозрачные панели поверх яркого фона (`rgba`)."
            ],
            "usage": {
              "lang": "css",
              "code": ".glass-panel {\n  background: rgba(255, 255, 255, 0.18);\n  backdrop-filter: blur(12px);\n  border: 1px solid rgba(255, 255, 255, 0.3);\n  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.25);\n}",
              "note": "Не путайте `opacity: 0.5` (делает блёклым весь блок с текстом) и `background: rgba(..., 0.5)` (полупрозрачен только фон)."
            }
          },
          {
            "name": "transform, transition и @keyframes",
            "tag": "CSS3",
            "subtitle": "Плавные переходы и покадровые анимации (60 FPS)",
            "what": "**`transform`** сдвигает, масштабирует и вращает элемент на видеокарте. **`transition`** сглаживает смену состояния (например `:hover`). **`@keyframes` + `animation`** запускают многошаговые или бесконечные анимации.",
            "syntax": "/* 1. Плавный переход (transition на базовом правиле!) */\n.btn { transition: transform 0.2s ease, background 0.2s ease; }\n.btn:hover { transform: translateY(-2px) scale(1.03); }\n\n/* 2. Покадровая анимация */\n@keyframes snowfall {\n  0% { transform: translateY(-16px); opacity: 0.2; }\n  100% { transform: translateY(24px); opacity: 0.8; }\n}\n.snow { animation: snowfall 4s ease-in-out infinite alternate; }",
            "where": [
              "`transition` + `transform` — отклик кнопок и карточек товаров при наведении, плавный выезд корзины (`translateX`).",
              "`@keyframes` — пульсирующий статус «Онлайн», спиннер загрузки, падающий снег и запечатывание конверта в Проекте 3."
            ],
            "usage": {
              "lang": "css",
              "code": "@keyframes pulse {\n  0%, 100% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.4); opacity: 0.45; }\n}\n.live-dot { animation: pulse 1.5s ease-in-out infinite; }",
              "note": "Старайтесь анимировать только `transform` и `opacity` — они не вызывают тормозящий перерасчёт макета."
            },
            "caution": "Ставьте `transition` на обычное правило `.btn`, а НЕ внутрь `.btn:hover`, иначе при уводе курсора кнопка резко «щёлкнет» обратно."
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Переменные CSS (`--name`, `var(--name, fallback)`) работают в браузере в реальном времени — их можно менять классами и из JS.",
      "Анимируйте в первую очередь `transform` и `opacity` — они ускоряются GPU и не вызывают перерасчёт макета.",
      "Задавайте `transition` на обычном состоянии элемента, чтобы анимация была плавной и при уводе курсора."
    ],
    "cards": [
      {
        "id": "b1-l5-c1",
        "tag": "CSS3",
        "front": "С каких символов обязательно начинается имя CSS-переменной?",
        "back": "С двух дефисов `--` (например, `--accent`)",
        "options": [
          "С двух дефисов `--` (например, `--accent`)",
          "Со знака `$` (`$accent`)",
          "Со знака `@` (`@accent`)",
          "Со знака `#` (`#accent`)"
        ],
        "correctIdx": 0,
        "explain": "В чистом CSS переменные (Custom Properties) всегда начинаются с `--` и читаются через `var(--accent)`."
      },
      {
        "id": "b1-l5-c2",
        "tag": "CSS3",
        "front": "Что означает второй аргумент в `color: var(--brand, #0284c7);`?",
        "back": "Запасное значение (fallback), если переменная `--brand` не определена",
        "options": [
          "Запасное значение (fallback), если переменная `--brand` не определена",
          "Цвет при наведении `:hover`",
          "Цвет для тёмной темы",
          "Смешивание двух цветов 50/50"
        ],
        "correctIdx": 0,
        "explain": "Fallback спасает интерфейс, если переменная забыта или удалена."
      },
      {
        "id": "b1-l5-c3",
        "tag": "CSS3",
        "front": "Какой медиа-запрос характерен для подхода Mobile-First?",
        "back": "`@media (min-width: 768px) { ... }`",
        "options": [
          "`@media (min-width: 768px) { ... }`",
          "`@media (max-width: 480px) { ... }`",
          "`@media print { ... }`",
          "`@media (device: desktop) { ... }`"
        ],
        "correctIdx": 0,
        "explain": "В Mobile-First базовый CSS описывает мобильный вид, а `min-width` расширяет макет для больших экранов."
      },
      {
        "id": "b1-l5-c4",
        "tag": "CSS3",
        "front": "Какое свойство аккуратно заполняет контейнер картинкой без искажения пропорций?",
        "back": "`object-fit: cover;`",
        "options": [
          "`object-fit: cover;`",
          "`object-fit: fill;`",
          "`background-repeat: cover;`",
          "`resize: none;`"
        ],
        "correctIdx": 0,
        "explain": "`object-fit: cover` обрезает выступающие края, сохраняя естественные пропорции изображения."
      },
      {
        "id": "b1-l5-c5",
        "tag": "CSS3",
        "front": "Куда правильно писать `transition`, чтобы кнопка плавно возвращалась обратно при уводе мыши?",
        "back": "В базовое правило `.btn`, а не в `.btn:hover`",
        "options": [
          "В базовое правило `.btn`, а не в `.btn:hover`",
          "Только в `.btn:hover`",
          "В правило `body`",
          "Внутрь `@keyframes`"
        ],
        "correctIdx": 0,
        "explain": "Если указать `transition` только в `:hover`, при уходе курсора кнопка резко «щёлкнет» обратно."
      },
      {
        "id": "b1-l5-c6",
        "tag": "CSS3",
        "front": "Какие два CSS-свойства анимируются быстрее всего (на GPU, без пересчёта макета)?",
        "back": "`transform` и `opacity`",
        "options": [
          "`transform` и `opacity`",
          "`width` и `height`",
          "`top` и `left`",
          "`margin` и `padding`"
        ],
        "correctIdx": 0,
        "explain": "`transform` и `opacity` работают на этапе композитинга и легко держат 60–120 FPS."
      },
      {
        "id": "b1-l5-c7",
        "tag": "CSS3",
        "front": "Чем `opacity: 0.5` отличается от `background: rgba(0, 0, 0, 0.5)`?",
        "back": "`opacity` делает полупрозрачным весь элемент вместе с текстом, а `rgba` — только фон",
        "options": [
          "`opacity` делает полупрозрачным весь элемент вместе с текстом, а `rgba` — только фон",
          "Ничем — результат полностью одинаковый",
          "`rgba` не работает с `border-radius`",
          "`opacity` применяется только к картинкам"
        ],
        "correctIdx": 0,
        "explain": "Чтобы сделать полупрозрачную карточку с чётким текстом, всегда используйте `rgba()` или `hsla()`."
      },
      {
        "id": "b1-l5-c8",
        "tag": "CSS3",
        "front": "Какое правило задаёт ключевые кадры для бесконечной анимации (например, падающего снега)?",
        "back": "`@keyframes name { 0% { ... } 100% { ... } }`",
        "options": [
          "`@keyframes name { 0% { ... } 100% { ... } }`",
          "`@animate name { ... }`",
          "`@frames name { ... }`",
          "`@transition name { ... }`"
        ],
        "correctIdx": 0,
        "explain": "Затем правило подключается к элементу свойством `animation: name 4s linear infinite;`."
      },
      {
        "id": "b1-l5-c9",
        "tag": "CSS3",
        "front": "Для чего нужно медиа-правило `@media (prefers-reduced-motion: reduce)`?",
        "back": "Чтобы отключить или смягчить анимации для пользователей, включивших в ОС уменьшение движения",
        "options": [
          "Чтобы отключить или смягчить анимации для пользователей, включивших в ОС уменьшение движения",
          "Чтобы ускорить анимации в 2 раза",
          "Чтобы уменьшить размер шрифта",
          "Чтобы отключить тени на слабых ПК"
        ],
        "correctIdx": 0,
        "explain": "Это важный стандарт доступности (A11y) в современных интерфейсах."
      }
    ],
    "quiz": [
      {
        "q": "Какое свойство размывает фон, находящийся *позади* полупрозрачной панели?",
        "options": [
          "filter: blur(10px)",
          "backdrop-filter: blur(10px)",
          "box-shadow: blur(10px)"
        ],
        "answer": 1,
        "explanation": "`filter` размывает сам элемент с текстом, а `backdrop-filter` — только то, что просвечивает сквозь него."
      },
      {
        "q": "Где обычно объявляют глобальные CSS-переменные?",
        "options": [
          "В `body`",
          "В `:root`",
          "В `*`"
        ],
        "answer": 1,
        "explanation": "Псевдокласс `:root` соответствует корневому `<html>` и доступен всему документу."
      },
      {
        "q": "Какое значение `animation-iteration-count` делает анимацию бесконечной?",
        "options": [
          "loop",
          "forever",
          "infinite"
        ],
        "answer": 2,
        "explanation": "Например: `animation: spin 1s linear infinite;`."
      }
    ]
  },
  {
    "id": "web-b1-js-basics",
    "moduleId": "web-b1-js",
    "num": 6,
    "track": "THEORY",
    "theoryOnly": true,
    "title": "JavaScript: Переменные, типы данных, операторы и циклы",
    "duration": "16 мин",
    "xp": 70,
    "level": "Блок 1 · Теория",
    "summary": "Фундамент современного JavaScript (ES6+): `const` и `let`, все типы данных, шаблонные строки, строгое сравнение `===`, логические операторы (`&&`, `||`, `??`, `?.`, тернарный), ветвления `if/switch` и циклы `for`, `while`, `for...of`.",
    "sources": [
      {
        "provider": "MDN",
        "title": "JavaScript Grammar, Types & Control flow",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types"
      },
      {
        "provider": "W3Schools",
        "title": "JS Variables, Data Types & Loops",
        "url": "https://www.w3schools.com/js/js_variables.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Переменные, типы данных и шаблонные строки",
        "concepts": [
          {
            "name": "const и let (и почему не var)",
            "tag": "JS",
            "subtitle": "Объявление переменных в современном ES6+",
            "what": "Именованные ячейки для хранения данных в памяти. **`const`** запрещает переназначать переменную, **`let`** — разрешает.",
            "syntax": "const siteName = 'VibeMarket'; // нельзя перезаписать\nlet count = 0;                 // можно менять\ncount += 1;",
            "where": [
              "`const` — используйте **по умолчанию** (90% кода): ссылки на DOM-элементы, функции, массивы, объекты, настройки.",
              "`let` — только там, где значение реально меняется: счётчик `count`, сумма `total`, текущий фильтр `activeCategory`, `timerId`."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const TAX = 0.1;\nlet total = 1000;\ntotal = total - total * TAX;\nconsole.log(`Итого: ${total} ₽`);",
              "note": "У `const`-массива или объекта можно менять содержимое (`arr.push(...)`, `obj.name = ...`), нельзя только присвоить самой переменной новый массив/объект через `=`."
            },
            "caution": "Старый `var` игнорирует границы блоков `{ }` (утекает из `if` и `for`) — в современном JS его не используют."
          },
          {
            "name": "Типы данных, шаблонные строки и falsy-значения",
            "tag": "JS",
            "subtitle": "С чем работает JavaScript",
            "what": "В JS 7 примитивов (`string`, `number`, `boolean`, `null`, `undefined`, `bigint`, `symbol`) и ссылочный тип `object` (объекты, массивы, функции, `Date`).",
            "syntax": "const name = 'Алекс';           // string\nconst price = 4990;             // number\nconst inStock = true;           // boolean\nconst empty = null;             // осознанное «пусто»\nlet notSet;                     // undefined (ещё не задано)\nconst msg = `Товар: ${name} — ${price} ₽`; // обратные кавычки!",
            "where": [
              "Обратные кавычки `` `...${expr}...` `` — для сборки текстов и HTML-карточек (поддерживают многострочность).",
              "Конвертация ввода из `<input>` (всегда строка!): `Number(input.value)` или `String(num)`.",
              "6 **falsy**-значений в `if (...)`: `false`, `0`, `\"\"`, `null`, `undefined`, `NaN`. Всё остальное (включая `[]`, `{}` и `\"0\"`) — **истина**!"
            ],
            "usage": {
              "lang": "javascript",
              "code": "const raw = '450';\nconst num = Number(raw); // 450 (число)\nconst label = `Цена: ${num * 2} ₽`; // 'Цена: 900 ₽'",
              "note": "Проверка `typeof null` исторически возвращает `\"object\"` — проверяйте `null` строго через `val === null`."
            }
          }
        ]
      },
      {
        "heading": "2. Операторы, ветвления и циклы",
        "concepts": [
          {
            "name": "===, &&, ||, ?:, ?? и ?.",
            "tag": "JS",
            "subtitle": "Сравнения, логика и безопасный доступ",
            "what": "Набор операторов для проверок, запасных значений и защиты от ошибок `Cannot read properties of undefined`.",
            "syntax": "5 === '5'                 // false (строго: значение И тип)\nage >= 18 ? 'Да' : 'Нет'  // тернарный if/else в 1 строку\nval ?? 'По умолчанию'     // запасное ТОЛЬКО при null/undefined\nuser?.profile?.city       // безопасное чтение вложенного поля",
            "where": [
              "`===` и `!==` — всегда для сравнений (нестрогое `==` делает опасные автоприведения вроде `0 == '' → true`).",
              "`??` — когда `0` или `\"\"` являются нормальным значением (в отличие от `||`, который заменит `0` на запасное!).",
              "`?.` — при работе с данными из `localStorage`, DOM (`doc.querySelector('#x')?.textContent`) или API."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const discount = 0;\nconsole.log(discount || 10); // 10 (баг: 0 потерялся!)\nconsole.log(discount ?? 10); // 0  (верно!)\nconst city = user?.address?.city ?? 'Не указан';",
              "note": "Связка `?.` + `??` — стандарт защиты от падений на пустых данных."
            }
          },
          {
            "name": "if / else, switch и циклы (for, for...of, while)",
            "tag": "JS",
            "subtitle": "Управление потоком выполнения",
            "what": "`if / else` и `switch` выбирают ветку кода по условию, а циклы повторяют действие для каждого элемента списка или пока условие истинно.",
            "syntax": "if (total >= 2000) {\n  total *= 0.9;\n} else {\n  console.log('Без скидки');\n}\n\nfor (const item of items) { ... }       // перебор значений массива\nfor (let i = 0; i < 5; i++) { ... }     // со счётчиком i\nwhile (attempts > 0) { attempts--; }    // пока истинно условие",
            "where": [
              "`if / else` — проверка заполненности формы, пустой корзины, порога скидки.",
              "`switch` — выбор действия по значению из `<select>` (например, режим сортировки).",
              "`for...of` — самый чистый перебор массивов и `NodeList`; `break` выходит из цикла, `continue` пропускает 1 шаг."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const prices = [1200, 800, 500];\nlet sum = 0;\nfor (const p of prices) {\n  if (p <= 0) continue;\n  sum += p;\n}",
              "note": "Используйте `for...of` для значений массива, а `for...in` — только для ключей обычных объектов."
            }
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Всегда предпочитайте `const` и `===`; переходите на `let` только для изменяемых значений.",
      "Оператор `??` безопаснее `||`, когда `0` или пустая строка `\"\"` являются валидными данными.",
      "`for...of` перебирает **значения** массива, а `for...in` — **ключи** объекта."
    ],
    "cards": [
      {
        "id": "b1-l6-c1",
        "tag": "JavaScript",
        "front": "Что произойдёт при выполнении: `const x = 10; x = 20;`?",
        "back": "Выбросит ошибку `TypeError` — константу нельзя переназначить",
        "options": [
          "Выбросит ошибку `TypeError` — константу нельзя переназначить",
          "`x` спокойно станет `20`",
          "`x` станет `undefined`",
          "Строка `x = 20` просто проигнорируется"
        ],
        "correctIdx": 0,
        "explain": "Если значение должно меняться (счётчик, флаг, сумма), объявляйте его через `let`."
      },
      {
        "id": "b1-l6-c2",
        "tag": "JavaScript",
        "front": "Что вернёт выражение `5 === '5'` и почему?",
        "back": "`false`, потому что `===` сравнивает и значение, и тип данных",
        "options": [
          "`false`, потому что `===` сравнивает и значение, и тип данных",
          "`true`, потому что строки автоматически приводятся к числам",
          "`NaN`",
          "Синтаксическую ошибку"
        ],
        "correctIdx": 0,
        "explain": "Нестрогое `5 == '5'` вернуло бы `true`, что часто порождает скрытые баги — всегда пишите `===`."
      },
      {
        "id": "b1-l6-c3",
        "tag": "JavaScript",
        "front": "Чем `0 ?? 10` отличается от `0 || 10`?",
        "back": "`0 ?? 10` вернёт `0`, а `0 || 10` вернёт `10`",
        "options": [
          "`0 ?? 10` вернёт `0`, а `0 || 10` вернёт `10`",
          "Оба вернут `10`",
          "Оба вернут `0`",
          "`??` работает только со строками"
        ],
        "correctIdx": 0,
        "explain": "`??` реагирует только на `null` и `undefined`, сохраняя валидные `0`, `false` и `\"\"`."
      },
      {
        "id": "b1-l6-c4",
        "tag": "JavaScript",
        "front": "Что делает оператор опциональной цепочки `user?.profile?.name`?",
        "back": "Безопасно вернёт `undefined`, если `user` или `profile` равны `null`/`undefined` (без падения)",
        "options": [
          "Безопасно вернёт `undefined`, если `user` или `profile` равны `null`/`undefined` (без падения)",
          "Создаст пустой объект `profile`",
          "Преобразует имя в строку",
          "Выбросит `ReferenceError`"
        ],
        "correctIdx": 0,
        "explain": "`?.` избавляет от громоздких проверок `if (user && user.profile && user.profile.name)`."
      },
      {
        "id": "b1-l6-c5",
        "tag": "JavaScript",
        "front": "Какие кавычки нужны для вставки переменных через `${name}`?",
        "back": "Обратные кавычки `` `Привет, ${name}` `` (Template literals)",
        "options": [
          "Обратные кавычки `` `Привет, ${name}` `` (Template literals)",
          "Двойные `\"Привет, ${name}\"`",
          "Одинарные `'Привет, ${name}'`",
          "Любые кавычки"
        ],
        "correctIdx": 0,
        "explain": "В обычных кавычках `${name}` выведется буквально как текст."
      },
      {
        "id": "b1-l6-c6",
        "tag": "JavaScript",
        "front": "Какой из этих списков содержит ТОЛЬКО falsy-значения в JavaScript?",
        "back": "`false`, `0`, `\"\"`, `null`, `undefined`, `NaN`",
        "options": [
          "`false`, `0`, `\"\"`, `null`, `undefined`, `NaN`",
          "`false`, `0`, `[]`, `{}`",
          "`\"0\"`, `\"false\"`, `null`",
          "`-1`, `0`, `undefined`"
        ],
        "correctIdx": 0,
        "explain": "Пустой массив `[]`, пустой объект `{}` и непустая строка `\"0\"` в JS — это **truthy**!"
      },
      {
        "id": "b1-l6-c7",
        "tag": "JavaScript",
        "front": "Какой цикл удобнее всего для перебора значений массива `['a', 'b', 'c']`?",
        "back": "`for (const item of arr)`",
        "options": [
          "`for (const item of arr)`",
          "`for (const item in arr)`",
          "`switch (arr)`",
          "`if (arr)`"
        ],
        "correctIdx": 0,
        "explain": "`for...of` сразу отдаёт значения элементов, а `for...in` предназначен для ключей объекта."
      },
      {
        "id": "b1-l6-c8",
        "tag": "JavaScript",
        "front": "Что делает ключевое слово `continue` внутри цикла?",
        "back": "Пропускает оставшийся код текущей итерации и переходит к следующему шагу цикла",
        "options": [
          "Пропускает оставшийся код текущей итерации и переходит к следующему шагу цикла",
          "Полностью останавливает цикл",
          "Перезапускает цикл с нуля",
          "Возвращает значение из функции"
        ],
        "correctIdx": 0,
        "explain": "Полный выход из цикла делает `break`, а пропуск одного шага — `continue`."
      },
      {
        "id": "b1-l6-c9",
        "tag": "JavaScript",
        "front": "Что вернёт `typeof null` в JavaScript (знаменитая историческая особенность)?",
        "back": "`\"object\"`",
        "options": [
          "`\"object\"`",
          "`\"null\"`",
          "`\"undefined\"`",
          "`\"boolean\"`"
        ],
        "correctIdx": 0,
        "explain": "Это известный баг первой версии JS 1995 года, сохранённый ради совместимости. Проверяйте `val === null`."
      }
    ],
    "quiz": [
      {
        "q": "Что выведет `const price = 0; console.log(price ?? 100);`?",
        "options": [
          "100",
          "0",
          "undefined"
        ],
        "answer": 1,
        "explanation": "Оператор `??` срабатывает только для `null` и `undefined`, поэтому `0` сохраняется."
      },
      {
        "q": "Как безопасно преобразовать строку `'42'` в число?",
        "options": [
          "`Number('42')`",
          "`String('42')`",
          "`Boolean('42')`"
        ],
        "answer": 0,
        "explanation": "`Number('42')` (или `parseInt('42px', 10)`) преобразует строку в число `42`."
      },
      {
        "q": "Чему равно `Boolean([])` в JavaScript?",
        "options": [
          "false",
          "true",
          "null"
        ],
        "answer": 1,
        "explanation": "Любой объект и массив (даже пустой `[]`) приводится к `true`."
      }
    ]
  },
  {
    "id": "web-b1-js-fn-data",
    "moduleId": "web-b1-js",
    "num": 7,
    "track": "THEORY",
    "theoryOnly": true,
    "title": "JavaScript: Функции, массивы и объекты (ES6+)",
    "duration": "17 мин",
    "xp": 75,
    "level": "Блок 1 · Теория",
    "summary": "Объявление функций и стрелки `=>`, параметры по умолчанию, область видимости и замыкания, объекты, деструктуризация, `...spread/rest` и весь главный набор методов массивов (`map`, `filter`, `find`, `reduce`, `some`, `every`, `sort`).",
    "sources": [
      {
        "provider": "MDN",
        "title": "Functions, Array methods & Working with objects",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array"
      },
      {
        "provider": "W3Schools",
        "title": "JS Functions, Objects & Array Iteration",
        "url": "https://www.w3schools.com/js/js_array_iteration.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Функции, стрелки и замыкания",
        "concepts": [
          {
            "name": "function и стрелочные функции (=>)",
            "tag": "JS",
            "subtitle": "Переиспользуемые блоки логики",
            "what": "Функция принимает входные параметры (можно с дефолтами), выполняет вычисления и возвращает результат через `return`.",
            "syntax": "// 1. Классическая (поднимается вверх файла — hoisting)\nfunction formatRub(n = 0) {\n  return `${n.toLocaleString('ru-RU')} ₽`;\n}\n\n// 2. Стрелочная (краткая, без {} возвращает сразу)\nconst double = (n) => n * 2;\nconst sum = (a, b) => { return a + b; };",
            "where": [
              "Классические `function` — для основных функций экрана (`renderCatalog()`, `updateCountdown()`).",
              "Стрелочные `=>` — для колбэков в `.map()`, `.filter()`, `.sort()` и `addEventListener`.",
              "**Замыкание (closure):** внутренняя функция «помнит» переменные внешней даже после её завершения — так работают приватные счётчики и обработчики."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const calcTotal = (price, qty = 1) => price * qty;\nconsole.log(calcTotal(500, 3)); // 1500\nconsole.log(calcTotal(500));    // 500 (сработал qty = 1)",
              "note": "Без ключевого слова `return` (или при фигурных скобках `{}` без `return`) функция всегда возвращает `undefined`."
            },
            "caution": "Частая ошибка: `const fn = (x) => { x * 2 }` вернёт `undefined`! Либо уберите `{ }`, либо допишите `return`."
          }
        ]
      },
      {
        "heading": "2. Объекты, деструктуризация, spread и методы массивов",
        "concepts": [
          {
            "name": "Объекты, деструктуризация { } и ...spread",
            "tag": "JS",
            "subtitle": "Структурирование данных и копирование без мутаций",
            "what": "Объект хранит пары `ключ: значение` (например, карточку товара или черновик письма). Деструктуризация распаковывает нужные поля в переменные, а `...spread` создаёт чистую копию.",
            "syntax": "const item = { id: 1, title: 'Мышь', price: 2500 };\nconst { title, price } = item;            // деструктуризация\nconst copy = { ...item, price: 2200 };    // копия с новым полем\nconst nextArr = [...arr, newItem];        // копия массива + новый\nObject.keys(item) / Object.values(item) / Object.entries(item)",
            "where": [
              "Описание сущностей: товар `{ id, title, category, price, rating }`, желание `{ text, priority }`.",
              "Доступ к полю по имени из переменной: `obj[key]` (вместо `obj.key`).",
              "Безопасное копирование перед `.sort()` (`[...products].sort(...)`), чтобы не портить исходный массив."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const product = { id: 1, title: 'Клавиатура', price: 7990 };\nconst { title, price } = product;\nconst discounted = { ...product, price: Math.round(price * 0.9) };",
              "note": "Деструктуризация работает и с массивами: `const [first, second] = ['HTML', 'CSS'];`."
            }
          },
          {
            "name": "Методы массивов: map, filter, find, reduce, sort, some, every",
            "tag": "JS",
            "subtitle": "Главный конвейер работы со списками в каждом проекте",
            "what": "Встроенные методы для преобразования, фильтрации, поиска и подсчёта списков без ручных циклов `for` и без порчи исходного массива.",
            "syntax": "arr.filter((x) => условие)                 // новый массив совпадений\narr.map((x) => новыйВид)                   // новый массив той же длины\narr.find((x) => x.id === id)               // первый найденный или undefined\narr.reduce((acc, x) => acc + x.price, 0)   // одно итоговое значение\n[...arr].sort((a, b) => a.price - b.price) // сортировка чисел по возр.\narr.some(fn) / arr.every(fn) / arr.includes(val)",
            "where": [
              "`.filter()` — живой поиск и фильтр по категориям в маркетплейсе (Проект 2).",
              "`.map(...).join('')` — генерация HTML-карточек каталога и строк корзины.",
              "`.find()` — проверка, есть ли товар уже в корзине; `.reduce(..., 0)` — итоговая сумма и количество штук."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);\nconst audio = products.filter((p) => p.category === 'audio');\nconst html = audio.map((p) => `<li>${p.title}</li>`).join('');",
              "note": "Эти 4 метода (`filter`, `map`, `find`, `reduce`) закрывают 90% задач реального фронтенда."
            },
            "caution": "Две ловушки: 1) в `.reduce()` всегда передавайте начальное значение `0` вторым аргументом; 2) `.sort()` без компаратора `(a, b) => a - b` сортирует числа как строки (`[1, 10, 2]`)!"
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Стрелочная функция с `{}` без `return` всегда вернёт `undefined`.",
      "`map`, `filter`, `reduce` не мутируют исходный массив — их удобно выстраивать в цепочки.",
      "Для объектов и массивов используйте деструктуризацию `{ title, price }` и spread `{ ...obj, count: 2 }`."
    ],
    "cards": [
      {
        "id": "b1-l7-c1",
        "tag": "JavaScript",
        "front": "Что вернёт стрелочная функция `const double = (n) => { n * 2 };`?",
        "back": "`undefined` (из-за фигурных скобок `{}` нужен явный `return`)",
        "options": [
          "`undefined` (из-за фигурных скобок `{}` нужен явный `return`)",
          "Удвоенное число `n * 2`",
          "`null`",
          "`NaN`"
        ],
        "correctIdx": 0,
        "explain": "Сокращённый возврат работает только без фигурных скобок: `const double = (n) => n * 2;`."
      },
      {
        "id": "b1-l7-c2",
        "tag": "JavaScript",
        "front": "Какой метод массива лучше всего подходит для подсчёта итоговой суммы корзины?",
        "back": "`.reduce((sum, item) => sum + item.price * item.qty, 0)`",
        "options": [
          "`.reduce((sum, item) => sum + item.price * item.qty, 0)`",
          "`.filter()`",
          "`.find()`",
          "`.includes()`"
        ],
        "correctIdx": 0,
        "explain": "`.reduce()` сворачивает весь массив в одно значение (сумму, количество, сгруппированный объект)."
      },
      {
        "id": "b1-l7-c3",
        "tag": "JavaScript",
        "front": "Чем `.find()` отличается от `.filter()`?",
        "back": "`.find()` возвращает **первый** подходящий элемент (или `undefined`), а `.filter()` — **массив** всех совпадений",
        "options": [
          "`.find()` возвращает **первый** подходящий элемент (или `undefined`), а `.filter()` — **массив** всех совпадений",
          "`.find()` мутирует массив, а `.filter()` нет",
          "`.filter()` возвращает только один элемент",
          "Ничем — это синонимы"
        ],
        "correctIdx": 0,
        "explain": "Когда ищете один конкретный товар по `id`, используйте `.find(p => p.id === id)`."
      },
      {
        "id": "b1-l7-c4",
        "tag": "JavaScript",
        "front": "Почему `[10, 2, 1].sort()` вернёт `[1, 10, 2]`?",
        "back": "По умолчанию `.sort()` сравнивает элементы как строки по алфавиту (`'10' < '2'`)",
        "options": [
          "По умолчанию `.sort()` сравнивает элементы как строки по алфавиту (`'10' < '2'`)",
          "Это ошибка браузера",
          "`.sort()` сортирует только по убыванию",
          "Нужно писать `.sort(true)`"
        ],
        "correctIdx": 0,
        "explain": "Для чисел всегда передавайте компаратор: `[...arr].sort((a, b) => a - b)`."
      },
      {
        "id": "b1-l7-c5",
        "tag": "JavaScript",
        "front": "Что делает запись `const { title, price } = product;`?",
        "back": "Деструктуризация: создаёт переменные `title` и `price` из одноимённых полей объекта `product`",
        "options": [
          "Деструктуризация: создаёт переменные `title` и `price` из одноимённых полей объекта `product`",
          "Удаляет поля из объекта `product`",
          "Создаёт новый пустой объект",
          "Сравнивает `title` и `price`"
        ],
        "correctIdx": 0,
        "explain": "Деструктуризация работает и для массивов: `const [first, second] = items;`."
      },
      {
        "id": "b1-l7-c6",
        "tag": "JavaScript",
        "front": "Как создать копию массива `cart` с добавленным `newItem`, не изменяя исходный `cart`?",
        "back": "`const next = [...cart, newItem];`",
        "options": [
          "`const next = [...cart, newItem];`",
          "`const next = cart.push(newItem);`",
          "`const next = cart;`",
          "`const next = cart + newItem;`"
        ],
        "correctIdx": 0,
        "explain": "Оператор spread `...` распаковывает элементы в новый массив, а `cart.push()` мутирует старый и возвращает его длину."
      },
      {
        "id": "b1-l7-c7",
        "tag": "JavaScript",
        "front": "Что вернёт `Object.entries({ a: 1, b: 2 })`?",
        "back": "Массив пар ключ-значение: `[['a', 1], ['b', 2]]`",
        "options": [
          "Массив пар ключ-значение: `[['a', 1], ['b', 2]]`",
          "Массив ключей `['a', 'b']`",
          "Массив значений `[1, 2]`",
          "JSON-строку"
        ],
        "correctIdx": 0,
        "explain": "`Object.entries()` удобно перебирать в `for (const [key, val] of Object.entries(obj))`."
      },
      {
        "id": "b1-l7-c8",
        "tag": "JavaScript",
        "front": "Когда нужно обращаться к свойству объекта через `obj[key]` вместо `obj.key`?",
        "back": "Когда имя ключа хранится в переменной `key` или содержит дефисы/пробелы",
        "options": [
          "Когда имя ключа хранится в переменной `key` или содержит дефисы/пробелы",
          "Всегда, запись через точку устарела",
          "Только для массивов",
          "Только внутри классов"
        ],
        "correctIdx": 0,
        "explain": "`obj.key` ищет буквальное свойство `'key'`, а `obj[key]` подставляет значение переменной `key`."
      },
      {
        "id": "b1-l7-c9",
        "tag": "JavaScript",
        "front": "Что такое замыкание (closure) в JavaScript?",
        "back": "Способность внутренней функции сохранять доступ к переменным внешней функции даже после её завершения",
        "options": [
          "Способность внутренней функции сохранять доступ к переменным внешней функции даже после её завершения",
          "Закрытие вкладки браузера",
          "Запрет изменять свойства объекта",
          "Конец цикла `for`"
        ],
        "correctIdx": 0,
        "explain": "Замыкания позволяют создавать приватное состояние (например, независимые счётчики)."
      }
    ],
    "quiz": [
      {
        "q": "Изменяет ли `arr.map(...)` исходный массив `arr`?",
        "options": [
          "Да, перезаписывает на месте",
          "Нет, всегда возвращает новый массив",
          "Удаляет элементы"
        ],
        "answer": 1,
        "explanation": "`.map()` и `.filter()` иммутабельны и не трогают исходный массив."
      },
      {
        "q": "Что вернёт `const greet = (name = 'Гость') => name; greet();`?",
        "options": [
          "undefined",
          "'Гость'",
          "Ошибку"
        ],
        "answer": 1,
        "explanation": "Параметр по умолчанию срабатывает, если аргумент не передан или равен `undefined`."
      },
      {
        "q": "Какой метод проверяет, удовлетворяет ли ХОТЯ БЫ ОДИН элемент массива условию?",
        "options": [
          ".every()",
          ".some()",
          ".map()"
        ],
        "answer": 1,
        "explanation": "`.some()` — хотя бы один, `.every()` — абсолютно все элементы."
      }
    ]
  },
  {
    "id": "web-b1-js-dom",
    "moduleId": "web-b1-js",
    "num": 8,
    "track": "THEORY",
    "theoryOnly": true,
    "title": "JavaScript: DOM-дерево, события и работа с формами",
    "duration": "16 мин",
    "xp": 75,
    "level": "Блок 1 · Теория",
    "summary": "Как JavaScript управляет страницей: поиск элементов (`querySelector/All`), изменение текста, классов и атрибутов (`textContent`, `classList`, `dataset`), создание узлов, события (`addEventListener`, `preventDefault`), делегирование (`closest`) и `FormData`.",
    "sources": [
      {
        "provider": "MDN",
        "title": "Manipulating documents & Introduction to events",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting"
      },
      {
        "provider": "W3Schools",
        "title": "JavaScript HTML DOM & EventListener",
        "url": "https://www.w3schools.com/js/js_htmldom.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Управление страницей через DOM",
        "concepts": [
          {
            "name": "querySelector, textContent, innerHTML, classList, dataset",
            "tag": "DOM",
            "subtitle": "Поиск и обновление элементов на странице",
            "what": "DOM (Document Object Model) — живое дерево HTML-тегов в памяти браузера, которое JavaScript может находить, читать и перерисовывать в реальном времени.",
            "syntax": "const btn = document.querySelector('#save-btn');   // 1 элемент или null\nconst cards = document.querySelectorAll('.card');  // список NodeList\n\nel.textContent = 'Безопасный текст';               // без парсинга HTML\nlist.innerHTML = items.map(...).join('');          // вставка HTML-шаблона\nel.classList.add('open');                          // add / remove / toggle / contains\nconst id = btn.dataset.productId;                  // читает data-product-id",
            "where": [
              "`textContent` — вывод имени, цены, счётчика, текста пользователя (защищает от XSS!).",
              "`classList.toggle('dark')` / `.toggle('open')` — переключение темы, вкладок и выдвижной корзины.",
              "`createElement('li')` + `append(...)` — безопасное создание узлов со вводом пользователя."
            ],
            "usage": {
              "lang": "javascript",
              "code": "const li = document.createElement('li');\nli.textContent = userWishText; // безопасно!\nlistEl.append(li);",
              "note": "Помните про преобразование имён в `dataset`: атрибут `data-add-id` в HTML читается как `el.dataset.addId` в JS."
            },
            "caution": "Никогда не подставляйте необработанный текст пользователя в `innerHTML` — используйте `textContent`."
          }
        ]
      },
      {
        "heading": "2. События, делегирование и формы",
        "concepts": [
          {
            "name": "addEventListener и делегирование через closest()",
            "tag": "DOM",
            "subtitle": "Реакция на клики, ввод и динамические кнопки",
            "what": "`addEventListener` подписывает функцию на действие пользователя. **Делегирование** — один слушатель на родительском контейнере, который ловит клики по любым дочерним кнопкам (в том числе добавленным позже!).",
            "syntax": "// Одиночная кнопка:\nbtn.addEventListener('click', (event) => { ... });\n\n// Живой ввод на каждый символ:\nsearchInput.addEventListener('input', () => { ... });\n\n// Делегирование на список/каталог:\ncatalog.addEventListener('click', (e) => {\n  const addBtn = e.target.closest('[data-add]');\n  if (!addBtn) return;\n  addToCart(Number(addBtn.dataset.add));\n});",
            "where": [
              "`click` — кнопки, вкладки, фильтры, корзина.",
              "`input` — живой поиск в маркетплейсе и мгновенное превью открытки Деду Морозу.",
              "`change` — переключение `<select>` и чекбоксов; `keydown` — горячие клавиши (`Enter`, `Escape`).",
              "Делегирование (`e.target.closest(...)`) — обязательно для каталогов, списков задач и корзин, где элементы перерисовываются."
            ],
            "usage": {
              "lang": "javascript",
              "code": "cartItemsEl.addEventListener('click', (e) => {\n  const delBtn = e.target.closest('[data-del]');\n  if (!delBtn) return;\n  removeItem(Number(delBtn.dataset.del));\n});",
              "note": "`e.target` — точный элемент под курсором (например иконка внутри кнопки), `e.currentTarget` — элемент с `addEventListener`. Метод `closest()` поднимается вверх до самой кнопки."
            }
          },
          {
            "name": "submit + event.preventDefault() + FormData",
            "tag": "DOM",
            "subtitle": "Обработка форм в JS без перезагрузки страницы",
            "what": "Перехватывает отправку `<form>`, отменяет стандартную перезагрузку браузера и собирает значения всех полей с атрибутом `name` в один объект.",
            "syntax": "form.addEventListener('submit', (e) => {\n  e.preventDefault(); // отмена перезагрузки!\n  const data = Object.fromEntries(new FormData(form));\n  form.reset();       // очистка всех полей\n});",
            "where": [
              "Форма обратной связи в «Карточке меня» (Проект 1).",
              "Форма оформления заказа в «Маркетплейсе» (Проект 2)."
            ],
            "usage": {
              "lang": "javascript",
              "code": "form.addEventListener('submit', (e) => {\n  e.preventDefault();\n  const { name, email } = Object.fromEntries(new FormData(form));\n  statusEl.textContent = `Спасибо, ${name}!`;\n  form.reset();\n});",
              "note": "Событие `submit` вешается именно на `<form>`, а не `click` на кнопку — тогда работают и Enter, и HTML5-валидация `required`!"
            },
            "caution": "Если у `<input>` не указан атрибут `name`, `new FormData(form)` пропустит это поле."
          }
        ]
      }
    ],
    "keyTakeaways": [
      "Для обычного текста всегда используйте `textContent` вместо `innerHTML`.",
      "В обработчике `submit` формы обязательно вызывайте `event.preventDefault()`, иначе страница перезагрузится.",
      "Делегирование через `e.target.closest(...)` автоматически работает даже для элементов, отрендеренных позже!"
    ],
    "cards": [
      {
        "id": "b1-l8-c1",
        "tag": "DOM",
        "front": "Что вернёт `document.querySelector('.missing')`, если элемента нет на странице?",
        "back": "`null`",
        "options": [
          "`null`",
          "Пустой массив `[]`",
          "`false`",
          "Выбросит ошибку"
        ],
        "correctIdx": 0,
        "explain": "Поэтому перед обращением к свойствам элемента стоит проверять `if (el) { ... }` или использовать `el?.`."
      },
      {
        "id": "b1-l8-c2",
        "tag": "DOM",
        "front": "Почему `el.textContent` безопаснее `el.innerHTML` для вывода пользовательского текста?",
        "back": "`textContent` вставляет чистую строку без парсинга тегов и защищает от XSS-инъекций",
        "options": [
          "`textContent` вставляет чистую строку без парсинга тегов и защищает от XSS-инъекций",
          "`innerHTML` не работает в Chrome",
          "`textContent` автоматически переводит текст",
          "Разницы никакой"
        ],
        "correctIdx": 0,
        "explain": "Если вставить `<img src=x onerror=...>` в `innerHTML`, выполнится вредоносный код; `textContent` выведет его просто как текст."
      },
      {
        "id": "b1-l8-c3",
        "tag": "DOM",
        "front": "Что делает метод `el.classList.toggle('dark')`?",
        "back": "Добавляет класс `dark`, если его нет, и удаляет, если он уже есть",
        "options": [
          "Добавляет класс `dark`, если его нет, и удаляет, если он уже есть",
          "Всегда только добавляет класс",
          "Удаляет все классы элемента",
          "Меняет тег элемента"
        ],
        "correctIdx": 0,
        "explain": "Это идеальная однострочная команда для переключателя темы или открытия меню."
      },
      {
        "id": "b1-l8-c4",
        "tag": "DOM",
        "front": "Как из JS прочитать атрибут `data-user-id=\"7\"` через свойство `dataset`?",
        "back": "`el.dataset.userId` (kebab-case превращается в camelCase)",
        "options": [
          "`el.dataset.userId` (kebab-case превращается в camelCase)",
          "`el.dataset['user-id']`",
          "`el.data.userId`",
          "`el.getDataset('user-id')`"
        ],
        "correctIdx": 0,
        "explain": "Браузер автоматически конвертирует дефисы после `data-` в camelCase."
      },
      {
        "id": "b1-l8-c5",
        "tag": "DOM",
        "front": "Зачем в обработчике события `submit` формы вызывают `event.preventDefault()`?",
        "back": "Чтобы отменить стандартную перезагрузку страницы и обработать форму в JavaScript",
        "options": [
          "Чтобы отменить стандартную перезагрузку страницы и обработать форму в JavaScript",
          "Чтобы запретить ввод текста в поля",
          "Чтобы очистить форму",
          "Чтобы отключить HTML5-валидацию"
        ],
        "correctIdx": 0,
        "explain": "Без `preventDefault()` браузер отправит форму по HTTP и перезагрузит документ."
      },
      {
        "id": "b1-l8-c6",
        "tag": "DOM",
        "front": "Какое событие срабатывает мгновенно при каждом введённом или удалённом символе в `<input>`?",
        "back": "`input`",
        "options": [
          "`input`",
          "`submit`",
          "`blur`",
          "`load`"
        ],
        "correctIdx": 0,
        "explain": "Событие `input` — стандарт для живого поиска и мгновенного превью письма; `change` срабатывает только после потери фокуса."
      },
      {
        "id": "b1-l8-c7",
        "tag": "DOM",
        "front": "Зачем используют делегирование событий с `e.target.closest('.btn')`?",
        "back": "Чтобы повесить один обработчик на родителя — он работает и для будущих динамических элементов, и при клике по иконке внутри кнопки",
        "options": [
          "Чтобы повесить один обработчик на родителя — он работает и для будущих динамических элементов, и при клике по иконке внутри кнопки",
          "Чтобы замедлить клик",
          "Чтобы событие не всплывало",
          "Чтобы заменить `querySelector`"
        ],
        "correctIdx": 0,
        "explain": "При перерисовке списка через `innerHTML` не придётся заново вешать десятки слушателей."
      },
      {
        "id": "b1-l8-c8",
        "tag": "DOM",
        "front": "Как одной строкой собрать все поля формы (с атрибутом `name`) в обычный JS-объект?",
        "back": "`Object.fromEntries(new FormData(form))`",
        "options": [
          "`Object.fromEntries(new FormData(form))`",
          "`JSON.parse(form)`",
          "`form.toObject()`",
          "`document.getForm(form)`"
        ],
        "correctIdx": 0,
        "explain": "Важно: `FormData` собирает только поля, у которых указан атрибут `name`!"
      },
      {
        "id": "b1-l8-c9",
        "tag": "DOM",
        "front": "Чем `e.target` отличается от `e.currentTarget` в обработчике события?",
        "back": "`e.target` — самый глубокий элемент, по которому реально кликнули; `e.currentTarget` — элемент, на котором висит `addEventListener`",
        "options": [
          "`e.target` — самый глубокий элемент, по которому реально кликнули; `e.currentTarget` — элемент, на котором висит `addEventListener`",
          "Ничем — они всегда совпадают",
          "`e.target` — это всегда `window`",
          "`e.currentTarget` существует только у форм"
        ],
        "correctIdx": 0,
        "explain": "Если внутри `<button>` лежит `<span>`, при клике `e.target` будет `<span>`, а `e.currentTarget` — `<button>`."
      }
    ],
    "quiz": [
      {
        "q": "Какой метод добавляет новый DOM-элемент в конец контейнера `ul`?",
        "options": [
          "`ul.append(li)`",
          "`ul.push(li)`",
          "`ul.add(li)`"
        ],
        "answer": 0,
        "explanation": "`append()` добавляет один или несколько узлов/строк в конец элемента."
      },
      {
        "q": "Какое событие лучше использовать для живого поиска по каталогу при наборе текста?",
        "options": [
          "click",
          "input",
          "submit"
        ],
        "answer": 1,
        "explanation": "Событие `input` срабатывает на каждое изменение значения поля."
      },
      {
        "q": "Что обязательно должно быть у `<input>`, чтобы его значение попало в `new FormData(form)`?",
        "options": [
          "Атрибут `class`",
          "Атрибут `name`",
          "Атрибут `title`"
        ],
        "answer": 1,
        "explanation": "`FormData` формирует пары именно по атрибуту `name`."
      }
    ]
  },
  {
    "id": "web-b1-js-webapi",
    "moduleId": "web-b1-js",
    "num": 9,
    "track": "THEORY",
    "theoryOnly": true,
    "title": "JavaScript: JSON, localStorage, таймеры, Date и Async/Await",
    "duration": "16 мин",
    "xp": 75,
    "level": "Блок 1 · Теория",
    "summary": "Сохранение данных пользователя между перезагрузками (`localStorage` + `JSON`), работа с датой и обратным отсчётом (`Date`, `setInterval`, `setTimeout`), обработка ошибок (`try/catch`) и асинхронность (`Promise`, `async/await`).",
    "sources": [
      {
        "provider": "MDN",
        "title": "Web Storage API, JSON & Asynchronous JavaScript",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage"
      },
      {
        "provider": "W3Schools",
        "title": "JS JSON, Web Storage & Async/Await",
        "url": "https://www.w3schools.com/js/js_async.asp"
      }
    ],
    "theory": [
      {
        "heading": "1. Память браузера: JSON и localStorage",
        "concepts": [
          {
            "name": "localStorage + JSON.stringify / JSON.parse",
            "tag": "API",
            "subtitle": "Локальное сохранение данных между запусками",
            "what": "`localStorage` — постоянное локальное хранилище браузера (не стирается после перезагрузки). Поскольку оно хранит **только строки**, объекты и массивы переводят в JSON-текст и обратно.",
            "syntax": "// Запись объекта/массива:\nlocalStorage.setItem('ключ', JSON.stringify(data));\n\n// Безопасное чтение:\ntry {\n  const data = JSON.parse(localStorage.getItem('ключ') || 'null');\n} catch {\n  // защита от битой строки\n}",
            "where": [
              "Сохранение тёмной/светлой темы визитки (Проект 1).",
              "Сохранение товаров в корзине маркетплейса (Проект 2).",
              "Автосохранение черновика письма и списка желаний (Проект 3).",
              "`sessionStorage` имеет те же методы, но очищается сразу при закрытии вкладки."
            ],
            "usage": {
              "lang": "javascript",
              "code": "function saveCart(cart) {\n  localStorage.setItem('vibe_cart', JSON.stringify(cart));\n}\nfunction loadCart() {\n  try { return JSON.parse(localStorage.getItem('vibe_cart') || '[]'); }\n  catch { return []; }\n}",
              "note": "Всегда оборачивайте `JSON.parse()` в `try / catch`, чтобы повреждённая запись никогда не уронила весь скрипт."
            },
            "caution": "Если передать массив в `localStorage.setItem('k', arr)` напрямую без `JSON.stringify`, сохранится бесполезная строка `\"[object Object]\"`."
          }
        ]
      },
      {
        "heading": "2. Время, таймеры и асинхронность (async / await)",
        "concepts": [
          {
            "name": "Date, setTimeout и setInterval",
            "tag": "API",
            "subtitle": "Работа с датами, задержками и живым обратным отсчётом",
            "what": "`Date` даёт текущие дату и миллисекунды, `setTimeout` запускает код **один раз** через паузу, а `setInterval` повторяет его **каждые N миллисекунд**.",
            "syntax": "const now = new Date();\nconst target = new Date(2027, 0, 1); // 0 = январь, 11 = декабрь!\nconst secLeft = Math.floor((target - now) / 1000);\n\nconst t1 = setTimeout(() => { toast.textContent = ''; }, 2000);\nconst t2 = setInterval(tick, 1000);\nclearInterval(t2); // остановка таймера",
            "where": [
              "`setTimeout` — скрыть уведомление «Скопировано!» через 2 секунды (Проект 1).",
              "`Date` + `setInterval(..., 1000)` — живой обратный отсчёт до Нового года (Проект 3)."
            ],
            "usage": {
              "lang": "javascript",
              "code": "let timerId = null;\nfunction start() {\n  if (timerId !== null) return; // защита от двойного запуска\n  timerId = setInterval(updateClock, 1000);\n}\nfunction stop() { clearInterval(timerId); timerId = null; }",
              "note": "В `new Date(year, month, day)` месяцы считаются с нуля (`0` = январь, `11` = декабрь)!"
            },
            "caution": "Перед повторным `setInterval` проверяйте, не запущен ли уже таймер — иначе несколько интервалов будут тикать параллельно."
          },
          {
            "name": "Promise, async / await и try / catch",
            "tag": "API",
            "subtitle": "Чистая работа с асинхронными операциями",
            "what": "Операции, которые занимают время (буфер обмена `navigator.clipboard`, сетевые запросы `fetch`, чтение файлов), возвращают **`Promise`** (обещание). **`async / await`** позволяет писать такой код сверху вниз без «лесенки» колбэков.",
            "syntax": "async function copyText(str) {\n  try {\n    await navigator.clipboard.writeText(str);\n    return true;\n  } catch (err) {\n    console.warn('Ошибка:', err.message);\n    return false;\n  }\n}",
            "where": [
              "Копирование почты в буфер обмена в Проекте 1 (`await navigator.clipboard.writeText(...)`).",
              "Загрузка данных (`const res = await fetch(url); const data = await res.json();`).",
              "Любая функция с `async` всегда возвращает `Promise`."
            ],
            "usage": {
              "lang": "javascript",
              "code": "copyBtn.addEventListener('click', async () => {\n  try {\n    await navigator.clipboard.writeText(emailEl.textContent);\n    statusEl.textContent = 'Скопировано!';\n  } catch {\n    statusEl.textContent = 'Скопируйте вручную';\n  }\n});",
              "note": "Оператор `await` можно использовать только внутри `async`-функции (или на верхнем уровне модуля)."
            }
          }
        ]
      }
    ],
    "keyTakeaways": [
      "`localStorage` хранит только строки — для массивов и объектов используйте пару `JSON.stringify` / `JSON.parse`.",
      "Всегда оборачивайте `JSON.parse()` в `try / catch`, чтобы повреждённая строка не уронила приложение.",
      "Очищайте интервалы через `clearInterval(timerId)`, когда таймер больше не нужен."
    ],
    "cards": [
      {
        "id": "b1-l9-c1",
        "tag": "Web API",
        "front": "Что произойдёт, если передать массив `[{id: 1}]` напрямую в `localStorage.setItem('cart', arr)` без `JSON.stringify`?",
        "back": "Он превратится в бесполезную строку `\"[object Object]\"`",
        "options": [
          "Он превратится в бесполезную строку `\"[object Object]\"`",
          "Сохранится корректно как массив",
          "Выбросит синтаксическую ошибку",
          "Автоматически конвертируется в JSON"
        ],
        "correctIdx": 0,
        "explain": "`localStorage` хранит только строки — всегда сериализуйте объекты через `JSON.stringify()`."
      },
      {
        "id": "b1-l9-c2",
        "tag": "Web API",
        "front": "Зачем оборачивать `JSON.parse(raw)` в блок `try { ... } catch { ... }`?",
        "back": "Если строка в `localStorage` окажется битой, `JSON.parse` выбросит `SyntaxError`, а `try/catch` безопасно вернёт значение по умолчанию",
        "options": [
          "Если строка в `localStorage` окажется битой, `JSON.parse` выбросит `SyntaxError`, а `try/catch` безопасно вернёт значение по умолчанию",
          "`JSON.parse` не работает без `try/catch`",
          "Чтобы ускорить парсинг в 2 раза",
          "Чтобы очистить `localStorage`"
        ],
        "correctIdx": 0,
        "explain": "Защитное чтение хранилища делает локальные приложения отказоустойчивыми."
      },
      {
        "id": "b1-l9-c3",
        "tag": "Web API",
        "front": "Чем `setTimeout` отличается от `setInterval`?",
        "back": "`setTimeout` запускает функцию **один раз** через заданную задержку, а `setInterval` повторяет её **регулярно**",
        "options": [
          "`setTimeout` запускает функцию **один раз** через заданную задержку, а `setInterval` повторяет её **регулярно**",
          "`setInterval` выполняется только один раз",
          "`setTimeout` принимает время в секундах, а не в миллисекундах",
          "Ничем"
        ],
        "correctIdx": 0,
        "explain": "Оба принимают задержку в миллисекундах (`1000` = 1 секунда)."
      },
      {
        "id": "b1-l9-c4",
        "tag": "Web API",
        "front": "Как остановить работающий интервал `const id = setInterval(tick, 1000)`?",
        "back": "Вызвать `clearInterval(id)`",
        "options": [
          "Вызвать `clearInterval(id)`",
          "Вызвать `id.stop()`",
          "Присвоить `id = null`",
          "Вызвать `break`"
        ],
        "correctIdx": 0,
        "explain": "Всегда сохраняйте возвращённый ID, если планируете останавливать таймер."
      },
      {
        "id": "b1-l9-c5",
        "tag": "Web API",
        "front": "Как получить разницу в секундах между целевой датой `target` и текущим моментом?",
        "back": "`Math.floor((target.getTime() - Date.now()) / 1000)`",
        "options": [
          "`Math.floor((target.getTime() - Date.now()) / 1000)`",
          "`target - Date.now()`",
          "`(target - Date.now()) * 1000`",
          "`Date.diff(target)`"
        ],
        "correctIdx": 0,
        "explain": "`Date.now()` и `getTime()` возвращают миллисекунды, поэтому для секунд делим на `1000`."
      },
      {
        "id": "b1-l9-c6",
        "tag": "Web API",
        "front": "Какую важную особенность имеет нумерация месяцев в `new Date(2027, 0, 1)`?",
        "back": "Месяцы нумеруются с нуля: `0` — январь, `11` — декабрь!",
        "options": [
          "Месяцы нумеруются с нуля: `0` — январь, `11` — декабрь!",
          "`0` — декабрь прошлого года",
          "`1` — январь, `12` — декабрь",
          "Месяц передаётся только строкой"
        ],
        "correctIdx": 0,
        "explain": "`new Date(2027, 0, 1)` — это 1 января 2027 года (00:00:00)."
      },
      {
        "id": "b1-l9-c7",
        "tag": "Web API",
        "front": "Что всегда возвращает функция, объявленная с ключевым словом `async`?",
        "back": "`Promise` (обещание)",
        "options": [
          "`Promise` (обещание)",
          "Обычное число",
          "`undefined`",
          "Массив ошибок"
        ],
        "correctIdx": 0,
        "explain": "Даже если внутри написано `return 42;`, `async`-функция вернёт `Promise`, разрешённый значением `42`."
      },
      {
        "id": "b1-l9-c8",
        "tag": "Web API",
        "front": "Где разрешено использовать оператор `await`?",
        "back": "Внутри `async`-функции (или на верхнем уровне ES-модуля)",
        "options": [
          "Внутри `async`-функции (или на верхнем уровне ES-модуля)",
          "В любой обычной функции",
          "Только внутри `setTimeout`",
          "Только в CSS"
        ],
        "correctIdx": 0,
        "explain": "`await` приостанавливает выполнение `async`-функции до завершения `Promise`, не блокируя интерфейс."
      },
      {
        "id": "b1-l9-c9",
        "tag": "Web API",
        "front": "Чем `localStorage` отличается от `sessionStorage`?",
        "back": "`localStorage` хранит данные постоянно после закрытия браузера, а `sessionStorage` очищается при закрытии вкладки",
        "options": [
          "`localStorage` хранит данные постоянно после закрытия браузера, а `sessionStorage` очищается при закрытии вкладки",
          "`sessionStorage` сохраняет объекты без JSON",
          "`localStorage` очищается каждую минуту",
          "Ничем"
        ],
        "correctIdx": 0,
        "explain": "Для корзины, выбранной темы и черновика письма используют именно `localStorage`."
      }
    ],
    "quiz": [
      {
        "q": "Каким методом преобразуют JS-объект в JSON-строку?",
        "options": [
          "JSON.parse()",
          "JSON.stringify()",
          "JSON.encode()"
        ],
        "answer": 1,
        "explanation": "`JSON.stringify(obj)` → строка; `JSON.parse(str)` → обратно в объект."
      },
      {
        "q": "Какое число соответствует декабрю в конструкторе `new Date(year, month, day)`?",
        "options": [
          "12",
          "11",
          "0"
        ],
        "answer": 1,
        "explanation": "Месяцы в JS `Date` индексируются с 0 (январь = 0, декабрь = 11)."
      },
      {
        "q": "Как перехватить отклонённый промис (`rejected`) при использовании `await`?",
        "options": [
          "Обернуть `await` в `try { ... } catch (err) { ... }`",
          "Использовать `if (err)`",
          "Ошибки `await` перехватить нельзя"
        ],
        "answer": 0,
        "explanation": "`try / catch` перехватывает и синхронные ошибки, и отклонённые промисы внутри `async`-функции."
      }
    ]
  }
];

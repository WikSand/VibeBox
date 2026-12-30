export const LESSONS_HTML_2 = [
  // ======================== MODULE 3: ФОРМЫ, A11Y И ПРОЕКТ 1 ========================
  {
    id: 'html-forms-basics',
    moduleId: 'html-forms-a11y',
    num: 11,
    track: 'HTML',
    title: 'Основы HTML-форм: <form>, <label>, <input> и <button>',
    duration: '14 мин',
    xp: 80,
    level: 'Базовый',
    summary:
      'Формы — главный способ получить данные от пользователя: регистрация, вход, поиск, оформление заказа. Изучите связь `<label for>` + `id` и основные типы `<input>`.',
    sources: [
      {
        provider: 'MDN',
        title: 'Forms and buttons in HTML',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_forms',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Forms & Input Types',
        url: 'https://www.w3schools.com/html/html_forms.asp',
      },
    ],
    theory: [
      {
        heading: 'Как устроена форма',
        paragraphs: [
          'Контейнер **`<form action="/submit" method="post">`** объединяет поля ввода. Атрибут `name` у каждого поля определяет **ключ**, под которым данные отправятся на сервер.',
          'Каждое поле обязательно связывайте с **`<label>`**: `for="email"` должен совпадать с `id="email"` у `<input>`. Тогда при клике по подписи фокус автоматически попадает в поле, а скринридер озвучивает название поля!',
        ],
        table: {
          headers: ['Тип input', 'Назначение', 'Пример'],
          rows: [
            ['type="text"', 'Обычная однострочная строка', 'Имя, город'],
            ['type="email"', 'Email с проверкой `@` и спец. клавиатурой', 'user@example.com'],
            ['type="password"', 'Скрывает вводимые символы точками', 'Пароль'],
            ['type="number"', 'Только числа (`min`, `max`, `step`)', 'Возраст, количество'],
            ['type="date"', 'Календарь выбора даты', 'Дата рождения'],
            ['type="checkbox"', 'Флажок (можно выбрать несколько)', 'Согласие с правилами'],
            ['type="radio"', 'Переключатель (один вариант при общем `name`)', 'Способ доставки'],
            ['type="range" / "color"', 'Ползунок / палитра цвета', 'Громкость, тема'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Доступное поле и радиокнопки',
          snippet: `<form>\n  <label for="user-email">Электронная почта</label>\n  <input id="user-email" name="email" type="email" placeholder="you@mail.ru" />\n\n  <label><input type="radio" name="plan" value="free" checked /> Бесплатный</label>\n  <label><input type="radio" name="plan" value="pro" /> Pro</label>\n\n  <button type="submit">Создать аккаунт</button>\n</form>`,
        },
        callout: {
          type: 'warn',
          title: 'Типы кнопок <button>',
          text: 'Внутри `<form>` кнопка `<button>` без атрибута `type` по умолчанию работает как `type="submit"`! Для обычной кнопки всегда явно пишите `type="button"`, для сброса — `type="reset"`.',
        },
      },
    ],
    keyTakeaways: [
      'Всегда связывайте `<label for="id">` с `<input id="id">` (или оборачивайте `<input>` внутрь `<label>`).',
      'Радиокнопки одной группы обязаны иметь **одинаковый `name`**.',
      'Атрибут `name` нужен для отправки данных формы на сервер.',
    ],
    taskIntro:
      'Сверстайте форму регистрации (`<form>`): поля для имени (`text`), почты (`email`) и пароля (`password`), каждое с привязанным `<label>`, группу из 2 радиокнопок `type="radio"` с общим `name`, чекбокс согласия `type="checkbox"` и кнопку `<button type="submit">`.',
    bonusChallenge:
      'Добавьте выбор любимого цвета профиля через `<input type="color">` и ползунок опыта `<input type="range" min="0" max="10">`.',
    defaultTab: 'html',
    starterHtml: `<form class="card">
  <h2>Регистрация в MarkupLab</h2>
  <!-- Добавьте label + input для text, email, password, radio (2 шт), checkbox и button[type=submit] -->
</form>`,
    starterCss: `.card {
  max-width: 400px;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.card h2 { margin: 0 0 6px; font-size: 20px; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input[type="text"], input[type="email"], input[type="password"] {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 11px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
}
.row { display: flex; gap: 14px; align-items: center; }
.row label, .check { font-weight: 400; display: flex; gap: 6px; align-items: center; cursor: pointer; }
button {
  margin-top: 6px;
  padding: 10px 16px;
  background: #0284c7;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}`,
    solutionHtml: `<form class="card">
  <h2>Регистрация в MarkupLab</h2>

  <label for="name">Ваше имя</label>
  <input id="name" name="name" type="text" placeholder="Мария" />

  <label for="email">Email</label>
  <input id="email" name="email" type="email" placeholder="maria@example.com" />

  <label for="pass">Пароль</label>
  <input id="pass" name="password" type="password" placeholder="••••••••" />

  <label>Ваш уровень:</label>
  <div class="row">
    <label><input type="radio" name="level" value="beginner" checked /> Новичок</label>
    <label><input type="radio" name="level" value="middle" /> Есть опыт</label>
  </div>

  <label class="check">
    <input type="checkbox" name="agree" />
    Принимаю правила сервиса
  </label>

  <button type="submit">Зарегистрироваться</button>
</form>`,
    solutionCss: `.card {
  max-width: 400px;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.card h2 { margin: 0 0 6px; font-size: 20px; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input[type="text"], input[type="email"], input[type="password"] {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 11px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
}
.row { display: flex; gap: 14px; align-items: center; }
.row label, .check { font-weight: 400; display: flex; gap: 6px; align-items: center; cursor: pointer; }
button {
  margin-top: 6px;
  padding: 10px 16px;
  background: #0284c7;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}`,
    hints: [
      'Пример пары: `<label for="email">Email</label><input id="email" name="email" type="email">`.',
      'Обе радиокнопки должны иметь одинаковый `name`, например `name="level"`.',
      'Кнопка отправки: `<button type="submit">Зарегистрироваться</button>`.',
    ],
    checks: [
      { id: 'text', label: 'Есть поле ввода имени (input type="text")', type: 'exists', selector: 'form input[type="text"]', hint: 'Добавьте `<input type="text" ...>`.' },
      { id: 'email', label: 'Есть поле email (input type="email")', type: 'exists', selector: 'form input[type="email"]', hint: 'Добавьте `<input type="email" ...>`.' },
      { id: 'pass', label: 'Есть поле пароля (input type="password")', type: 'exists', selector: 'form input[type="password"]', hint: 'Добавьте `<input type="password" ...>`.' },
      { id: 'labels', label: 'Минимум 3 элемента <label> с атрибутом for, совпадающим с id', test: ({ doc }) => {
        const labels = Array.from(doc.querySelectorAll('label[for]'));
        return labels.filter((l) => l.getAttribute('for') && doc.getElementById(l.getAttribute('for'))).length >= 3;
      }, hint: 'Свяжите `text`, `email` и `password` через `<label for="x">` + `id="x"`.' },
      { id: 'radio', label: 'Есть минимум 2 радиокнопки с одинаковым атрибутом name', test: ({ doc }) => {
        const radios = Array.from(doc.querySelectorAll('input[type="radio"][name]'));
        const counts = {};
        radios.forEach((r) => { const n = r.getAttribute('name'); if (n) counts[n] = (counts[n] || 0) + 1; });
        return Object.values(counts).some((c) => c >= 2);
      }, hint: 'Укажите обеим `<input type="radio">` одинаковый `name="level"`.' },
      { id: 'check', label: 'Есть флажок input type="checkbox"', type: 'exists', selector: 'form input[type="checkbox"]', hint: 'Добавьте `<input type="checkbox">`.' },
      { id: 'btn', label: 'Есть кнопка отправки button type="submit"', type: 'exists', selector: 'form button[type="submit"]', hint: 'Добавьте `<button type="submit">Отправить</button>`.' },
    ],
    quiz: [
      {
        q: 'Как сделать так, чтобы из трёх радиокнопок можно было выбрать только ОДНУ?',
        options: [
          'Дать им одинаковый `id`',
          'Дать им одинаковый атрибут `name`',
          'Дать им одинаковый `value`',
          'Обернуть в `<span>`',
        ],
        answer: 1,
        explanation: 'Общий атрибут `name` объединяет `<input type="radio">` в взаимоисключающую группу.',
      },
      {
        q: 'Как атрибут `for` у `<label>` связывается с `<input>`?',
        options: ['Через `class`', 'Через `name`', 'Через `id`', 'Через `type`'],
        answer: 2,
        explanation: '`<label for="my-id">` связывается именно с `<input id="my-id">`.',
      },
      {
        q: 'Какой тип имеет `<button>` внутри формы по умолчанию, если `type` не указан?',
        options: ['button', 'reset', 'submit', 'none'],
        answer: 2,
        explanation: 'По стандарту HTML кнопка внутри `<form>` без `type` отправляет форму (`type="submit"`).',
      },
    ],
  },

  {
    id: 'html-forms-advanced',
    moduleId: 'html-forms-a11y',
    num: 12,
    track: 'HTML',
    title: 'Сложные элементы форм и встроенная HTML5-валидация',
    duration: '13 мин',
    xp: 80,
    level: 'Базовый',
    summary:
      'Изучите выпадающие списки (`<select>`), многострочный текст (`<textarea>`), группировку полей (`<fieldset>` + `<legend>`), а также встроенную проверку данных браузером без единой строчки JavaScript!',
    sources: [
      {
        provider: 'W3Schools',
        title: 'HTML Form Elements & Validation',
        url: 'https://www.w3schools.com/html/html_form_elements.asp',
      },
      {
        provider: 'MDN',
        title: 'Forms and buttons in HTML',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_forms',
      },
    ],
    theory: [
      {
        heading: 'Группировка и расширенные элементы',
        bullets: [
          '**`<fieldset>` и `<legend>`** — логически объединяют связанные поля (например, «Адрес доставки») и задают им заголовок.',
          '**`<select>` и `<option>`** — выпадающий список (можно группировать варианты в `<optgroup label="...">`).',
          '**`<textarea rows="4">`** — многострочное поле (сообщение, отзыв). В отличие от `<input>`, это **парный** тег!',
          '**`<datalist>`** — автодополнение с подсказками для `<input list="id">`.',
        ],
      },
      {
        heading: 'Атрибуты HTML5-валидации',
        table: {
          headers: ['Атрибут', 'Что проверяет', 'Пример'],
          rows: [
            ['required', 'Поле обязательно для заполнения', '<input required>'],
            ['minlength / maxlength', 'Минимальная / максимальная длина строки', 'minlength="6"'],
            ['min / max', 'Диапазон для чисел и дат', 'type="number" min="18" max="99"'],
            ['pattern', 'Регулярное выражение (RegExp)', 'pattern="[0-9]{6}" (индекс)'],
            ['placeholder', 'Подсказка внутри пустого поля', 'placeholder="Введите отзыв..."'],
            ['disabled / readonly', 'Заблокировано / только для чтения', '<button disabled>'],
          ],
        },
        code: {
          lang: 'html',
          title: 'Форма обратной связи с валидацией',
          snippet: `<form>\n  <fieldset>\n    <legend>Обратная связь</legend>\n    <label for="topic">Тема</label>\n    <select id="topic" name="topic" required>\n      <option value="">Выберите тему...</option>\n      <option value="bug">Ошибка</option>\n      <option value="idea">Предложение</option>\n    </select>\n    <label for="msg">Сообщение</label>\n    <textarea id="msg" name="msg" rows="4" minlength="10" required></textarea>\n  </fieldset>\n  <button type="submit">Отправить</button>\n</form>`,
        },
      },
    ],
    keyTakeaways: [
      '`<textarea>` — парный тег (`<textarea></textarea>`), значение пишется между тегами, а не в `value`.',
      'HTML5-валидация (`required`, `minlength`, `min`/`max`, `pattern`) мгновенно работает во всех браузерах (попробуйте нажать «Отправить» в превью!).',
      'Используйте CSS-псевдоклассы `:valid` и `:invalid` для подсветки корректности полей.',
    ],
    taskIntro:
      'Создайте форму обратной связи: сгруппируйте поля в `<fieldset>` с `<legend>`, добавьте обязательное поле имени (`required`, `minlength`), выпадающий список `<select>` (от 3 `<option>`), многострочное `<textarea>` (`required`) и кнопку отправки. Попробуйте нажать кнопку с пустыми полями в превью!',
    bonusChallenge:
      'Добавьте поле возраста `<input type="number" min="12" max="120">` и рамку `input:focus { outline: 2px solid #0284c7; }`.',
    defaultTab: 'html',
    starterHtml: `<form class="feedback">
  <!-- Добавьте fieldset + legend, input (required + minlength), select (3+ option), textarea (required) и button -->
</form>`,
    starterCss: `.feedback { max-width: 440px; }
fieldset {
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f8fafc;
}
legend { font-weight: 700; padding: 0 8px; color: #0f172a; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input, select, textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font: inherit;
  font-size: 14px;
}
button {
  margin-top: 12px;
  padding: 10px 18px;
  background: #10b981;
  color: #fff;
  border: 0;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}`,
    solutionHtml: `<form class="feedback">
  <fieldset>
    <legend>Написать в поддержку</legend>

    <label for="author">Ваше имя</label>
    <input id="author" name="author" type="text" minlength="2" required placeholder="Минимум 2 символа" />

    <label for="topic">Тема обращения</label>
    <select id="topic" name="topic" required>
      <option value="">— Выберите тему —</option>
      <option value="course">Вопрос по курсу</option>
      <option value="tech">Техническая ошибка</option>
      <option value="idea">Идея улучшения</option>
    </select>

    <label for="comment">Сообщение</label>
    <textarea id="comment" name="comment" rows="4" minlength="10" required placeholder="Опишите ваш вопрос..."></textarea>
  </fieldset>
  <button type="submit">Отправить сообщение</button>
</form>`,
    solutionCss: `.feedback { max-width: 440px; }
fieldset {
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f8fafc;
}
legend { font-weight: 700; padding: 0 8px; color: #0f172a; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input, select, textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font: inherit;
  font-size: 14px;
}
button {
  margin-top: 12px;
  padding: 10px 18px;
  background: #10b981;
  color: #fff;
  border: 0;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}`,
    hints: [
      'Поместите `<legend>Заголовок</legend>` первым элементом внутри `<fieldset>`.',
      'Для текстового поля добавьте `required minlength="2"`.',
      'Для `<select>` добавьте минимум 3 `<option value="...">...</option>`.',
    ],
    checks: [
      { id: 'fieldset', label: 'Поля сгруппированы в <fieldset> с заголовком <legend>', type: 'text', selector: 'form fieldset > legend', minLen: 2, hint: 'Добавьте `<fieldset><legend>Заголовок</legend>...</fieldset>`.' },
      { id: 'req-input', label: 'Есть <input> с атрибутами required и minlength', type: 'exists', selector: 'fieldset input[required][minlength]', hint: 'Добавьте `required` и `minlength="2"` на `<input>`.' },
      { id: 'select', label: 'Есть выпадающий список <select> с 3+ вариантами <option>', type: 'count', selector: 'form select option', min: 3, hint: 'Добавьте `<select>` с тремя `<option>`.' },
      { id: 'textarea', label: 'Есть обязательное поле <textarea required>', type: 'exists', selector: 'form textarea[required]', hint: 'Добавьте `<textarea required></textarea>`.' },
      { id: 'submit', label: 'Есть кнопка отправки <button type="submit">', type: 'exists', selector: 'form button[type="submit"]', hint: 'Добавьте `<button type="submit">Отправить</button>`.' },
    ],
    quiz: [
      {
        q: 'Какой тег задаёт заголовок для группы полей `<fieldset>`?',
        options: ['<caption>', '<title>', '<legend>', '<label>'],
        answer: 2,
        explanation: '`<legend>` всегда идёт первым дочерним элементом `<fieldset>`.',
      },
      {
        q: 'Чем `readonly` отличается от `disabled` у поля формы?',
        options: [
          'Ничем',
          'Поле `readonly` отправляется с формой и получает фокус, а `disabled` — нет',
          'Поле `disabled` можно редактировать',
          '`readonly` работает только для кнопок',
        ],
        answer: 1,
        explanation: 'Значения `disabled`-полей браузер полностью исключает при отправке формы.',
      },
      {
        q: 'Какой атрибут проверяет текст поля по регулярному выражению?',
        options: ['regex', 'match', 'pattern', 'validate'],
        answer: 2,
        explanation: 'Атрибут `pattern` принимает регулярное выражение (например, `pattern="[0-9]{6}"`).',
      },
    ],
  },

  {
    id: 'html-accessibility',
    moduleId: 'html-forms-a11y',
    num: 13,
    track: 'HTML',
    title: 'Веб-доступность (A11y), ARIA и навигация с клавиатуры',
    duration: '11 мин',
    xp: 75,
    level: 'Средний',
    summary:
      'Веб-доступность (Accessibility, сокращённо **A11y**) гарантирует, что сайтом сможет пользоваться каждый: люди с плохим зрением, незрячие (скринридеры) и те, кто работает только с клавиатурой (`Tab`).',
    sources: [
      {
        provider: 'W3Schools',
        title: 'HTML Web Accessibility & ARIA',
        url: 'https://www.w3schools.com/html/html_accessibility.asp',
      },
      {
        provider: 'MDN',
        title: 'Structuring content with HTML (Semantics & A11y)',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
      },
    ],
    theory: [
      {
        heading: 'Первое правило ARIA',
        paragraphs: [
          '**Первое правило ARIA от W3C и MDN:** *если существует нативный HTML-элемент с нужным поведением — используйте его вместо `div` + ARIA!* Например, `<button>` уже умеет получать фокус по `Tab` и нажиматься клавишами `Enter` и `Space`, в отличие от `<div onclick="...">`.',
        ],
        table: {
          headers: ['Приём A11y', 'Пример', 'Польза'],
          rows: [
            ['Skip-link', '<a href="#main-content" class="skip">К содержимому</a>', 'Позволяет пропустить длинное меню клавишей Tab'],
            ['aria-label', '<button aria-label="Закрыть окно">✕</button>', 'Даёт текстовое имя кнопке-иконке без текста'],
            ['aria-expanded', '<button aria-expanded="false">Меню</button>', 'Сообщает, открыт ли выпадающий список'],
            ['Ориентиры (Landmarks)', '<header>, <nav>, <main>, <footer>', 'Быстрый переход по зонам страницы'],
            ['Контраст текста', 'Минимум 4.5:1 (WCAG AA)', 'Комфортное чтение на солнце и при слабом зрении'],
          ],
        },
        callout: {
          type: 'a11y',
          title: 'Не убирайте :focus без замены!',
          text: 'Никогда не пишите `outline: none` на кнопках и ссылках без альтернативной подсветки (например, `:focus-visible`). Иначе пользователь клавиатуры перестанет видеть, где находится курсор.',
        },
      },
    ],
    keyTakeaways: [
      'Кнопка = `<button>`, переход на другую страницу = `<a href>`. Не делайте кнопки из `<div>`!',
      'Кнопкам с одними иконками/символами (`✕`, `🔍`) обязательно задавайте `aria-label`.',
      'Помечайте несколько `<nav>` на странице разными `aria-label` (например, «Основное меню» и «Меню в подвале»).',
    ],
    taskIntro:
      'Почините «недоступную» шапку сайта: добавьте skip-link (`href="#main"`), замените `<div class="btn">` на настоящий `<button>` с `aria-label`, подпишите `<nav aria-label="...">`, укажите `alt` на логотипе и свяжите `<main id="main">`.',
    bonusChallenge:
      'Стилизуйте состояние `:focus-visible` в CSS так, чтобы при нажатии `Tab` вокруг элементов появлялась яркая рамка.',
    defaultTab: 'html',
    starterHtml: `<!-- Почините доступность этого фрагмента -->
<header>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Crect width='32' height='32' rx='8' fill='%23f97316'/%3E%3C/svg%3E" width="32" height="32" />
  <nav>
    <a href="#courses">Курсы</a>
    <a href="#about">О нас</a>
  </nav>
  <div class="icon-btn">🔍</div>
</header>

<main>
  <h1>Доступный веб для каждого</h1>
  <p>Попробуйте походить по элементам выше клавишей Tab!</p>
</main>`,
    starterCss: `.skip-link {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 12px;
  color: #0369a1;
}
header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #0f172a;
  color: #fff;
  border-radius: 10px;
}
nav { display: flex; gap: 14px; margin-right: auto; }
nav a { color: #e2e8f0; text-decoration: none; font-weight: 500; }
.icon-btn {
  background: #1e293b;
  color: #fff;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
}
a:focus-visible, button:focus-visible {
  outline: 3px solid #38bdf8;
  outline-offset: 2px;
}`,
    solutionHtml: `<a class="skip-link" href="#main">Перейти к основному содержимому</a>

<header>
  <img
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Crect width='32' height='32' rx='8' fill='%23f97316'/%3E%3C/svg%3E"
    alt="Логотип MarkupLab"
    width="32"
    height="32"
  />
  <nav aria-label="Основная навигация">
    <a href="#courses">Курсы</a>
    <a href="#about">О нас</a>
  </nav>
  <button type="button" class="icon-btn" aria-label="Поиск по сайту">🔍</button>
</header>

<main id="main">
  <h1>Доступный веб для каждого</h1>
  <p>Теперь логотип, меню, поиск и быстрый переход полностью доступны с клавиатуры и скринридеров!</p>
</main>`,
    solutionCss: `.skip-link {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 12px;
  color: #0369a1;
}
header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #0f172a;
  color: #fff;
  border-radius: 10px;
}
nav { display: flex; gap: 14px; margin-right: auto; }
nav a { color: #e2e8f0; text-decoration: none; font-weight: 500; }
.icon-btn {
  background: #1e293b;
  color: #fff;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
}
a:focus-visible, button:focus-visible {
  outline: 3px solid #38bdf8;
  outline-offset: 2px;
}`,
    hints: [
      'Добавьте в самом верху `<a class="skip-link" href="#main">Перейти к содержимому</a>` и `<main id="main">`.',
      'Замените `<div class="icon-btn">🔍</div>` на `<button type="button" class="icon-btn" aria-label="Поиск">🔍</button>`.',
      'Добавьте `aria-label="Основная навигация"` на `<nav>` и `alt="Логотип"` на `<img>`.',
    ],
    checks: [
      { id: 'skip', label: 'Добавлена ссылка быстрого перехода href="#main"', type: 'exists', selector: 'a[href="#main"]', hint: 'Добавьте `<a href="#main">К содержимому</a>`.' },
      { id: 'main-id', label: 'У элемента <main> задан id="main"', type: 'exists', selector: 'main#main', hint: 'Укажите `id="main"` у `<main>`.' },
      { id: 'img-alt', label: 'У логотипа <img> заполнен атрибут alt', type: 'attr', selector: 'header img', attr: 'alt', nonEmpty: true, hint: 'Добавьте `alt="Логотип"`.' },
      { id: 'nav-aria', label: 'У <nav> указан атрибут aria-label', type: 'attr', selector: 'nav', attr: 'aria-label', nonEmpty: true, hint: 'Добавьте `aria-label="Основное меню"`.' },
      { id: 'real-btn', label: 'Кнопка поиска реализована через <button> с aria-label', type: 'attr', selector: 'header button', attr: 'aria-label', nonEmpty: true, hint: 'Замените `<div>` на `<button type="button" aria-label="Поиск">🔍</button>`.' },
    ],
    quiz: [
      {
        q: 'Что обозначает сокращение A11y?',
        options: [
          'Стандарт HTML версии 11',
          'Accessibility (между буквами A и y ровно 11 букв)',
          'Набор из 11 тегов',
          'Уровень контрастности экрана',
        ],
        answer: 1,
        explanation: 'A11y — нумероним от слова Accessibility (a + 11 букв + y).',
      },
      {
        q: 'Что лучше использовать для кнопки открытия меню?',
        options: ['<div onclick="...">', '<span role="button">', '<button type="button">', '<p>'],
        answer: 2,
        explanation: 'Нативный `<button>` из коробки поддерживает фокус, клавиатуру и роль кнопки для скринридеров.',
      },
      {
        q: 'Какой минимальный контраст обычного текста рекомендует стандарт WCAG AA?',
        options: ['1.5:1', '2:1', '4.5:1', '15:1'],
        answer: 2,
        explanation: 'Стандарт WCAG AA требует контрастности минимум 4.5:1 для обычного текста и 3:1 для крупного.',
      },
    ],
  },

  {
    id: 'project-html-resume',
    moduleId: 'html-forms-a11y',
    num: 14,
    track: 'PROJECT',
    title: 'Проект 1: Семантическая страница-резюме (HTML5)',
    duration: '25 мин',
    xp: 150,
    level: 'Проект',
    summary:
      'Большая итоговая практика по всему разделу HTML! Соберите аккуратную, доступную и семантическую страницу-резюме разработчика, объединив заголовки, списки, ссылки, таблицу навыков, `<details>` и форму связи.',
    sources: [
      {
        provider: 'MDN',
        title: 'Challenge: Structuring a page of content',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Structuring_a_page_of_content',
      },
      {
        provider: 'W3Schools',
        title: 'HTML Projects & Summary',
        url: 'https://www.w3schools.com/html/html_summary.asp',
      },
    ],
    theory: [
      {
        heading: 'Техническое задание проекта',
        paragraphs: [
          'CSS-оформление уже частично подготовлено, чтобы вы могли сосредоточиться на **безупречной HTML5-структуре** (но вы можете свободно улучшать стили и под себя!).',
          'Ваше резюме должно включать:',
        ],
        bullets: [
          '**`<header>`** с именем (`<h1>`), должностью (`<p>`), аватаром (`<img>` с `alt` или `<svg>`) и навигацией **`<nav>`** по якорям.',
          '**`<main>`** с тематическими секциями **`<section>`**: «Обо мне», «Навыки» (маркированный список `<ul>`), «Опыт / Образование» (**`<table>`** с `<thead>` и `<tbody>`), «Проекты» (с `<article>` и `<details>`).',
          '**Форма обратной связи (`<form>`)** с полями `email` (`required`), `<textarea>` и кнопкой отправки `<button type="submit">`.',
          '**`<footer>`** с контактной ссылкой `mailto:` и копирайтом.',
        ],
        callout: {
          type: 'tip',
          title: 'Проверьте код через ИИ-наставника!',
          text: 'Когда выполните все пункты, откройте панель ИИ справа и нажмите «Проверить мой код» — получите полноценное code review вашей разметки.',
        },
      },
    ],
    keyTakeaways: [
      'Вы освоили весь базовый инструментарий HTML5: от метаданных до доступных таблиц и форм!',
      'Готовое резюме можно сохранить на компьютер кнопкой **«Экспорт HTML»** в панели превью.',
    ],
    taskIntro:
      'Сверстайте полноценное семантическое резюме по ТЗ. Можно использовать своё имя или вымышленного персонажа.',
    bonusChallenge:
      'Добавьте список языков через `<dl>` (`<dt>` / `<dd>`) и внешнюю ссылку на GitHub с `target="_blank" rel="noopener noreferrer"`.',
    defaultTab: 'html',
    starterHtml: `<div class="resume">
  <!-- 1. <header>: имя <h1>, подзаголовок и <nav> с якорными ссылками -->

  <!-- 2. <main>: секции <section> с id="about", id="skills", id="exp", id="contact" -->
  <!--    - список навыков <ul> (минимум 3 <li>) -->
  <!--    - таблица опыта <table> с <thead> и <tbody> (минимум 2 строки) -->
  <!--    - минимум один <article> (проект) и <details>/<summary> -->
  <!--    - форма связи <form> с input[type="email"][required], textarea и button[type="submit"] -->

  <!-- 3. <footer>: ссылка mailto: и копирайт -->
</div>`,
    starterCss: `.resume { max-width: 720px; margin: 0 auto; color: #1e293b; }
header { background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 14px; }
header h1 { margin: 0 0 4px; font-size: 26px; }
header p { margin: 0 0 12px; color: #94a3b8; }
nav { display: flex; gap: 14px; flex-wrap: wrap; }
nav a { color: #38bdf8; text-decoration: none; font-size: 14px; font-weight: 600; }
section { margin: 22px 0; padding: 18px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
h2 { margin-top: 0; font-size: 18px; color: #0f172a; border-bottom: 2px solid #f97316; display: inline-block; padding-bottom: 3px; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
thead th { background: #e2e8f0; }
article { background: #fff; border: 1px solid #e2e8f0; padding: 12px 14px; border-radius: 8px; margin-bottom: 10px; }
details { margin-top: 8px; font-size: 14px; }
form { display: flex; flex-direction: column; gap: 10px; }
input, textarea { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
button { align-self: flex-start; padding: 9px 18px; background: #f97316; color: #fff; border: 0; border-radius: 8px; font-weight: 600; cursor: pointer; }
footer { text-align: center; font-size: 13px; color: #64748b; padding: 12px; }
footer a { color: #0284c7; }`,
    solutionHtml: `<div class="resume">
  <header>
    <h1>Дмитрий Соколов</h1>
    <p>Junior Frontend-разработчик · HTML5 &amp; CSS3</p>
    <nav aria-label="Разделы резюме">
      <a href="#skills">Навыки</a>
      <a href="#exp">Опыт</a>
      <a href="#projects">Проекты</a>
      <a href="#contact">Связаться</a>
    </nav>
  </header>

  <main>
    <section id="skills">
      <h2>Ключевые навыки</h2>
      <ul>
        <li><strong>HTML5:</strong> семантическая разметка, формы, таблицы, A11y</li>
        <li><strong>CSS3:</strong> Flexbox, Grid, адаптивный дизайн</li>
        <li><strong>Инструменты:</strong> VS Code, DevTools, Git</li>
      </ul>
    </section>

    <section id="exp">
      <h2>Обучение и опыт</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Год</th>
            <th scope="col">Место</th>
            <th scope="col">Роль / направление</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>2026</td>
            <td>MarkupLab AI</td>
            <td>Полный курс HTML5 &amp; CSS3</td>
          </tr>
          <tr>
            <td>2025</td>
            <td>Фриланс</td>
            <td>Вёрстка лендингов и визиток</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section id="projects">
      <h2>Учебные проекты</h2>
      <article>
        <h3>Сайт кофейни «Зерно»</h3>
        <p>Доступная многостраничная вёрстка с меню, таблицей цен и формой бронирования.</p>
        <details>
          <summary>Технические детали</summary>
          <p>Использованы семантические теги HTML5, валидация форм и встроенные SVG-иконки.</p>
        </details>
      </article>
    </section>

    <section id="contact">
      <h2>Связаться со мной</h2>
      <form>
        <label for="sender-email">Ваш Email</label>
        <input id="sender-email" name="email" type="email" required placeholder="hr@company.ru" />
        <label for="sender-msg">Сообщение</label>
        <textarea id="sender-msg" name="message" rows="3" required placeholder="Предложение о сотрудничестве..."></textarea>
        <button type="submit">Отправить</button>
      </form>
    </section>
  </main>

  <footer>
    <p>Почта: <a href="mailto:dmitry@example.ru">dmitry@example.ru</a> · © 2026</p>
  </footer>
</div>`,
    solutionCss: `.resume { max-width: 720px; margin: 0 auto; color: #1e293b; }
header { background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 14px; }
header h1 { margin: 0 0 4px; font-size: 26px; }
header p { margin: 0 0 12px; color: #94a3b8; }
nav { display: flex; gap: 14px; flex-wrap: wrap; }
nav a { color: #38bdf8; text-decoration: none; font-size: 14px; font-weight: 600; }
section { margin: 22px 0; padding: 18px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
h2 { margin-top: 0; font-size: 18px; color: #0f172a; border-bottom: 2px solid #f97316; display: inline-block; padding-bottom: 3px; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
thead th { background: #e2e8f0; }
article { background: #fff; border: 1px solid #e2e8f0; padding: 12px 14px; border-radius: 8px; margin-bottom: 10px; }
details { margin-top: 8px; font-size: 14px; }
form { display: flex; flex-direction: column; gap: 10px; }
input, textarea { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
button { align-self: flex-start; padding: 9px 18px; background: #f97316; color: #fff; border: 0; border-radius: 8px; font-weight: 600; cursor: pointer; }
footer { text-align: center; font-size: 13px; color: #64748b; padding: 12px; }
footer a { color: #0284c7; }`,
    hints: [
      'Двигайтесь по шагам сверху вниз: сначала `<header>` с `<h1>` и `<nav>`, затем `<main>`, затем `<footer>`.',
      'Внутри `<main>` создайте 3–4 `<section>` со своими `<h2>`.',
      'Не забудьте `<thead>`, `<tbody>` в таблице и `required` на email в форме.',
    ],
    checks: [
      { id: 'hdr', label: 'Есть <header> с <h1> и <nav> (минимум 2 якорные ссылки)', test: ({ doc }) => Boolean(doc.querySelector('header h1') && doc.querySelectorAll('header nav a[href^="#"]').length >= 2), hint: 'В `<header>` добавьте `<h1>` и `<nav>` с двумя `<a href="#...">`.' },
      { id: 'sections', label: 'Внутри <main> минимум 3 секции <section>', type: 'count', selector: 'main section', min: 3, hint: 'Разбейте резюме на `<section>` внутри `<main>`.' },
      { id: 'skills', label: 'Есть список навыков <ul> (минимум 3 пункта <li>)', type: 'count', selector: 'main ul li', min: 3, hint: 'Добавьте `<ul>` с тремя `<li>`.' },
      { id: 'table', label: 'Есть таблица <table> с <thead> и минимум 2 строками в <tbody>', test: ({ doc }) => Boolean(doc.querySelector('table thead th') && doc.querySelectorAll('table tbody tr').length >= 2), hint: 'Добавьте `<thead>` и минимум 2 `<tr>` в `<tbody>`.' },
      { id: 'art-det', label: 'Есть карточка <article> и раскрывающийся <details>/<summary>', test: ({ doc }) => Boolean(doc.querySelector('article') && doc.querySelector('details summary')), hint: 'Добавьте `<article>` и `<details><summary>...</summary>...</details>`.' },
      { id: 'form', label: 'Есть форма <form> с input[type="email"][required], textarea и button[type="submit"]', test: ({ doc }) => Boolean(doc.querySelector('form input[type="email"][required]') && doc.querySelector('form textarea') && doc.querySelector('form button[type="submit"]')), hint: 'Проверьте наличие `email` с `required`, `textarea` и `button[type="submit"]`.' },
      { id: 'footer', label: 'Есть <footer> со ссылкой mailto:', type: 'exists', selector: 'footer a[href^="mailto:"]', hint: 'Добавьте `<footer>` с `<a href="mailto:...">`.' },
    ],
    quiz: [
      {
        q: 'Какой тег лучше использовать для обёртки всего уникального содержимого резюме между `<header>` и `<footer>`?',
        options: ['<section>', '<main>', '<aside>', '<summary>'],
        answer: 1,
        explanation: '`<main>` обозначает главный ориентир страницы.',
      },
      {
        q: 'Можно ли вложить `<article>` внутрь `<section>`?',
        options: [
          'Нет, это запрещено',
          'Да, например секция «Проекты» может содержать несколько карточек `<article>`',
          'Только через CSS',
          'Только внутри `<table>`',
        ],
        answer: 1,
        explanation: 'В HTML5 оба варианта валидны: `<section>` может содержать `<article>`, и крупный `<article>` может делиться на `<section>`.',
      },
    ],
  },
];

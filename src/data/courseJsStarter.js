/**
 * Compact built-in second course demonstrating full multi-course support
 * with HTML + CSS + JavaScript runner, live console output & auto-checks.
 */
export const JS_STARTER_COURSE = {
  id: 'js-starter',
  builtIn: true,
  title: 'JavaScript: Быстрый старт',
  shortTitle: 'JavaScript',
  badge: 'JS',
  category: 'Веб-разработка',
  level: 'Начальный',
  accent: '#f59e0b',
  mode: 'web-js',
  codeLang: 'javascript',
  description:
    'Стартовый курс с живой консолью и DOM-превью: переменные, функции, массивы и интерактивный счётчик. Можно дополнять, дублировать или создавать свои курсы по любому языку.',
  sourcesLabel: 'MDN Web Docs · W3Schools',
  modules: [
    {
      id: 'js-mod-1',
      title: '1. Базовый JavaScript и DOM',
      subtitle: 'От переменных и функций до первого интерактивного виджета',
      track: 'JS',
    },
  ],
  lessons: [
    {
      id: 'js-vars-console',
      moduleId: 'js-mod-1',
      num: 1,
      track: 'JS',
      title: 'Переменные let/const и вывод в консоль',
      duration: '8 мин',
      xp: 60,
      level: 'Начальный',
      summary:
        'Разберём, как объявлять переменные в современном JavaScript, чем отличается const от let и как проверять значения через console.log().',
      sources: [
        {
          provider: 'MDN',
          title: 'Grammar and types',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types',
        },
        {
          provider: 'W3Schools',
          title: 'JavaScript Variables',
          url: 'https://www.w3schools.com/js/js_variables.asp',
        },
      ],
      theory: [
        {
          heading: 'const и let вместо устаревшего var',
          paragraphs: [
            'В современном JavaScript (**ES6+**) используют `const` для значений, которые не будут переназначаться, и `let` — для изменяемых переменных. Старый `var` в новом коде стараются не применять.',
          ],
          table: {
            headers: ['Ключевое слово', 'Можно перезаписать?', 'Когда использовать'],
            rows: [
              ['const', 'Нет', 'По умолчанию для большинства значений, массивов и функций'],
              ['let', 'Да', 'Для счётчиков, флагов и переназначаемых данных'],
            ],
          },
          code: {
            lang: 'javascript',
            title: 'Пример объявления и шаблонных строк',
            snippet: `const course = 'JavaScript';\nlet score = 10;\nscore += 5;\nconsole.log(\`Курс: \${course}, очки: \${score}\`);`,
          },
        },
      ],
      keyTakeaways: [
        'Используйте `const` по умолчанию и переходите на `let`, только если значение меняется.',
        'Шаблонные строки в обратных кавычках `` `...` `` позволяют вставлять выражения через `${...}`.',
      ],
      taskIntro:
        'В файле `script.js` создайте константу `userName` со строкой, переменную `level` со значением `1` (затем увеличьте её до `2`) и выведите приветствие в `console.log`.',
      hints: [
        'Объявите `const userName = "Алекс";` и `let level = 1;`.',
        'Увеличьте `level = 2;` и вызовите `console.log(\`Привет, \${userName}! Уровень: \${level}\`);`.',
      ],
      defaultTab: 'js',
      starterHtml: `<div class="card">\n  <h2>Откройте панель «Консоль» ниже</h2>\n  <p>Результаты <code>console.log()</code> появятся прямо в превью.</p>\n</div>`,
      starterCss: `.card { padding: 18px; border-radius: 10px; background: #fefce8; border: 1px solid #fde047; color: #422006; }`,
      starterJs: `// Создайте userName (const), level (let) и выведите их в консоль\n`,
      solutionHtml: `<div class="card">\n  <h2>Откройте панель «Консоль» ниже</h2>\n  <p>Результаты <code>console.log()</code> появятся прямо в превью.</p>\n</div>`,
      solutionCss: `.card { padding: 18px; border-radius: 10px; background: #fefce8; border: 1px solid #fde047; color: #422006; }`,
      solutionJs: `const userName = 'Алекс';\nlet level = 1;\nlevel = 2;\nconsole.log(\`Привет, \${userName}! Уровень: \${level}\`);`,
      checks: [
        { id: 'c1', label: 'Объявлена константа userName через const', type: 'jsRegex', pattern: '\\bconst\\s+userName\\s*=', hint: 'Напишите `const userName = "Имя";`.' },
        { id: 'c2', label: 'Объявлена переменная level через let', type: 'jsRegex', pattern: '\\blet\\s+level\\s*=', hint: 'Напишите `let level = 1;`.' },
        { id: 'c3', label: 'В консоль выведено значение уровня 2', type: 'consoleIncludes', includes: '2', hint: 'Увеличьте `level` до `2` и выведите через `console.log(...)`.' },
      ],
      quiz: [
        {
          q: 'Что произойдёт при попытке выполнить `const x = 5; x = 10;`?',
          options: ['x станет 10', 'Возникнет ошибка TypeError', 'x станет undefined'],
          answer: 1,
          explanation: 'Константы, объявленные через `const`, нельзя переназначать — движок выбросит `TypeError`.',
        },
      ],
    },
    {
      id: 'js-functions',
      moduleId: 'js-mod-1',
      num: 2,
      track: 'JS',
      title: 'Функции и стрелочный синтаксис',
      duration: '10 мин',
      xp: 70,
      level: 'Начальный',
      summary: 'Функции позволяют переиспользовать логику. Освоим обычное объявление function и компактные стрелочные функции =>.',
      sources: [
        { provider: 'MDN', title: 'Functions', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions' },
      ],
      theory: [
        {
          heading: 'Два главных способа написать функцию',
          paragraphs: [
            'Функция принимает **параметры**, выполняет код и возвращает результат с помощью `return`.',
          ],
          code: {
            lang: 'javascript',
            title: 'Обычная и стрелочная функция',
            snippet: `function sum(a, b) {\n  return a + b;\n}\n\nconst double = (n) => n * 2;\nconsole.log(sum(3, 4), double(6));`,
          },
        },
      ],
      keyTakeaways: [
        'Без `return` функция возвращает `undefined`.',
        'Стрелочная функция `(x) => x * 2` автоматически возвращает результат одного выражения.',
      ],
      taskIntro: 'Напишите функцию `calcTotal(price, count)`, которая возвращает `price * count`, и выведите в консоль результат `calcTotal(250, 4)` (должно получиться `1000`).',
      hints: ['`const calcTotal = (price, count) => price * count;`', 'Затем добавьте `console.log(calcTotal(250, 4));`.'],
      defaultTab: 'js',
      starterHtml: `<p>Вычисляем стоимость заказа в консоли JS.</p>`,
      starterCss: `body { font-family: system-ui, sans-serif; color: #0f172a; }`,
      starterJs: `// Напишите функцию calcTotal(price, count)\n`,
      solutionHtml: `<p>Вычисляем стоимость заказа в консоли JS.</p>`,
      solutionCss: `body { font-family: system-ui, sans-serif; color: #0f172a; }`,
      solutionJs: `function calcTotal(price, count) {\n  return price * count;\n}\n\nconsole.log('Итого:', calcTotal(250, 4));`,
      checks: [
        { id: 'f1', label: 'Определена функция calcTotal', type: 'jsRegex', pattern: '(function\\s+calcTotal|(const|let)\\s+calcTotal\\s*=)', hint: 'Создайте `function calcTotal(price, count) { ... }`.' },
        { id: 'f2', label: 'Выведено 1000 в консоль', type: 'consoleIncludes', includes: '1000', hint: 'Вызовите `console.log(calcTotal(250, 4))`.' },
      ],
      quiz: [
        {
          q: 'Что вернёт `const greet = (name) => { "Привет, " + name };`?',
          options: ['Строку приветствия', 'undefined', 'null'],
          answer: 1,
          explanation: 'Если у стрелочной функции стоят фигурные скобки `{}`, обязательно нужно слово `return`.',
        },
      ],
    },
    {
      id: 'js-arrays',
      moduleId: 'js-mod-1',
      num: 3,
      track: 'JS',
      title: 'Массивы: filter и map',
      duration: '10 мин',
      xp: 75,
      level: 'Начальный',
      summary: 'Методы filter и map позволяют обрабатывать списки данных без громоздких циклов for и без изменения исходного массива.',
      sources: [
        { provider: 'MDN', title: 'Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' },
      ],
      theory: [
        {
          heading: 'Трансформация списков',
          bullets: [
            '`filter(fn)` — оставляет только элементы, для которых функция вернула `true`.',
            '`map(fn)` — создаёт новый массив той же длины, преобразуя каждый элемент.',
          ],
          code: {
            lang: 'javascript',
            title: 'Цепочка filter + map',
            snippet: `const nums = [5, 12, 8, 20];\nconst big = nums.filter((n) => n >= 10);\nconst doubled = big.map((n) => n * 2);\nconsole.log(doubled.join(', ')); // 24, 40`,
          },
        },
      ],
      taskIntro: 'Отфильтруйте массив `prices` (оставьте цены `>= 500`), отрендерите их через `map` со скидкой 10% (`p * 0.9`) и выведите в консоль.',
      hints: ['`const result = prices.filter(p => p >= 500).map(p => p * 0.9);`', '`console.log(result.join(", "));`'],
      defaultTab: 'js',
      starterHtml: `<p>Обработка массива цен (смотрите Консоль).</p>`,
      starterCss: ``,
      starterJs: `const prices = [200, 500, 1200, 350, 1000];\n// Используйте filter и map\n`,
      solutionHtml: `<p>Обработка массива цен (смотрите Консоль).</p>`,
      solutionCss: ``,
      solutionJs: `const prices = [200, 500, 1200, 350, 1000];\nconst discounted = prices.filter((p) => p >= 500).map((p) => p * 0.9);\nconsole.log('Со скидкой:', discounted.join(', '));`,
      checks: [
        { id: 'a1', label: 'Использован метод .filter()', type: 'jsRegex', pattern: '\\.filter\\s*\\(' },
        { id: 'a2', label: 'Использован метод .map()', type: 'jsRegex', pattern: '\\.map\\s*\\(' },
        { id: 'a3', label: 'В консоли есть 450 и 1080', type: 'consoleIncludes', includes: '1080' },
      ],
      quiz: [
        {
          q: 'Изменяет ли `arr.map(...)` исходный массив `arr`?',
          options: ['Да, перезаписывает на месте', 'Нет, возвращает новый массив'],
          answer: 1,
          explanation: 'И `map`, и `filter` иммутабельны — они всегда возвращают новый массив.',
        },
      ],
    },
    {
      id: 'js-dom-counter',
      moduleId: 'js-mod-1',
      num: 4,
      track: 'JS',
      title: 'DOM и события: интерактивный счётчик',
      duration: '12 мин',
      xp: 90,
      level: 'Начальный',
      summary: 'Свяжем HTML, CSS и JavaScript: найдём кнопку через querySelector и оживим страницу обработчиком addEventListener.',
      sources: [
        { provider: 'MDN', title: 'Introduction to events', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events' },
      ],
      theory: [
        {
          heading: 'Оживляем HTML-кнопку',
          paragraphs: [
            'С помощью `document.querySelector()` мы получаем ссылку на элемент страницы, а `addEventListener("click", ...)` запускает код при каждом нажатии.',
          ],
          code: {
            lang: 'javascript',
            title: 'Обработчик клика',
            snippet: `const btn = document.querySelector('#inc');\nconst out = document.querySelector('#value');\nlet count = 0;\nbtn.addEventListener('click', () => {\n  count += 1;\n  out.textContent = count;\n});`,
          },
        },
      ],
      taskIntro: 'В `script.js` повесьте обработчик `click` на кнопку `#inc`, чтобы увеличивать счётчик `count` и обновлять `textContent` элемента `#value`. Также добавьте сброс по кнопке `#reset`.',
      hints: [
        'Найдите `#value`, `#inc` и `#reset` через `document.querySelector`.',
        'По клику на `#inc` делайте `count++` и `valueEl.textContent = count;`.',
      ],
      defaultTab: 'js',
      starterHtml: `<div class="counter">\n  <span id="value">0</span>\n  <div class="row">\n    <button id="inc">+1 клик</button>\n    <button id="reset" class="ghost">Сброс</button>\n  </div>\n</div>`,
      starterCss: `.counter { max-width: 280px; margin: 20px auto; text-align: center; padding: 24px; border-radius: 14px; background: #0f172a; color: #fff; }\n#value { display: block; font-size: 48px; font-weight: 800; color: #fbbf24; margin-bottom: 16px; }\n.row { display: flex; gap: 8px; justify-content: center; }\nbutton { padding: 9px 16px; border: 0; border-radius: 8px; background: #f59e0b; color: #111; font-weight: 700; cursor: pointer; }\nbutton.ghost { background: #334155; color: #e2e8f0; }`,
      starterJs: `const valueEl = document.querySelector('#value');\nconst incBtn = document.querySelector('#inc');\nconst resetBtn = document.querySelector('#reset');\nlet count = 0;\n\n// Добавьте addEventListener для incBtn и resetBtn\n`,
      solutionHtml: `<div class="counter">\n  <span id="value">0</span>\n  <div class="row">\n    <button id="inc">+1 клик</button>\n    <button id="reset" class="ghost">Сброс</button>\n  </div>\n</div>`,
      solutionCss: `.counter { max-width: 280px; margin: 20px auto; text-align: center; padding: 24px; border-radius: 14px; background: #0f172a; color: #fff; }\n#value { display: block; font-size: 48px; font-weight: 800; color: #fbbf24; margin-bottom: 16px; }\n.row { display: flex; gap: 8px; justify-content: center; }\nbutton { padding: 9px 16px; border: 0; border-radius: 8px; background: #f59e0b; color: #111; font-weight: 700; cursor: pointer; }\nbutton.ghost { background: #334155; color: #e2e8f0; }`,
      solutionJs: `const valueEl = document.querySelector('#value');\nconst incBtn = document.querySelector('#inc');\nconst resetBtn = document.querySelector('#reset');\nlet count = 0;\n\nincBtn.addEventListener('click', () => {\n  count += 1;\n  valueEl.textContent = count;\n});\n\nresetBtn.addEventListener('click', () => {\n  count = 0;\n  valueEl.textContent = count;\n});`,
      checks: [
        { id: 'd1', label: 'Используется addEventListener("click", ...)', type: 'jsRegex', pattern: 'addEventListener\\s*\\(\\s*[\'"]click[\'"]' },
        { id: 'd2', label: 'Клик по #inc увеличивает значение #value', test: ({ doc }) => { const btn = doc.querySelector('#inc'); const val = doc.querySelector('#value'); if (!btn || !val) return false; btn.click(); btn.click(); return val.textContent.trim() === '2'; }, hint: 'Обновляйте `valueEl.textContent = count` при клике на `#inc`.' },
        { id: 'd3', label: 'Клик по #reset возвращает 0', test: ({ doc }) => { const inc = doc.querySelector('#inc'); const rst = doc.querySelector('#reset'); const val = doc.querySelector('#value'); if (!inc || !rst || !val) return false; inc.click(); rst.click(); return val.textContent.trim() === '0'; }, hint: 'Обнулите `count = 0` и `valueEl.textContent = 0` по клику на `#reset`.' },
      ],
      quiz: [
        {
          q: 'Почему `textContent` безопаснее `innerHTML` для вывода обычного текста?',
          options: ['Он не интерпретирует HTML-теги и защищает от XSS', 'Он всегда работает на 100× медленнее', 'Разницы нет'],
          answer: 0,
          explanation: '`textContent` вставляет чистую строку без парсинга HTML/скриптов.',
        },
      ],
    },
  ],
};

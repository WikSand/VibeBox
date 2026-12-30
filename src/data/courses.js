import { WEB_FULLSTACK_COURSE } from './courseWebFullstack';
import { ENGLISH_CORE_COURSE } from './courseEnglishCore';

export const COURSE_MODES = [
  { id: 'html-css', label: 'HTML + CSS + Превью', desc: 'Вёрстка с живым браузерным превью' },
  { id: 'web-js', label: 'HTML + CSS + JS + Консоль', desc: 'Интерактивный веб с выполнением JavaScript' },
  { id: 'code', label: 'Редактор кода + Тест', desc: 'Python, SQL, JS, 1С, Go или любой язык' },
  { id: 'language', label: 'Иностранный язык (Словарь + Практика)', desc: 'Леммы, озвучка, упражнения и SRS' },
  { id: 'theory', label: 'Только теория + Тест', desc: 'Конспекты, статьи, дизайн, Git' },
];

export const CODE_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', ext: 'js' },
  { id: 'python', label: 'Python', ext: 'py' },
  { id: 'sql', label: 'SQL', ext: 'sql' },
  { id: 'html', label: 'HTML', ext: 'html' },
  { id: 'css', label: 'CSS', ext: 'css' },
  { id: 'plain', label: 'Обычный текст / Код', ext: 'txt' },
];

export const TARGET_LANGUAGES = [
  { id: 'en-US', label: 'Английский (US)' },
  { id: 'en-GB', label: 'Английский (UK)' },
  { id: 'de-DE', label: 'Немецкий' },
  { id: 'es-ES', label: 'Испанский' },
  { id: 'fr-FR', label: 'Французский' },
  { id: 'ja-JP', label: 'Японский' },
];

export function getCourseDomain(course) {
  if (!course) return 'code';
  if (course.domain === 'language' || course.mode === 'language') return 'language';
  return 'code';
}

export const HTML_CSS_COURSE = WEB_FULLSTACK_COURSE;

export const BUILT_IN_COURSES = [WEB_FULLSTACK_COURSE, ENGLISH_CORE_COURSE];

export function normalizeCourse(raw, makeUniqueId = false) {
  const baseId =
    String(raw?.id || `course-${Date.now()}`)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-|-$/g, '') || `course-${Date.now()}`;
  const id = makeUniqueId ? `${baseId}-${Date.now().toString(36)}` : baseId;
  const mode = ['html-css', 'web-js', 'code', 'language', 'theory'].includes(raw?.mode)
    ? raw.mode
    : 'html-css';
  const domain = mode === 'language' || raw?.domain === 'language' ? 'language' : 'code';
  const codeLang = CODE_LANGUAGES.some((l) => l.id === raw?.codeLang) ? raw.codeLang : 'javascript';
  const targetLang = String(raw?.targetLang || 'en-US');

  const modules =
    Array.isArray(raw?.modules) && raw.modules.length > 0
      ? raw.modules.map((m, idx) => ({
          id: String(m.id || `mod-${idx + 1}`),
          title: String(m.title || `Модуль ${idx + 1}`),
          subtitle: String(m.subtitle || ''),
          track: String(m.track || raw?.badge || 'CUSTOM'),
        }))
      : [{ id: 'mod-1', title: '1. Основной модуль', subtitle: '', track: raw?.badge || 'CUSTOM' }];

  const firstModId = modules[0].id;
  const modIdSet = new Set(modules.map((m) => m.id));

  const lessons = (Array.isArray(raw?.lessons) ? raw.lessons : []).map((l, idx) => {
    const lid = String(l.id || `${id}-lesson-${idx + 1}`);
    const checks = Array.isArray(l.checks)
      ? l.checks.map((c, ci) => {
          const copy = {
            id: String(c.id || `chk-${ci + 1}`),
            label: String(c.label || 'Проверка'),
            type: c.type || 'exists',
            hint: c.hint || '',
          };
          if (c.selector) copy.selector = String(c.selector);
          if (c.min !== undefined) copy.min = Number(c.min);
          if (c.minLen !== undefined) copy.minLen = Number(c.minLen);
          if (c.attr) copy.attr = String(c.attr);
          if (c.nonEmpty) copy.nonEmpty = true;
          if (c.equals !== undefined) copy.equals = c.equals;
          if (c.includes !== undefined) copy.includes = String(c.includes);
          if (c.prop) copy.prop = String(c.prop);
          if (c.color) copy.color = String(c.color);
          if (c.oneOf) copy.oneOf = c.oneOf;
          if (c.minPx !== undefined) copy.minPx = Number(c.minPx);
          if (c.maxPx !== undefined) copy.maxPx = Number(c.maxPx);
          if (c.notValue !== undefined) copy.notValue = c.notValue;
          if (c.notDefault !== undefined) copy.notDefault = c.notDefault;
          if (c.includeComments) copy.includeComments = true;
          if (c.regex instanceof RegExp) {
            copy.pattern = c.regex.source;
            copy.flags = c.regex.flags;
          } else if (c.pattern) {
            copy.pattern = String(c.pattern);
            copy.flags = String(c.flags || 'i');
          }
          return copy;
        })
      : [];

    const lemmas = Array.isArray(l.lemmas)
      ? l.lemmas
          .filter((w) => w && (w.lemma || w.word) && (w.translation || w.ru))
          .map((w, wi) => ({
            id: String(w.id || `${lid}-w-${wi + 1}`),
            lemma: String(w.lemma || w.word).trim(),
            translation: String(w.translation || w.ru).trim(),
            ipa: String(w.ipa || '').trim(),
            pos: String(w.pos || 'word').trim(),
            level: String(w.level || l.level || 'A1').toUpperCase(),
            rank: Number(w.rank) || idx * 20 + wi + 1,
            example: String(w.example || '').trim(),
            exampleRu: String(w.exampleRu || '').trim(),
          }))
      : [];

    const exercises = Array.isArray(l.exercises)
      ? l.exercises.map((ex, ei) => ({
          id: String(ex.id || `${lid}-ex-${ei + 1}`),
          type: ['choice', 'build', 'fill'].includes(ex.type) ? ex.type : 'choice',
          prompt: String(ex.prompt || ''),
          audio: ex.audio ? String(ex.audio) : '',
          options: Array.isArray(ex.options) ? ex.options.map(String) : undefined,
          answer: ex.answer,
          target: ex.target ? String(ex.target) : undefined,
          words: Array.isArray(ex.words) ? ex.words.map(String) : undefined,
          sentence: ex.sentence ? String(ex.sentence) : undefined,
          hint: String(ex.hint || ''),
        }))
      : [];

    return {
      id: lid,
      moduleId: modIdSet.has(l.moduleId) ? l.moduleId : firstModId,
      num: idx + 1,
      track: String(l.track || raw?.badge || 'CUSTOM'),
      title: String(l.title || `Урок ${idx + 1}`),
      duration: String(l.duration || '10 мин'),
      xp: Number(l.xp) || 50,
      level: String(l.level || raw?.level || 'Начальный'),
      summary: String(l.summary || ''),
      widget: l.widget || undefined,
      theory: Array.isArray(l.theory) ? l.theory : [],
      theoryMd: typeof l.theoryMd === 'string' ? l.theoryMd : '',
      keyTakeaways: Array.isArray(l.keyTakeaways) ? l.keyTakeaways : [],
      sources: Array.isArray(l.sources) ? l.sources : [],
      taskIntro: String(l.taskIntro || ''),
      bonusChallenge: String(l.bonusChallenge || ''),
      hints: Array.isArray(l.hints) ? l.hints : [],
      defaultTab:
        l.defaultTab ||
        (mode === 'web-js' ? 'js' : mode === 'code' ? 'code' : 'html'),
      starterHtml: String(l.starterHtml ?? ''),
      starterCss: String(l.starterCss ?? ''),
      starterJs: String(l.starterJs ?? ''),
      starterCode: String(l.starterCode ?? ''),
      solutionHtml: String(l.solutionHtml ?? ''),
      solutionCss: String(l.solutionCss ?? ''),
      solutionJs: String(l.solutionJs ?? ''),
      solutionCode: String(l.solutionCode ?? ''),
      theoryOnly: Boolean(l.theoryOnly),
      projectId: l.projectId ? String(l.projectId) : undefined,
      projectTitle: l.projectTitle ? String(l.projectTitle) : undefined,
      projectStep: l.projectStep ? Number(l.projectStep) : undefined,
      projectTotalSteps: l.projectTotalSteps ? Number(l.projectTotalSteps) : undefined,
      continuesFrom: l.continuesFrom ? String(l.continuesFrom) : undefined,
      isProjectFinal: Boolean(l.isProjectFinal),
      projectFilename: l.projectFilename ? String(l.projectFilename) : undefined,
      cards: Array.isArray(l.cards) ? l.cards : [],
      checks,
      lemmas,
      exercises,
      quiz: Array.isArray(l.quiz)
        ? l.quiz.map((q) => ({
            q: String(q.q || ''),
            options: Array.isArray(q.options) ? q.options.map(String) : ['Вариант 1', 'Вариант 2'],
            answer: Math.max(0, Number(q.answer) || 0),
            explanation: String(q.explanation || ''),
          }))
        : [],
    };
  });

  if (lessons.length === 0) {
    lessons.push(createBlankLesson(firstModId, 1, mode, raw?.badge || 'CUSTOM'));
  }

  return {
    id,
    builtIn: false,
    domain,
    title: String(raw?.title || 'Новый курс').trim(),
    shortTitle: String(raw?.shortTitle || raw?.title || 'Новый курс').slice(0, 26).trim(),
    badge: String(raw?.badge || (domain === 'language' ? 'LANG' : 'COURSE'))
      .slice(0, 14)
      .toUpperCase(),
    category: String(raw?.category || (domain === 'language' ? 'Иностранные языки' : 'Мои курсы')).trim(),
    level: String(raw?.level || (domain === 'language' ? 'A1' : 'Начальный')).trim(),
    accent: /^#[0-9a-f]{3,6}$/i.test(raw?.accent || '') ? raw.accent : '#5865f2',
    mode,
    targetLang,
    lemmaGoal: Number(raw?.lemmaGoal) || (domain === 'language' ? 42000 : 0),
    codeLang,
    description: String(raw?.description || '').trim(),
    sourcesLabel: String(raw?.sourcesLabel || 'Пользовательский курс').trim(),
    modules,
    lessons,
  };
}

export function createBlankLesson(moduleId, num = 1, mode = 'html-css', track = 'COURSE') {
  const uid = `l-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const isLang = mode === 'language';
  return {
    id: uid,
    moduleId,
    num,
    track,
    title: `Новый урок ${num}`,
    duration: '10 мин',
    xp: 50,
    level: isLang ? 'A1' : 'Начальный',
    summary: 'Краткое описание того, что вы изучите в этом уроке.',
    theory: [],
    theoryMd: isLang
      ? `## Грамматика и контекст\n\nОпишите здесь правило или тему урока в формате **Markdown**, а список новых слов добавьте на вкладке «Леммы».`
      : `## Основная идея\n\nНапишите здесь теорию в формате **Markdown**: поддерживаются заголовки, списки, \`встроенный код\` и блоки кода.\n\n\`\`\`${mode === 'web-js' ? 'javascript' : 'html'}\n<!-- Пример кода -->\n\`\`\``,
    keyTakeaways: ['Ключевой вывод урока'],
    sources: [],
    taskIntro: isLang
      ? 'Изучите новые леммы и выполните интерактивные упражнения.'
      : 'Опишите практическое задание для закрепления темы.',
    bonusChallenge: '',
    hints: ['Первая подсказка для самопроверки'],
    defaultTab: mode === 'web-js' ? 'js' : mode === 'code' ? 'code' : 'html',
    starterHtml: mode === 'html-css' || mode === 'web-js' ? `<div class="box">\n  <h1>Привет!</h1>\n</div>` : '',
    starterCss: mode === 'html-css' || mode === 'web-js' ? `.box { padding: 20px; }` : '',
    starterJs: mode === 'web-js' ? `console.log('Готово!');` : '',
    starterCode: mode === 'code' ? `# Напишите ваш код здесь\n` : '',
    solutionHtml: mode === 'html-css' || mode === 'web-js' ? `<div class="box">\n  <h1>Готовое решение</h1>\n</div>` : '',
    solutionCss: mode === 'html-css' || mode === 'web-js' ? `.box { padding: 20px; color: #0284c7; }` : '',
    solutionJs: mode === 'web-js' ? `console.log('Решение работает!');` : '',
    solutionCode: mode === 'code' ? `# Эталонное решение\n` : '',
    checks: [],
    lemmas: isLang
      ? [
          {
            id: `${uid}-w1`,
            lemma: 'example',
            translation: 'пример',
            ipa: '/ɪɡˈzɑːmpl/',
            pos: 'noun',
            level: 'A1',
            rank: 1,
            example: 'This is a clear example.',
            exampleRu: 'Это понятный пример.',
          },
        ]
      : [],
    exercises: [],
    quiz: [],
  };
}

export function createBlankCourse(defaultMode = 'code') {
  const modId = `mod-${Date.now().toString(36)}`;
  const isLang = defaultMode === 'language';
  return {
    id: `course-${Date.now().toString(36)}`,
    builtIn: false,
    domain: isLang ? 'language' : 'code',
    title: isLang ? 'Новый языковой курс' : 'Мой новый курс',
    shortTitle: isLang ? 'Языковой курс' : 'Новый курс',
    badge: isLang ? 'LANG' : 'PYTHON',
    category: isLang ? 'Иностранные языки' : 'Программирование',
    level: isLang ? 'A1' : 'Начальный',
    accent: isLang ? '#5865f2' : '#10b981',
    mode: defaultMode,
    targetLang: 'en-US',
    lemmaGoal: isLang ? 42000 : 0,
    codeLang: 'python',
    description: isLang
      ? 'Авторский языковой курс со словарём лемм, озвучкой и практикой.'
      : 'Авторский курс с теорией, практическими задачами и тестами.',
    sourcesLabel: 'Авторский курс',
    modules: [{ id: modId, title: '1. Введение', subtitle: 'Первые шаги', track: isLang ? 'A1' : 'PYTHON' }],
    lessons: [createBlankLesson(modId, 1, defaultMode, isLang ? 'A1' : 'PYTHON')],
  };
}

export function serializeCourseForExport(course) {
  const clean = normalizeCourse(course, false);
  return {
    format: 'vibebox-course-v2',
    exportedAt: new Date().toISOString(),
    ...clean,
  };
}

export function getCourseJsonTemplate() {
  return {
    format: 'vibebox-course-v2',
    id: 'python-basics-sample',
    title: 'Python: Первые шаги',
    badge: 'PYTHON',
    category: 'Программирование',
    level: 'Начальный',
    accent: '#10b981',
    mode: 'code',
    codeLang: 'python',
    description: 'Шаблон курса для импорта в VibeBox.',
    sourcesLabel: 'docs.python.org',
    modules: [
      { id: 'py-1', title: '1. Основы синтаксиса', subtitle: 'print, переменные и условия' },
    ],
    lessons: [
      {
        id: 'py-hello',
        moduleId: 'py-1',
        title: 'Функция print и переменные',
        duration: '8 мин',
        xp: 50,
        summary: 'Научимся выводить текст и хранить данные в переменных.',
        theoryMd:
          '## Вывод в консоль\n\nВ Python для вывода используют `print()`:\n\n```python\nname = "Мир"\nprint(f"Привет, {name}!")\n```',
        keyTakeaways: ['В Python не нужны точки с запятой и ключевые слова let/const.'],
        sources: [{ provider: 'Docs', title: 'Python Tutorial', url: 'https://docs.python.org/3/tutorial/' }],
        taskIntro: 'Создайте переменную `name` и выведите приветствие через `print()`.',
        hints: ['Используйте `name = "Анна"` и `print(name)`.'],
        starterCode: '# Создайте переменную name и вызовите print()\n',
        solutionCode: 'name = "Анна"\nprint(f"Привет, {name}!")\n',
        checks: [
          { id: 'p1', label: 'Создана переменная name', type: 'codeRegex', pattern: '\\bname\\s*=' },
          { id: 'p2', label: 'Вызвана функция print()', type: 'codeRegex', pattern: '\\bprint\\s*\\(' },
        ],
        quiz: [
          {
            q: 'Какой функцией выводят текст в консоль в Python?',
            options: ['console.log()', 'print()', 'echo()'],
            answer: 1,
            explanation: 'В Python стандартный вывод выполняется функцией `print()`.',
          },
        ],
      },
    ],
  };
}

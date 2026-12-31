import type { AiSettings, CourseMode } from '@/types';
import { callGeminiCloud } from './geminiClient';

export async function generateGeminiChallenge({
  settings,
  topic,
  difficulty,
}: {
  settings: AiSettings;
  topic: string;
  difficulty: string;
}) {
  const systemInstruction = `Ты — генератор практических задач по HTML и CSS (по стандартам MDN Web Docs и W3Schools).
Верни СТРОГО валидный JSON-объект без лишнего текста и без markdown-обёртки следующего вида:
{
  "title": "Короткое название задачи на русском",
  "difficulty": "${difficulty}",
  "topic": "${topic}",
  "description": "Понятное описание того, что нужно сверстать (2-4 предложения).",
  "requirements": ["Требование 1", "Требование 2", "Требование 3", "Требование 4"],
  "starterHtml": "Стартовый HTML (фрагмент body)",
  "starterCss": "Стартовый CSS",
  "solutionHtml": "Эталонный HTML",
  "solutionCss": "Эталонный CSS",
  "hint": "Полезная подсказка без раскрытия всего кода"
}`;

  const result = await callGeminiCloud({
    settings,
    systemInstruction,
    messages: [
      {
        role: 'user',
        content: `Создай интересную практическую задачу по теме "${topic}", уровень сложности: "${difficulty}". Используй только чистый HTML5 и CSS3 (без внешних картинок, если нужна графика — используй встроенный SVG или CSS-градиенты).`,
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const raw = (result.text || '').trim().replace(/^```[a-z]*\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || !parsed.title || !parsed.starterHtml) {
    throw new Error('Gemini вернул неожиданный формат задачи. Попробуйте ещё раз.');
  }
  return parsed;
}

export async function generateGeminiCourse({
  settings,
  topic,
  level = 'Начальный',
  lessonCount = 4,
  mode = 'code',
  codeLang = 'python',
}: {
  settings: AiSettings;
  topic: string;
  level?: string;
  lessonCount?: number;
  mode?: CourseMode | string;
  codeLang?: string;
}) {
  const count = Math.max(2, Math.min(8, Number(lessonCount) || 4));
  const checkGuide =
    mode === 'html-css'
      ? 'Для checks используй типы: "exists" (selector), "count" (selector, min), "htmlRegex" (pattern), "cssRegex" (pattern).'
      : mode === 'web-js'
      ? 'Для checks используй типы: "jsRegex" (pattern), "consoleIncludes" (includes), "exists" (selector).'
      : mode === 'code'
      ? 'Для checks используй тип "codeRegex" с полем "pattern" (строка валидного JS RegExp).'
      : mode === 'language'
      ? 'Поле checks оставь [], а для каждого урока обязательно заполни массив "lemmas": [{ "lemma": "...", "translation": "...", "ipa": "/.../", "pos": "verb", "level": "A2", "example": "...", "exampleRu": "..." }] (6-10 слов на урок) и массив "exercises" с типами "choice", "build", "fill".'
      : 'Поле checks оставь пустым массивом [].';

  const systemInstruction = `Ты — методист и автор интерактивных обучающих курсов на русском языке.
Создай полноценный структурированный курс строго в формате JSON без markdown-обёрток.
Формат JSON:
{
  "title": "Название курса",
  "badge": "КОРОТКИЙ ТЕГ (2-8 символов, например PYTHON, SQL, JS, GIT)",
  "category": "Категория (например Программирование, Веб-разработка, Инструменты, Дизайн)",
  "level": "${level}",
  "accent": "#6366f1",
  "mode": "${mode}",
  "codeLang": "${codeLang}",
  "description": "Краткое описание курса (1-2 предложения).",
  "sourcesLabel": "Основные источники / документация",
  "modules": [
    { "id": "mod-1", "title": "1. Название модуля", "subtitle": "Кратко" }
  ],
  "lessons": [
    {
      "id": "lesson-1",
      "moduleId": "mod-1",
      "title": "Название урока",
      "duration": "10 мин",
      "xp": 60,
      "summary": "1-2 предложения о сути урока.",
      "theoryMd": "Подробная понятная теория в Markdown с заголовками ##, списками и примерами кода \`\`\`${codeLang} ... \`\`\`.",
      "keyTakeaways": ["Вывод 1", "Вывод 2"],
      "sources": [{ "provider": "Docs", "title": "Название раздела", "url": "https://..." }],
      "taskIntro": "Чёткое практическое задание.",
      "hints": ["Подсказка 1", "Подсказка 2"],
      "starterHtml": "",
      "starterCss": "",
      "starterJs": "",
      "starterCode": "",
      "solutionHtml": "",
      "solutionCss": "",
      "solutionJs": "",
      "solutionCode": "",
      "checks": [{ "id": "c1", "label": "Что проверяем", "type": "codeRegex", "pattern": "...", "hint": "..." }],
      "quiz": [
        { "q": "Вопрос?", "options": ["Вариант A", "Вариант B", "Вариант C"], "answer": 0, "explanation": "Почему это верно." }
      ]
    }
  ]
}
${checkGuide}
Заполняй именно те поля starter*/solution*, которые соответствуют mode="${mode}" (для "code" — starterCode/solutionCode; для "html-css" — starterHtml/starterCss; для "web-js" — starterHtml/starterCss/starterJs). Все pattern должны быть рабочими регулярными выражениями, которые гарантированно проходят на solution.`;

  const result = await callGeminiCloud({
    settings,
    systemInstruction,
    messages: [
      {
        role: 'user',
        content: `Создай качественный интерактивный курс по теме: "${topic}". Уровень: ${level}. Количество уроков: ${count}. Режим практики: ${mode} (язык редактора: ${codeLang}). Дай хорошую подробную теорию в каждом уроке, по 2–3 проверки и по 2 вопроса в тесте.`,
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const raw = (result.text || '').trim().replace(/^```[a-z]*\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || !parsed.title || !Array.isArray(parsed.lessons) || parsed.lessons.length === 0) {
    throw new Error('Gemini вернул некорректный формат курса. Попробуйте ещё раз.');
  }
  return parsed;
}

export async function generateGeminiLesson({
  settings,
  courseTitle,
  mode = 'code',
  codeLang = 'javascript',
  topic,
  level = 'Начальный',
}: {
  settings: AiSettings;
  courseTitle: string;
  mode?: CourseMode | string;
  codeLang?: string;
  topic: string;
  level?: string;
}) {
  const systemInstruction = `Ты — автор интерактивного урока для курса «${courseTitle}» (режим: ${mode}, язык: ${codeLang}, уровень: ${level}).
Верни СТРОГО валидный JSON одного урока:
{
  "title": "Название урока",
  "duration": "10 мин",
  "xp": 60,
  "summary": "Короткое введение (1-2 предложения).",
  "theoryMd": "Подробная теория в Markdown с ## заголовками, списками и примерами кода.",
  "keyTakeaways": ["Вывод 1", "Вывод 2"],
  "taskIntro": "Практическое задание.",
  "hints": ["Подсказка 1"],
  "starterHtml": "",
  "starterCss": "",
  "starterJs": "",
  "starterCode": "",
  "solutionHtml": "",
  "solutionCss": "",
  "solutionJs": "",
  "solutionCode": "",
  "checks": [],
  "quiz": [{ "q": "Вопрос?", "options": ["A", "B", "C"], "answer": 0, "explanation": "Пояснение." }]
}`;

  const result = await callGeminiCloud({
    settings,
    systemInstruction,
    messages: [{ role: 'user', content: `Напиши урок на тему: "${topic}".` }],
    generationConfig: { responseMimeType: 'application/json' },
  });

  const raw = (result.text || '').trim().replace(/^```[a-z]*\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || !parsed.title) {
    throw new Error('Не удалось разобрать сгенерированный урок.');
  }
  return parsed;
}

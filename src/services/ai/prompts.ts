import type { AiContext, TutorStyle } from '@/types';

export function buildTutorSystemInstruction(
  tutorStyle: TutorStyle = 'friendly',
  context: Partial<AiContext> | null = null
): string {
  const styleDesc =
    {
      friendly:
        'Общайся дружелюбно, понятно и поддерживающе. Объясняй сложные концепции через простые аналогии из жизни, приводи короткие понятные примеры кода.',
      senior:
        'Общайся как опытный Senior Frontend-разработчик на code review: чётко, структурно, обращай внимание на семантику HTML5, доступность (A11y), специфичность CSS и современные стандарты.',
      socratic:
        'Используй сократовский метод: НЕ выдавай сразу полное готовое решение задачи. Давай наводящие вопросы, подсказывай нужный тег или CSS-свойство и подталкивай ученика написать код самостоятельно (пока он прямо не попросит готовое решение).',
    }[tutorStyle] || 'Общайся дружелюбно и понятно.';

  const courseName = context?.courseTitle || 'HTML и CSS';
  let prompt = `Ты — встроенный ИИ-наставник на образовательной ПК-платформе MarkupLab AI.
Текущий курс ученика: «${courseName}».
Всегда отвечай на русском языке (ключевые слова, теги, свойства и синтаксис кода оставляй в оригинальном виде).
Опирайся на актуальную официальную документацию (для веб-технологий — MDN Web Docs и W3Schools).
Форматируй ответ с помощью чистого Markdown: короткие абзацы, списки, блоки кода с указанием языка.
Стиль общения: ${styleDesc}`;

  if (context) {
    prompt += `\n\n--- ТЕКУЩИЙ КОНТЕКСТ УЧЕНИКА ---`;
    if (context.mode) prompt += `\nРежим: ${context.mode}`;
    if (context.courseTitle) prompt += `\nКурс: ${context.courseTitle}`;
    if (context.lessonTitle) prompt += `\nУрок: ${context.lessonTitle}`;
    if (context.lessonGoal) prompt += `\nЦель урока: ${context.lessonGoal}`;
    if (Array.isArray(context.checkResults) && context.checkResults.length > 0) {
      const summary = context.checkResults
        .map((c) => `- [${c.passed ? 'ПРОЙДЕНО' : 'НЕ ПРОЙДЕНО'}] ${c.label}`)
        .join('\n');
      prompt += `\nРезультаты автопроверки:\n${summary}`;
    }
    if (context.html) {
      prompt += `\n\nТекущий HTML:\n\`\`\`html\n${context.html.slice(0, 4000)}\n\`\`\``;
    }
    if (context.css) {
      prompt += `\n\nТекущий CSS:\n\`\`\`css\n${context.css.slice(0, 4000)}\n\`\`\``;
    }
    if (context.js) {
      prompt += `\n\nТекущий JavaScript:\n\`\`\`javascript\n${context.js.slice(0, 4000)}\n\`\`\``;
    }
    if (context.code) {
      const lang = context.codeLang || '';
      prompt += `\n\nТекущий код (${lang || 'code'}):\n\`\`\`${lang}\n${context.code.slice(0, 4000)}\n\`\`\``;
    }
  }
  return prompt;
}

import { LESSONS_HTML_1 } from './lessonsHtml1';
import { LESSONS_HTML_2 } from './lessonsHtml2';
import { LESSONS_CSS_1 } from './lessonsCss1';
import { LESSONS_CSS_2 } from './lessonsCss2';

export const MODULES = [
  {
    id: 'html-basics',
    track: 'HTML',
    title: '1. Основы HTML и текста',
    subtitle: 'Синтаксис, метаданные, заголовки, семантика текста, списки',
  },
  {
    id: 'html-media-sem',
    track: 'HTML',
    title: '2. Ссылки, медиа, таблицы и HTML5',
    subtitle: 'Навигация, картинки, SVG, видео/аудио, таблицы, семантика',
  },
  {
    id: 'html-forms-a11y',
    track: 'HTML',
    title: '3. Формы, доступность и Проект 1',
    subtitle: 'Поля ввода, валидация, A11y / ARIA, итоговое резюме',
  },
  {
    id: 'css-basics',
    track: 'CSS',
    title: '4. Основы CSS, селекторы и каскад',
    subtitle: 'Синтаксис, комбинаторы, псевдоклассы, специфичность',
  },
  {
    id: 'css-box-visual',
    track: 'CSS',
    title: '5. Box Model, цвета и типографика',
    subtitle: 'HEX/RGB/HSL, rem/clamp, блочная модель, градиенты, шрифты',
  },
  {
    id: 'css-layout',
    track: 'CSS',
    title: '6. Позиционирование, Flexbox, Grid',
    subtitle: 'display, position, Flexbox, CSS Grid и витрина карточек',
  },
  {
    id: 'css-modern',
    track: 'CSS',
    title: '7. Адаптивность, переменные, анимации',
    subtitle: '@media, var(), transition, @keyframes и выпускной лендинг',
  },
];

export const ALL_LESSONS = [
  ...LESSONS_HTML_1,
  ...LESSONS_HTML_2,
  ...LESSONS_CSS_1,
  ...LESSONS_CSS_2,
];

export function getLessonById(id) {
  return ALL_LESSONS.find((l) => l.id === id) || ALL_LESSONS[0];
}

export function getLessonsByModule(moduleId) {
  return ALL_LESSONS.filter((l) => l.moduleId === moduleId);
}

export function getNextLesson(currentId) {
  const idx = ALL_LESSONS.findIndex((l) => l.id === currentId);
  if (idx === -1 || idx >= ALL_LESSONS.length - 1) return null;
  return ALL_LESSONS[idx + 1];
}

export function getPrevLesson(currentId) {
  const idx = ALL_LESSONS.findIndex((l) => l.id === currentId);
  if (idx <= 0) return null;
  return ALL_LESSONS[idx - 1];
}

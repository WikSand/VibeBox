/**
 * Unified Full-Stack Web Development Course (HTML5 + CSS3 + JavaScript)
 * 3 Blocks · 9 Modules · 36 Lessons · 3 Progressive Portfolio Projects
 *   Block 1 (1–9):   Full syntax theory + 81 interactive cards + quizzes
 *   Block 2 (10–21): Focused micro-practice blocks with automated DOM/CSS/JS checks
 *   Block 3 (22–36): 3 independent progressive project branches:
 *                    1) «Карточка меня» (4 steps)
 *                    2) «Сайт-маркетплейс» (6 steps)
 *                    3) «Письмо к Деду Морозу» (5 steps)
 */
import { WEB_BLOCK1_MODULES, WEB_BLOCK1_LESSONS } from './courseWebBlock1';
import { WEB_BLOCK2_MODULES, WEB_BLOCK2_LESSONS } from './courseWebBlock2';
import { WEB_PROJ1_MODULE, WEB_PROJ1_LESSONS } from './courseWebProj1';
import { WEB_PROJ2_MODULE, WEB_PROJ2_LESSONS } from './courseWebProj2';
import { WEB_PROJ3_MODULE, WEB_PROJ3_LESSONS } from './courseWebProj3';

export const WEB_FULLSTACK_MODULES = [
  ...WEB_BLOCK1_MODULES,
  ...WEB_BLOCK2_MODULES,
  WEB_PROJ1_MODULE,
  WEB_PROJ2_MODULE,
  WEB_PROJ3_MODULE,
];

export const WEB_FULLSTACK_LESSONS = [
  ...WEB_BLOCK1_LESSONS,
  ...WEB_BLOCK2_LESSONS,
  ...WEB_PROJ1_LESSONS,
  ...WEB_PROJ2_LESSONS,
  ...WEB_PROJ3_LESSONS,
].map((lesson, idx) => ({
  ...lesson,
  num: idx + 1,
}));

export const WEB_FULLSTACK_COURSE = {
  id: 'web-fullstack-core',
  builtIn: true,
  domain: 'code',
  title: 'HTML5 + CSS3 + JavaScript: Полный курс и 3 проекта',
  shortTitle: 'HTML + CSS + JS',
  badge: 'WEB FULL',
  category: 'Веб-разработка',
  level: 'С нуля до 3 проектов',
  accent: '#5865f2',
  mode: 'web-js',
  codeLang: 'javascript',
  description:
    'Единый полный курс веб-разработки: Блок 1 (теория + 81 карточка по всему синтаксису), Блок 2 (12 мини-практик) и Блок 3 (3 сквозных проекта на руки: Карточка меня, Маркетплейс и Письмо Деду Морозу).',
  sourcesLabel: 'MDN Web Docs · W3Schools · VibeBox Core',
  modules: WEB_FULLSTACK_MODULES,
  lessons: WEB_FULLSTACK_LESSONS,
};

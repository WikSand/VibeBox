export type CourseDomain = 'code' | 'language';

export type CourseMode = 'html-css' | 'web-js' | 'code' | 'language' | 'theory';

export type CodeLanguageId = 'javascript' | 'python' | 'sql' | 'html' | 'css' | 'plain';

export type EditorTabId = 'html' | 'css' | 'js' | 'code';

export type CheckType =
  | 'exists'
  | 'count'
  | 'text'
  | 'attr'
  | 'htmlRegex'
  | 'cssRegex'
  | 'jsRegex'
  | 'codeRegex'
  | 'consoleIncludes'
  | 'computed';

export interface CheckContext {
  doc: Document;
  win: Window;
  html: string;
  css: string;
  js: string;
  code: string;
  cleanHtml: string;
  cleanCss: string;
  cleanJs: string;
  logs: string[];
  normalizeColor: (val: string) => string;
}

export interface LessonCheck {
  id: string;
  label: string;
  type?: CheckType | string;
  hint?: string;
  selector?: string;
  min?: number;
  minLen?: number;
  attr?: string;
  nonEmpty?: boolean;
  equals?: string | number | boolean;
  includes?: string;
  prop?: string;
  color?: string;
  oneOf?: Array<string | number>;
  minPx?: number;
  maxPx?: number;
  notValue?: string | number;
  notDefault?: string | string[];
  includeComments?: boolean;
  regex?: RegExp;
  pattern?: string;
  flags?: string;
  test?: (ctx: CheckContext) => boolean;
}

export interface CheckResult {
  id: string;
  label: string;
  passed: boolean;
  hint?: string;
}

export interface LessonSource {
  provider?: string;
  title: string;
  url: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation?: string;
}

export interface LessonCard {
  id: string;
  title?: string;
  tag?: string;
  front?: string;
  back?: string;
  code?: string;
  hint?: string;
  options?: string[];
  correctIdx?: number;
  explain?: string;
  [key: string]: unknown;
}

export interface TheoryBlock {
  type?: string;
  heading?: string;
  title?: string;
  text?: string;
  paragraphs?: string[];
  bullets?: Array<string | Record<string, unknown>>;
  concepts?: Array<Record<string, unknown>>;
  code?: string | { title?: string; lang?: string; content: string };
  table?: { headers?: string[]; rows?: unknown[][] };
  callout?: { type?: string; title?: string; text?: string };
  lang?: string;
  items?: unknown[];
  headers?: string[];
  rows?: unknown[][];
  variant?: string;
  [key: string]: unknown;
}

export interface LemmaRecord {
  id: string;
  lemma: string;
  lemmaLower?: string;
  translation: string;
  translationLower?: string;
  ipa?: string;
  pos?: string;
  level?: string;
  rank?: number;
  example?: string;
  exampleRu?: string;
  source?: string;
  lessonId?: string | null;
}

export interface LanguageExercise {
  id: string;
  type: 'choice' | 'build' | 'fill';
  prompt: string;
  audio?: string;
  options?: string[];
  answer?: string | number;
  target?: string;
  words?: string[];
  sentence?: string;
  hint?: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  num: number;
  track: string;
  title: string;
  duration?: string;
  xp?: number;
  level?: string;
  summary?: string;
  widget?: string;
  theory?: TheoryBlock[];
  theoryMd?: string;
  keyTakeaways?: string[];
  sources?: LessonSource[];
  taskIntro?: string;
  bonusChallenge?: string;
  hints?: string[];
  defaultTab?: EditorTabId;
  starterHtml?: string;
  starterCss?: string;
  starterJs?: string;
  starterCode?: string;
  solutionHtml?: string;
  solutionCss?: string;
  solutionJs?: string;
  solutionCode?: string;
  theoryOnly?: boolean;
  projectId?: string;
  projectTitle?: string;
  projectStep?: number;
  projectTotalSteps?: number;
  continuesFrom?: string;
  isProjectFinal?: boolean;
  projectFilename?: string;
  cards?: LessonCard[];
  checks?: LessonCheck[];
  lemmas?: LemmaRecord[];
  exercises?: LanguageExercise[];
  quiz?: QuizQuestion[];
}

export interface CourseModule {
  id: string;
  title: string;
  subtitle?: string;
  track?: string;
}

export interface Course {
  id: string;
  builtIn: boolean;
  domain: CourseDomain;
  title: string;
  shortTitle?: string;
  badge: string;
  category?: string;
  level?: string;
  accent?: string;
  mode: CourseMode;
  targetLang?: string;
  lemmaGoal?: number;
  codeLang?: CodeLanguageId | string;
  description?: string;
  sourcesLabel?: string;
  modules: CourseModule[];
  lessons: Lesson[];
}

export interface CodeDrill {
  id: string;
  title: string;
  difficulty: string;
  topic: string;
  xp?: number;
  description: string;
  requirements?: string[];
  starterHtml: string;
  starterCss: string;
  solutionHtml?: string;
  solutionCss?: string;
  hint?: string;
  checks: LessonCheck[];
}

export interface SelectorLevel {
  id: string | number;
  num?: number;
  title?: string;
  goal?: string;
  hint?: string;
  html: string;
  targetSelector: string;
  answer?: string;
  explanation?: string;
}

export interface Flashcard {
  id: string;
  category?: string;
  tag?: string;
  front: string;
  back: string;
  code?: string;
}

import type { Course, CourseDomain } from './course';
import type { UiSettings } from './ui';

export interface UserProfile {
  name: string;
  onboardingDone: boolean;
  dailyGoalMin: number;
  preferredDomain: 'code' | 'language' | 'both';
}

export interface QuizScoreEntry {
  best: number;
  total: number;
}

export interface SrsEntry {
  reps: number;
  interval: number;
  ease: number;
  due: number;
  lastReviewed: number | null;
}

export interface LessonCodeBuffer {
  html?: string;
  css?: string;
  js?: string;
  code?: string;
}

export interface DrillCodeBuffer {
  html: string;
  css: string;
}

export interface SavedPlaygroundProject {
  id: string;
  name: string;
  html: string;
  css: string;
  updatedAt?: string;
}

export interface UserProgress {
  activeDomain: CourseDomain;
  activeCourseId: string;
  currentLessonId: string;
  courseLastLesson: Record<string, string>;
  profile: UserProfile;
  completedLessons: string[];
  completedDrills: string[];
  completedSelectors: string[];
  completedFlashcards: string[];
  completedLessonCards: Record<string, string[]>;
  lemmaSrs: Record<string, SrsEntry>;
  activeDates: string[];
  quizScores: Record<string, QuizScoreEntry>;
  lessonCode: Record<string, LessonCodeBuffer>;
  drillCode: Record<string, DrillCodeBuffer>;
  savedProjects: SavedPlaygroundProject[];
  customCourses: Course[];
  uiSettings: UiSettings;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  theme: 'dark' | 'light';
}

export interface LemmaSummary {
  total: number;
  goal: number;
  pctOfGoal: number;
  byLevel: Record<string, number>;
  importedCount: number;
}

export interface ProgressStats {
  activeCourse: Course | null;
  activeCourseDone: number;
  activeCourseTotal: number;
  activeCoursePct: number;
  totalLessonsDone: number;
  totalLessons: number;
  totalLessonsPct: number;
  completedLessonSet: Set<string>;
  completedDrillIds: string[];
  drillsDone: number;
  drillsTotal: number;
  completedSelectorIds: string[];
  selectorsDone: number;
  selectorsTotal: number;
  completedFlashcardIds: string[];
  flashcardsDone: number;
  flashcardsTotal: number;
  lemmasInSrs: number;
  lemmasMastered: number;
  lemmasDue: number;
  validQuizzes: Record<string, QuizScoreEntry>;
  quizCount: number;
  quizBestSum: number;
  quizTotalSum: number;
  quizPct: number;
  streakDays: number;
  xp: number;
  xpBreakdown: {
    lessonsXp: number;
    drillsXp: number;
    selectorsXp: number;
    flashcardsXp: number;
    quizzesXp: number;
    lemmasXp: number;
  };
}

import type { UserProfile, UserProgress } from '@/types';
import { platform } from '@/platform';
import { DEFAULT_UI_SETTINGS } from './theme';
import { computeStreakFromDates, getLevelInfo, sanitizeQuizScores } from './progressStats';

export { getLevelInfo };

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  onboardingDone: false,
  dailyGoalMin: 15,
  preferredDomain: 'both',
};

export const DEFAULT_PROGRESS: UserProgress = {
  activeDomain: 'code',
  activeCourseId: 'web-fullstack-core',
  currentLessonId: 'web-b1-html-core',
  courseLastLesson: {
    'web-fullstack-core': 'web-b1-html-core',
    'english-core': 'en-l1-to-be',
  },
  profile: { ...DEFAULT_PROFILE },
  completedLessons: [],
  completedDrills: [],
  completedSelectors: [],
  completedFlashcards: [],
  completedLessonCards: {},
  lemmaSrs: {},
  activeDates: [],
  quizScores: {},
  lessonCode: {},
  drillCode: {},
  savedProjects: [],
  customCourses: [],
  uiSettings: { ...DEFAULT_UI_SETTINGS },
  xp: 0,
  streakDays: 0,
  lastActiveDate: null,
  theme: 'dark',
};

export async function loadProgress(): Promise<UserProgress> {
  const loaded = await platform.loadProgress();

  const completedLessons = Array.from(
    new Set(Array.isArray(loaded?.completedLessons) ? loaded.completedLessons : [])
  );
  const completedDrills = Array.from(
    new Set(Array.isArray(loaded?.completedDrills) ? loaded.completedDrills : [])
  );
  const completedSelectors = Array.from(
    new Set(Array.isArray(loaded?.completedSelectors) ? loaded.completedSelectors : [])
  );
  const completedFlashcards = Array.from(
    new Set(Array.isArray(loaded?.completedFlashcards) ? loaded.completedFlashcards : [])
  );
  const quizScores = sanitizeQuizScores(loaded?.quizScores as Record<string, unknown>);
  const lemmaSrs =
    loaded?.lemmaSrs && typeof loaded.lemmaSrs === 'object' ? loaded.lemmaSrs : {};

  const hasAnyRealActivity =
    completedLessons.length > 0 ||
    completedDrills.length > 0 ||
    completedSelectors.length > 0 ||
    completedFlashcards.length > 0 ||
    Object.keys(quizScores).length > 0 ||
    Object.keys(lemmaSrs).length > 0;

  let activeDates = Array.isArray(loaded?.activeDates)
    ? loaded.activeDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)))
    : [];
  if (activeDates.length === 0 && hasAnyRealActivity && loaded?.lastActiveDate) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(loaded.lastActiveDate))) {
      activeDates = [loaded.lastActiveDate];
    }
  }

  const rawUi = (loaded?.uiSettings || {}) as Partial<typeof DEFAULT_UI_SETTINGS>;
  const needsV2UiMigration = !rawUi.vibeboxMigratedV2;
  const migratedUi = {
    ...DEFAULT_UI_SETTINGS,
    ...(loaded?.theme === 'light' && !rawUi.themePreset ? { themePreset: 'light' } : {}),
    ...rawUi,
    ...(!rawUi.autoCheckMigratedV2 ? { autoCheck: false, autoCheckMigratedV2: true } : {}),
    ...(needsV2UiMigration
      ? {
          brandName:
            !rawUi.brandName || rawUi.brandName === 'MarkupLab' ? 'VibeBox' : rawUi.brandName,
          themePreset:
            !rawUi.themePreset || rawUi.themePreset === 'slate' ? 'discord' : rawUi.themePreset,
          accentColor:
            !rawUi.accentColor || rawUi.accentColor === '#0ea5e9' ? '#5865f2' : rawUi.accentColor,
          radius: rawUi.radius || 'rounded',
          vibeboxMigratedV2: true,
        }
      : {}),
  };

  const merged: UserProgress = {
    ...DEFAULT_PROGRESS,
    ...(loaded || {}),
    profile: {
      ...DEFAULT_PROFILE,
      ...(loaded?.profile || {}),
    },
    completedLessons,
    completedDrills,
    completedSelectors,
    completedFlashcards,
    completedLessonCards:
      loaded?.completedLessonCards && typeof loaded.completedLessonCards === 'object'
        ? loaded.completedLessonCards
        : {},
    lemmaSrs,
    quizScores,
    activeDates,
    drillCode: loaded?.drillCode && typeof loaded.drillCode === 'object' ? loaded.drillCode : {},
    courseLastLesson: {
      ...DEFAULT_PROGRESS.courseLastLesson,
      ...(loaded?.courseLastLesson || {}),
    },
    customCourses: Array.isArray(loaded?.customCourses) ? loaded.customCourses : [],
    uiSettings: migratedUi,
  };

  if (
    merged.activeCourseId === 'html-css-core' ||
    merged.activeCourseId === 'js-starter'
  ) {
    merged.activeCourseId = 'web-fullstack-core';
    if (!merged.courseLastLesson['web-fullstack-core']) {
      merged.courseLastLesson['web-fullstack-core'] = 'web-b1-html-core';
    }
    merged.currentLessonId = merged.courseLastLesson['web-fullstack-core'];
  }

  const safeXp = Number.isFinite(Number(merged.xp)) ? Number(merged.xp) : 0;
  const streakDays = computeStreakFromDates(activeDates);
  return { ...merged, xp: safeXp, streakDays };
}

export function saveProgress(data: UserProgress): void {
  platform.saveProgress(data).catch(() => {});
}

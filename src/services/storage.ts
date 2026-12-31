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

function isPlainObject(v: unknown): v is Record<string, any> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

export function isValidProgressBackup(raw: unknown): raw is Partial<UserProgress> {
  if (!isPlainObject(raw)) return false;
  // Reject course JSONs accidentally imported as progress backups
  if (Array.isArray((raw as Record<string, unknown>).lessons) && (raw as Record<string, unknown>).completedLessons === undefined) {
    return false;
  }
  const hasKnownKey =
    'completedLessons' in raw ||
    'completedDrills' in raw ||
    'lessonCode' in raw ||
    'uiSettings' in raw ||
    'activeCourseId' in raw ||
    'xp' in raw ||
    'lemmaSrs' in raw ||
    'customCourses' in raw;
  return hasKnownKey;
}

export function sanitizeProgress(raw: unknown): UserProgress {
  const loaded = isPlainObject(raw) ? (raw as Partial<UserProgress>) : {};

  const completedLessons = Array.from(
    new Set(Array.isArray(loaded.completedLessons) ? loaded.completedLessons.filter(Boolean).map(String) : [])
  );
  const completedDrills = Array.from(
    new Set(Array.isArray(loaded.completedDrills) ? loaded.completedDrills.filter(Boolean).map(String) : [])
  );
  const completedSelectors = Array.from(
    new Set(
      Array.isArray(loaded.completedSelectors)
        ? loaded.completedSelectors.filter((x) => x !== null && x !== undefined && x !== '')
        : []
    )
  ) as string[];
  const completedFlashcards = Array.from(
    new Set(Array.isArray(loaded.completedFlashcards) ? loaded.completedFlashcards.filter(Boolean).map(String) : [])
  );
  const quizScores = sanitizeQuizScores(
    isPlainObject(loaded.quizScores) ? (loaded.quizScores as Record<string, unknown>) : {}
  );
  const lemmaSrs = isPlainObject(loaded.lemmaSrs) ? loaded.lemmaSrs : {};

  const hasAnyRealActivity =
    completedLessons.length > 0 ||
    completedDrills.length > 0 ||
    completedSelectors.length > 0 ||
    completedFlashcards.length > 0 ||
    Object.keys(quizScores).length > 0 ||
    Object.keys(lemmaSrs).length > 0;

  let activeDates = Array.isArray(loaded.activeDates)
    ? loaded.activeDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)))
    : [];
  if (activeDates.length === 0 && hasAnyRealActivity && loaded.lastActiveDate) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(loaded.lastActiveDate))) {
      activeDates = [loaded.lastActiveDate];
    }
  }

  const rawUi = (isPlainObject(loaded.uiSettings) ? loaded.uiSettings : {}) as Partial<
    typeof DEFAULT_UI_SETTINGS
  >;
  const needsV2UiMigration = !rawUi.vibeboxMigratedV2;
  const migratedUi = {
    ...DEFAULT_UI_SETTINGS,
    ...(loaded.theme === 'light' && !rawUi.themePreset ? { themePreset: 'light' } : {}),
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
    ...loaded,
    activeDomain: loaded.activeDomain === 'language' ? 'language' : 'code',
    profile: {
      ...DEFAULT_PROFILE,
      ...(isPlainObject(loaded.profile) ? loaded.profile : {}),
    },
    completedLessons,
    completedDrills,
    completedSelectors,
    completedFlashcards,
    completedLessonCards: isPlainObject(loaded.completedLessonCards)
      ? loaded.completedLessonCards
      : {},
    lemmaSrs,
    quizScores,
    activeDates,
    lessonCode: isPlainObject(loaded.lessonCode) ? loaded.lessonCode : {},
    drillCode: isPlainObject(loaded.drillCode) ? loaded.drillCode : {},
    savedProjects: Array.isArray(loaded.savedProjects) ? loaded.savedProjects : [],
    courseLastLesson: {
      ...DEFAULT_PROGRESS.courseLastLesson,
      ...(isPlainObject(loaded.courseLastLesson) ? loaded.courseLastLesson : {}),
    },
    customCourses: Array.isArray(loaded.customCourses) ? loaded.customCourses : [],
    uiSettings: migratedUi,
    theme: loaded.theme === 'light' ? 'light' : 'dark',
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

export async function loadProgress(): Promise<UserProgress> {
  const loaded = await platform.loadProgress();
  return sanitizeProgress(loaded);
}

export function saveProgress(data: UserProgress): void {
  platform.saveProgress(data).catch(() => {});
}

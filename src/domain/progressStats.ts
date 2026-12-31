import type {
  CodeDrill,
  Course,
  Flashcard,
  ProgressStats,
  QuizScoreEntry,
  SelectorLevel,
  UserProgress,
} from '@/types';
import { isSrsDue, isSrsMastered } from './srs';

export const SELECTOR_XP = 25;
export const FLASHCARD_XP = 15;
export const QUIZ_POINT_XP = 10;
export const LEMMA_MASTERED_XP = 5;

export interface PracticeCatalog {
  drills: CodeDrill[];
  selectors: SelectorLevel[];
  flashcards: Flashcard[];
}

export function getLocalDateStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(str: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function recordActivityDate(prevDates: string[] = [], todayStr: string = getLocalDateStr()): string[] {
  const clean = Array.isArray(prevDates)
    ? prevDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)))
    : [];
  if (clean.includes(todayStr)) return clean;
  return [...clean, todayStr].sort();
}

export function computeStreakFromDates(
  activeDates: string[] = [],
  todayStr: string = getLocalDateStr()
): number {
  if (!Array.isArray(activeDates) || activeDates.length === 0) return 0;
  const unique = Array.from(
    new Set(activeDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d))))
  )
    .filter((d) => String(d) <= todayStr)
    .sort();
  if (unique.length === 0) return 0;

  const today = parseLocalDate(todayStr);
  const latest = parseLocalDate(unique[unique.length - 1]);
  if (!today || !latest) return 0;

  const diffFromToday = Math.round((today.getTime() - latest.getTime()) / 86400000);
  if (diffFromToday > 1 || diffFromToday < 0) return 0;

  let streak = 1;
  let cursor = latest;
  for (let i = unique.length - 2; i >= 0; i--) {
    const prev = parseLocalDate(unique[i]);
    if (!prev) continue;
    const gap = Math.round((cursor.getTime() - prev.getTime()) / 86400000);
    if (gap === 1) {
      streak += 1;
      cursor = prev;
    } else if (gap > 1) {
      break;
    }
  }
  return streak;
}

export function sanitizeQuizScores(rawScores: Record<string, unknown> = {}): Record<string, QuizScoreEntry> {
  const clean: Record<string, QuizScoreEntry> = {};
  if (!rawScores || typeof rawScores !== 'object') return clean;
  Object.entries(rawScores).forEach(([lessonId, entry]) => {
    if (!entry || typeof entry !== 'object') return;
    const rec = entry as Record<string, unknown>;
    const total = Number(rec.total);
    const best = Number(rec.best);
    if (!Number.isFinite(total) || total <= 0) return;
    if (!Number.isFinite(best) || best < 0) return;
    clean[lessonId] = {
      best: Math.min(total, Math.max(0, Math.round(best))),
      total: Math.round(total),
    };
  });
  return clean;
}

export function computeProgressStats(
  progress: Partial<UserProgress> = {},
  courses: Course[] = [],
  activeCourseId: string | null = null,
  catalog: PracticeCatalog = { drills: [], selectors: [], flashcards: [] },
  now: number = Date.now()
): ProgressStats {
  const allLessons = courses.flatMap((c) => (c.lessons || []).map((l) => ({ ...l, courseId: c.id })));
  const lessonMap = new Map(allLessons.map((l) => [l.id, l]));

  const completedLessonIds = Array.from(
    new Set((progress.completedLessons || []).filter((id) => lessonMap.has(id)))
  );
  const completedLessonSet = new Set(completedLessonIds);

  const activeCourse =
    courses.find((c) => c.id === (activeCourseId || progress.activeCourseId)) || courses[0] || null;
  const activeLessons = activeCourse?.lessons || [];
  const activeCourseDone = activeLessons.filter((l) => completedLessonSet.has(l.id)).length;
  const activeCourseTotal = activeLessons.length;
  const activeCoursePct =
    activeCourseTotal > 0 ? Math.round((activeCourseDone / activeCourseTotal) * 100) : 0;

  const totalLessonsDone = completedLessonIds.length;
  const totalLessons = allLessons.length;
  const totalLessonsPct =
    totalLessons > 0 ? Math.round((totalLessonsDone / totalLessons) * 100) : 0;

  const drillMap = new Map(catalog.drills.map((d) => [d.id, d]));
  const completedDrillIds = Array.from(
    new Set((progress.completedDrills || []).filter((id) => drillMap.has(id)))
  );

  const selectorIdSet = new Set(catalog.selectors.map((s) => String(s.id)));
  const completedSelectorIds = Array.from(
    new Set(
      (progress.completedSelectors || [])
        .map((id) => String(id))
        .filter((id) => selectorIdSet.has(id))
    )
  );

  const flashcardIdSet = new Set(catalog.flashcards.map((f) => f.id));
  const completedFlashcardIds = Array.from(
    new Set((progress.completedFlashcards || []).filter((id) => flashcardIdSet.has(id)))
  );

  const validQuizzes = sanitizeQuizScores(progress.quizScores as Record<string, unknown>);
  const quizEntries = Object.entries(validQuizzes).filter(([id]) => lessonMap.has(id));
  const quizBestSum = quizEntries.reduce((sum, [, q]) => sum + q.best, 0);
  const quizTotalSum = quizEntries.reduce((sum, [, q]) => sum + q.total, 0);
  const quizPct = quizTotalSum > 0 ? Math.round((quizBestSum / quizTotalSum) * 100) : 0;

  const srsEntries = Object.values(progress.lemmaSrs || {});
  const lemmasInSrs = srsEntries.length;
  const lemmasMastered = srsEntries.filter((e) => isSrsMastered(e)).length;
  const lemmasDue = srsEntries.filter((e) => isSrsDue(e, now)).length;

  const lessonsXp = completedLessonIds.reduce(
    (sum, id) => sum + (Number(lessonMap.get(id)?.xp) || 50),
    0
  );
  const drillsXp = completedDrillIds.reduce(
    (sum, id) => sum + (Number(drillMap.get(id)?.xp) || 40),
    0
  );
  const selectorsXp = completedSelectorIds.length * SELECTOR_XP;
  const flashcardsXp = completedFlashcardIds.length * FLASHCARD_XP;
  const quizzesXp = quizBestSum * QUIZ_POINT_XP;
  const lemmasXp = lemmasMastered * LEMMA_MASTERED_XP;
  const totalXp = lessonsXp + drillsXp + selectorsXp + flashcardsXp + quizzesXp + lemmasXp;

  const streakDays = computeStreakFromDates(progress.activeDates || [], getLocalDateStr(new Date(now)));

  return {
    activeCourse,
    activeCourseDone,
    activeCourseTotal,
    activeCoursePct,
    totalLessonsDone,
    totalLessons,
    totalLessonsPct,
    completedLessonSet,
    completedDrillIds,
    drillsDone: completedDrillIds.length,
    drillsTotal: catalog.drills.length,
    completedSelectorIds,
    selectorsDone: completedSelectorIds.length,
    selectorsTotal: catalog.selectors.length,
    completedFlashcardIds,
    flashcardsDone: completedFlashcardIds.length,
    flashcardsTotal: catalog.flashcards.length,
    lemmasInSrs,
    lemmasMastered,
    lemmasDue,
    validQuizzes,
    quizCount: quizEntries.length,
    quizBestSum,
    quizTotalSum,
    quizPct,
    streakDays,
    xp: totalXp,
    xpBreakdown: {
      lessonsXp,
      drillsXp,
      selectorsXp,
      flashcardsXp,
      quizzesXp,
      lemmasXp,
    },
  };
}

export interface LevelInfo {
  level: number;
  name: string;
  min: number;
  next: { level: number; name: string; min: number } | null;
  pct: number;
}

export function getLevelInfo(rawXp: number = 0): LevelInfo {
  const xp = Number.isFinite(rawXp) && rawXp > 0 ? rawXp : 0;
  const levels = [
    { level: 1, name: 'Новичок', min: 0 },
    { level: 2, name: 'Практикант', min: 250 },
    { level: 3, name: 'Уверенный автор', min: 600 },
    { level: 4, name: 'Разработчик', min: 1050 },
    { level: 5, name: 'Инженер', min: 1650 },
    { level: 6, name: 'Pro Maker', min: 2400 },
    { level: 7, name: 'Полиглот-инженер', min: 4000 },
  ];
  let current = levels[0];
  let next: { level: number; name: string; min: number } | null = levels[1];
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].min) {
      current = levels[i];
      next = levels[i + 1] || null;
    }
  }
  const pct = next
    ? Math.max(0, Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100)))
    : 100;
  return { ...current, next, pct };
}

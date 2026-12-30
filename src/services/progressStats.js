import { CODE_DRILLS, SELECTOR_LEVELS, FLASHCARDS } from '../data/drills';
import { isSrsDue, isSrsMastered } from './srs';

export const SELECTOR_XP = 25;
export const FLASHCARD_XP = 15;
export const QUIZ_POINT_XP = 10;
export const LEMMA_MASTERED_XP = 5;

export function getLocalDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function recordActivityDate(prevDates = []) {
  const today = getLocalDateStr();
  const clean = Array.isArray(prevDates)
    ? prevDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)))
    : [];
  if (clean.includes(today)) return clean;
  return [...clean, today].sort();
}

export function computeStreakFromDates(activeDates = []) {
  if (!Array.isArray(activeDates) || activeDates.length === 0) return 0;
  const unique = Array.from(
    new Set(activeDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d))))
  ).sort();
  if (unique.length === 0) return 0;

  const today = parseLocalDate(getLocalDateStr());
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

export function sanitizeQuizScores(rawScores = {}) {
  const clean = {};
  if (!rawScores || typeof rawScores !== 'object') return clean;
  Object.entries(rawScores).forEach(([lessonId, entry]) => {
    if (!entry || typeof entry !== 'object') return;
    const total = Number(entry.total);
    const best = Number(entry.best);
    if (!Number.isFinite(total) || total <= 0) return;
    if (!Number.isFinite(best) || best < 0) return;
    clean[lessonId] = {
      best: Math.min(total, Math.max(0, Math.round(best))),
      total: Math.round(total),
    };
  });
  return clean;
}

export function computeProgressStats(progress = {}, courses = [], activeCourseId = null) {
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

  const drillMap = new Map(CODE_DRILLS.map((d) => [d.id, d]));
  const completedDrillIds = Array.from(
    new Set((progress.completedDrills || []).filter((id) => drillMap.has(id)))
  );

  const selectorIdSet = new Set(SELECTOR_LEVELS.map((s) => s.id));
  const completedSelectorIds = Array.from(
    new Set((progress.completedSelectors || []).filter((id) => selectorIdSet.has(id)))
  );

  const flashcardIdSet = new Set(FLASHCARDS.map((f) => f.id));
  const completedFlashcardIds = Array.from(
    new Set((progress.completedFlashcards || []).filter((id) => flashcardIdSet.has(id)))
  );

  const validQuizzes = sanitizeQuizScores(progress.quizScores);
  const quizEntries = Object.entries(validQuizzes).filter(([id]) => lessonMap.has(id));
  const quizBestSum = quizEntries.reduce((sum, [, q]) => sum + q.best, 0);
  const quizTotalSum = quizEntries.reduce((sum, [, q]) => sum + q.total, 0);
  const quizPct = quizTotalSum > 0 ? Math.round((quizBestSum / quizTotalSum) * 100) : 0;

  const srsEntries = Object.values(progress.lemmaSrs || {});
  const now = Date.now();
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

  const streakDays = computeStreakFromDates(progress.activeDates || []);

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
    drillsTotal: CODE_DRILLS.length,
    completedSelectorIds,
    selectorsDone: completedSelectorIds.length,
    selectorsTotal: SELECTOR_LEVELS.length,
    completedFlashcardIds,
    flashcardsDone: completedFlashcardIds.length,
    flashcardsTotal: FLASHCARDS.length,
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

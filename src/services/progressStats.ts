import type { CodeDrill, Course, Flashcard, ProgressStats, SelectorLevel, UserProgress } from '@/types';
import { CODE_DRILLS, SELECTOR_LEVELS, FLASHCARDS } from '@/content/drills';
import {
  SELECTOR_XP,
  FLASHCARD_XP,
  QUIZ_POINT_XP,
  LEMMA_MASTERED_XP,
  getLocalDateStr,
  recordActivityDate,
  computeStreakFromDates,
  sanitizeQuizScores,
  getLevelInfo,
  computeProgressStats as computeDomainStats,
} from '@/domain/progressStats';

export {
  SELECTOR_XP,
  FLASHCARD_XP,
  QUIZ_POINT_XP,
  LEMMA_MASTERED_XP,
  getLocalDateStr,
  recordActivityDate,
  computeStreakFromDates,
  sanitizeQuizScores,
  getLevelInfo,
};

const PRACTICE_CATALOG = {
  drills: CODE_DRILLS as unknown as CodeDrill[],
  selectors: SELECTOR_LEVELS as unknown as SelectorLevel[],
  flashcards: FLASHCARDS as unknown as Flashcard[],
};

export function computeProgressStats(
  progress: Partial<UserProgress> = {},
  courses: Course[] = [],
  activeCourseId: string | null = null
): ProgressStats {
  return computeDomainStats(progress, courses, activeCourseId, PRACTICE_CATALOG);
}

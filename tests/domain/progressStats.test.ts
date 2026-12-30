import { describe, it, expect } from 'vitest';
import {
  computeProgressStats,
  computeStreakFromDates,
  getLevelInfo,
  recordActivityDate,
  sanitizeQuizScores,
  SELECTOR_XP,
  FLASHCARD_XP,
  QUIZ_POINT_XP,
  LEMMA_MASTERED_XP,
} from '@/domain/progressStats';
import type { Course } from '@/types';

describe('domain/progressStats', () => {
  it('computes streak from consecutive dates up to today or yesterday', () => {
    expect(computeStreakFromDates(['2026-12-28', '2026-12-29', '2026-12-30'], '2026-12-30')).toBe(3);
    expect(computeStreakFromDates(['2026-12-28', '2026-12-29'], '2026-12-30')).toBe(2);
    expect(computeStreakFromDates(['2026-12-20', '2026-12-21'], '2026-12-30')).toBe(0);
    expect(recordActivityDate(['2026-12-29'], '2026-12-30')).toEqual(['2026-12-29', '2026-12-30']);
  });

  it('sanitizes malformed quiz scores and clamps best <= total', () => {
    expect(
      sanitizeQuizScores({
        l1: { best: 10, total: 3 },
        l2: { best: -1, total: 3 },
        l3: { best: 2, total: 0 },
      })
    ).toEqual({
      l1: { best: 3, total: 3 },
    });
  });

  it('computes XP breakdown and completion counts accurately', () => {
    const courses: Course[] = [
      {
        id: 'c1',
        builtIn: true,
        domain: 'code',
        title: 'Web',
        badge: 'WEB',
        mode: 'html-css',
        modules: [{ id: 'm1', title: 'Mod 1' }],
        lessons: [
          { id: 'l1', moduleId: 'm1', num: 1, track: 'HTML', title: 'L1', xp: 80 },
          { id: 'l2', moduleId: 'm1', num: 2, track: 'HTML', title: 'L2', xp: 50 },
        ],
      },
    ];
    const catalog = {
      drills: [{ id: 'd1', title: 'D1', difficulty: 'Easy', topic: 'CSS', xp: 40, description: '', starterHtml: '', starterCss: '', checks: [] }],
      selectors: [{ id: 's1', title: 'S1', html: '', targetSelector: 'div' }],
      flashcards: [{ id: 'f1', front: 'a', back: 'b' }],
    };

    const stats = computeProgressStats(
      {
        activeCourseId: 'c1',
        completedLessons: ['l1', 'nonexistent'],
        completedDrills: ['d1'],
        completedSelectors: ['s1'],
        completedFlashcards: ['f1'],
        quizScores: { l1: { best: 2, total: 3 } },
        lemmaSrs: {
          w1: { reps: 2, interval: 4, ease: 2.5, due: 0, lastReviewed: 1 },
        },
      },
      courses,
      'c1',
      catalog,
      100
    );

    expect(stats.activeCourseDone).toBe(1);
    expect(stats.activeCourseTotal).toBe(2);
    expect(stats.activeCoursePct).toBe(50);
    expect(stats.xp).toBe(
      80 + 40 + SELECTOR_XP + FLASHCARD_XP + 2 * QUIZ_POINT_XP + LEMMA_MASTERED_XP
    );
    expect(getLevelInfo(0).level).toBe(1);
    expect(getLevelInfo(650).level).toBe(3);
  });
});

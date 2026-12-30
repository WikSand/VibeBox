import { describe, it, expect } from 'vitest';
import { scheduleSrsReview, isSrsDue, isSrsMastered, formatSrsInterval } from '@/domain/srs';

describe('domain/srs SM-2 scheduler', () => {
  const NOW = 1_700_000_000_000;

  it('resets reps and schedules 10-minute retry when quality is 0 (Again)', () => {
    const res = scheduleSrsReview({ reps: 3, interval: 10, ease: 2.5 }, 0, NOW);
    expect(res.reps).toBe(0);
    expect(res.interval).toBe(0);
    expect(res.ease).toBe(2.3);
    expect(res.due).toBe(NOW + 10 * 60 * 1000);
  });

  it('advances intervals on Good (2) and Easy (3) reviews until mastered', () => {
    const r1 = scheduleSrsReview(null, 2, NOW);
    expect(r1.reps).toBe(1);
    expect(r1.interval).toBe(1);
    expect(isSrsMastered(r1)).toBe(false);

    const r2 = scheduleSrsReview(r1, 2, NOW);
    expect(r2.reps).toBe(2);
    expect(r2.interval).toBe(4);
    expect(isSrsMastered(r2)).toBe(true);

    const easy = scheduleSrsReview(null, 3, NOW);
    expect(easy.interval).toBe(4);
    expect(easy.ease).toBe(2.62);
  });

  it('evaluates due state and formats intervals in Russian', () => {
    expect(isSrsDue({ due: NOW - 1 }, NOW)).toBe(true);
    expect(isSrsDue({ due: NOW + 1000 }, NOW)).toBe(false);
    expect(formatSrsInterval(0)).toBe('10 мин');
    expect(formatSrsInterval(1)).toBe('1 дн.');
    expect(formatSrsInterval(7)).toBe('7 дн.');
    expect(formatSrsInterval(60)).toBe('2 мес.');
  });
});

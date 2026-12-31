import type { SrsEntry } from '@/types';

const DAY_MS = 86400000;

export type SrsQuality = 0 | 1 | 2 | 3;

/**
 * Computes next SM-2 review schedule for a lemma.
 * quality: 0 = Снова (Again), 1 = Сложно (Hard), 2 = Хорошо (Good), 3 = Легко (Easy)
 */
export function scheduleSrsReview(
  prev: Partial<SrsEntry> | null = null,
  rawQuality: number = 2,
  now: number = Date.now()
): SrsEntry {
  const qNum = Number(rawQuality);
  const quality = Number.isFinite(qNum) ? Math.max(0, Math.min(3, Math.round(qNum))) : 0;
  const easePrev = Number(prev?.ease) || 2.5;
  const repsPrev = Number(prev?.reps) || 0;
  const intervalPrev = Number(prev?.interval) || 0;

  let reps = repsPrev;
  let interval = intervalPrev;
  let ease = easePrev;

  if (quality === 0) {
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, easePrev - 0.2);
  } else if (quality === 1) {
    reps = Math.max(1, repsPrev);
    interval = intervalPrev <= 1 ? 1 : Math.max(1, Math.round(intervalPrev * 1.2));
    ease = Math.max(1.3, easePrev - 0.14);
  } else if (quality === 2) {
    reps = repsPrev + 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 4;
    else interval = Math.max(2, Math.round(intervalPrev * easePrev));
  } else {
    reps = repsPrev + 1;
    if (reps === 1) interval = 4;
    else if (reps === 2) interval = 9;
    else interval = Math.max(4, Math.round(intervalPrev * easePrev * 1.3));
    ease = Math.min(3.0, easePrev + 0.12);
  }

  const due = quality === 0 ? now + 10 * 60 * 1000 : now + interval * DAY_MS;

  return {
    reps,
    interval,
    ease: Number(ease.toFixed(2)),
    due,
    lastReviewed: now,
  };
}

export function isSrsDue(entry: Partial<SrsEntry> | null | undefined, now: number = Date.now()): boolean {
  if (!entry) return false;
  return Number(entry.due || 0) <= now;
}

export function isSrsMastered(entry: Partial<SrsEntry> | null | undefined): boolean {
  if (!entry) return false;
  return Number(entry.reps || 0) >= 2 && Number(entry.interval || 0) >= 4;
}

export function formatSrsInterval(days: number): string {
  const n = Number(days) || 0;
  if (n <= 0) return '10 мин';
  if (n === 1) return '1 дн.';
  if (n < 30) return `${n} дн.`;
  const months = Math.round(n / 30);
  return `${months} мес.`;
}

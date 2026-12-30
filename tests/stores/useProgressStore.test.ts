import { describe, it, expect, beforeEach } from 'vitest';
import { useProgressStore } from '@/stores/useProgressStore';
import { DEFAULT_PROGRESS } from '@/services/storage';
import { createBlankCourse } from '@/domain/courseNormalizer';

describe('stores/useProgressStore', () => {
  beforeEach(() => {
    useProgressStore.setState({
      ready: true,
      progress: {
        ...DEFAULT_PROGRESS,
        completedLessons: [],
        completedDrills: [],
        completedSelectors: [],
        completedFlashcards: [],
        lemmaSrs: {},
        quizScores: {},
        customCourses: [],
      },
    });
  });

  it('toggles lesson completion and records activity date', () => {
    const store = useProgressStore.getState();
    const lesson = {
      id: 'web-b1-html-core',
      moduleId: 'm1',
      num: 1,
      track: 'HTML',
      title: 'Intro',
      xp: 60,
    };

    store.markLessonCompleted(lesson);
    expect(useProgressStore.getState().progress.completedLessons).toContain('web-b1-html-core');
    expect(useProgressStore.getState().progress.activeDates.length).toBe(1);

    store.toggleLessonComplete(lesson);
    expect(useProgressStore.getState().progress.completedLessons).not.toContain('web-b1-html-core');
  });

  it('saves, duplicates, and deletes custom courses cleanly', () => {
    const store = useProgressStore.getState();
    const custom = createBlankCourse('code');
    store.saveCourse(custom);

    expect(useProgressStore.getState().progress.customCourses.length).toBe(1);
    expect(useProgressStore.getState().progress.activeCourseId).toBe(custom.id);

    const copy = useProgressStore.getState().duplicateCourse(custom.id);
    expect(copy).not.toBeNull();
    expect(useProgressStore.getState().progress.customCourses.length).toBe(2);

    useProgressStore.getState().deleteCourse(custom.id);
    expect(useProgressStore.getState().progress.customCourses.length).toBe(1);
    expect(useProgressStore.getState().progress.activeCourseId).toBe('web-fullstack-core');
  });

  it('adds and reviews lemmas via SM-2 SRS', () => {
    const store = useProgressStore.getState();
    store.addLemmaToSrs({ id: 'en-test', lemma: 'test' });
    expect(useProgressStore.getState().progress.lemmaSrs['en-test'].reps).toBe(0);

    store.reviewLemma('en-test', 2);
    expect(useProgressStore.getState().progress.lemmaSrs['en-test'].reps).toBe(1);
    expect(useProgressStore.getState().progress.lemmaSrs['en-test'].interval).toBe(1);
  });
});

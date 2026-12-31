import { describe, it, expect, beforeEach } from 'vitest';
import { useProgressStore } from '@/stores/useProgressStore';
import { useLessonWorkspaceStore } from '@/stores/useLessonWorkspaceStore';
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

    store.removeLemmaSrs('en-test');
    expect(useProgressStore.getState().progress.lemmaSrs['en-test']).toBeUndefined();
  });

  it('rejects invalid backup JSON without wiping state, sanitizes v1 backups, and invalidates workspace', () => {
    const store = useProgressStore.getState();
    store.markLessonCompleted({
      id: 'web-b1-html-core',
      moduleId: 'm1',
      num: 1,
      track: 'HTML',
      title: 'Intro',
    });
    useLessonWorkspaceStore.setState({ loadedLessonKey: 'web-fullstack-core:web-b1-html-core' });

    // Null, arrays, and course definitions must be rejected
    expect(store.restoreProgress(null)).toBe(false);
    expect(store.restoreProgress([])).toBe(false);
    expect(store.restoreProgress({ id: 'c1', lessons: [{ id: 'l1' }] })).toBe(false);
    expect(useProgressStore.getState().progress.completedLessons).toContain('web-b1-html-core');

    // Valid backup with corrupted nullable arrays + legacy activeCourseId must sanitize cleanly
    const ok = store.restoreProgress({
      activeCourseId: 'html-css-core',
      completedLessons: null as unknown as string[],
      xp: 120,
    });
    expect(ok).toBe(true);
    expect(useProgressStore.getState().progress.completedLessons).toEqual([]);
    expect(useProgressStore.getState().progress.activeCourseId).toBe('web-fullstack-core');
    expect(useLessonWorkspaceStore.getState().loadedLessonKey).toBe('');
  });

  it('keeps activeDomain synced with activeCourseId on deleteCourse and updateProfile', () => {
    const store = useProgressStore.getState();
    const customLang = createBlankCourse('language');
    store.saveCourse(customLang);
    expect(useProgressStore.getState().progress.activeDomain).toBe('language');

    store.deleteCourse(customLang.id);
    expect(useProgressStore.getState().progress.activeCourseId).toBe('web-fullstack-core');
    expect(useProgressStore.getState().progress.activeDomain).toBe('code');

    store.updateProfile({ preferredDomain: 'language' });
    expect(useProgressStore.getState().progress.activeDomain).toBe('language');
    expect(useProgressStore.getState().progress.activeCourseId).toBe('english-core');

    store.updateProfile({ preferredDomain: 'code' });
    expect(useProgressStore.getState().progress.activeDomain).toBe('code');
    expect(useProgressStore.getState().progress.activeCourseId).toBe('web-fullstack-core');
  });
});

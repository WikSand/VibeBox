import { useMemo } from 'react';
import { create } from 'zustand';
import type {
  Course,
  CourseDomain,
  CourseMode,
  EditorPreferences,
  LemmaRecord,
  LemmaSummary,
  Lesson,
  ProgressStats,
  UiSettings,
  UserProfile,
  UserProgress,
} from '@/types';
import {
  BUILT_IN_COURSES,
  getCourseDomain,
  normalizeCourse,
  serializeCourseForExport,
} from '@/content/courses';
import { ENGLISH_STARTER_LEMMAS } from '@/content/englishStarterLemmas';
import {
  DEFAULT_PROGRESS,
  isValidProgressBackup,
  loadProgress,
  sanitizeProgress,
  saveProgress,
} from '@/services/storage';
import {
  computeProgressStats,
  FLASHCARD_XP,
  LEMMA_MASTERED_XP,
  recordActivityDate,
  SELECTOR_XP,
} from '@/services/progressStats';
import { DEFAULT_UI_SETTINGS, getThemePreset, type ThemePreset } from '@/services/theme';
import { ensureLemmasSeeded, getLemmaSummary, LEMMA_TARGET_GOAL } from '@/services/lemmaDb';
import { isSrsMastered, scheduleSrsReview } from '@/services/srs';
import { useLessonWorkspaceStore } from './useLessonWorkspaceStore';
import { useNavigationStore } from './useNavigationStore';

let hydratePromise: Promise<void> | null = null;

function toast(msg: string, type: 'ok' | 'info' | 'err' = 'ok') {
  useNavigationStore.getState().showToast(msg, type);
}

export function getAllCoursesFromProgress(progress: UserProgress): Course[] {
  const custom = (progress.customCourses || []).map((c) => normalizeCourse(c, false));
  return [...BUILT_IN_COURSES, ...custom];
}

interface ProgressState {
  ready: boolean;
  progress: UserProgress;
  lemmaSummary: LemmaSummary;

  hydrate: () => Promise<void>;
  refreshLemmaSummary: () => Promise<void>;
  setProgress: (updater: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
  changeUi: (patch: Partial<UiSettings>) => void;
  toggleQuickTheme: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  switchDomain: (domain: CourseDomain) => void;
  selectCourse: (courseId: string, lessonId?: string) => void;
  selectLesson: (lessonId: string) => void;
  saveCourse: (savedCourse: Course) => void;
  duplicateCourse: (courseId: string) => Course | null;
  deleteCourse: (courseId: string) => void;
  importCourse: (course: Course, openImmediately?: boolean) => void;
  saveLessonCode: (
    lessonId: string,
    buf: { html: string; css: string; js: string; code: string }
  ) => void;
  markLessonCompleted: (lesson: Lesson) => void;
  toggleLessonComplete: (lesson: Lesson) => void;
  masterLessonCard: (lessonId: string, cardId: string) => void;
  completeLessonViaCards: (lesson: Lesson) => void;
  recordQuizScore: (lessonId: string, score: number, total: number) => void;
  saveDrillCode: (drillId: string, buf: { html: string; css: string }) => void;
  completeDrill: (id: string, xp: number) => void;
  completeSelector: (id: string) => void;
  completeFlashcard: (id: string) => void;
  savePlaygroundProject: (proj: { id?: string; name: string; html: string; css: string }) => void;
  deletePlaygroundProject: (id: string) => void;
  addLemmaToSrs: (lemmaObj: Partial<LemmaRecord> & { id: string; lemma?: string }) => void;
  addBatchLemmasToSrs: (list?: Array<Partial<LemmaRecord>>) => void;
  removeLemmaSrs: (lemmaId: string) => void;
  reviewLemma: (lemmaId: string, quality: number) => void;
  completeLanguageLesson: (lesson: Lesson) => void;
  restoreProgress: (imported: unknown, msg?: string) => boolean;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  ready: false,
  progress: DEFAULT_PROGRESS,
  lemmaSummary: {
    total: ENGLISH_STARTER_LEMMAS.length,
    goal: LEMMA_TARGET_GOAL,
    pctOfGoal: 0.2,
    byLevel: {},
    importedCount: 0,
  },

  hydrate: async () => {
    if (get().ready) return;
    if (hydratePromise) return hydratePromise;
    hydratePromise = (async () => {
      try {
        const p = await loadProgress();
        let sum = get().lemmaSummary;
        try {
          await ensureLemmasSeeded(ENGLISH_STARTER_LEMMAS);
          sum = await getLemmaSummary(true);
        } catch {
          // ignore
        }
        set({ progress: p, lemmaSummary: sum, ready: true });
      } finally {
        hydratePromise = null;
      }
    })();
    return hydratePromise;
  },

  refreshLemmaSummary: async () => {
    try {
      const sum = await getLemmaSummary(true);
      set({ lemmaSummary: sum });
    } catch {
      // ignore
    }
  },

  setProgress: (updater) =>
    set((state) => ({
      progress: typeof updater === 'function' ? updater(state.progress) : updater,
    })),

  changeUi: (patch) =>
    set((state) => {
      const nextUi: UiSettings = {
        ...DEFAULT_UI_SETTINGS,
        ...(state.progress.uiSettings || {}),
        ...patch,
      };
      const preset = getThemePreset(nextUi.themePreset);
      return {
        progress: { ...state.progress, theme: preset.mode, uiSettings: nextUi },
      };
    }),

  toggleQuickTheme: () => {
    const curPreset = getThemePreset(get().progress.uiSettings?.themePreset);
    get().changeUi({ themePreset: curPreset.mode === 'dark' ? 'light' : 'discord' });
  },

  updateProfile: (patch) =>
    set((state) => {
      const prev = state.progress;
      const allCourses = getAllCoursesFromProgress(prev);
      const activeCourse =
        allCourses.find((c) => c.id === prev.activeCourseId) || allCourses[0];
      const nextProfile: UserProfile = { ...(prev.profile || {}), ...patch };
      const nextDomain: CourseDomain =
        patch.preferredDomain === 'language'
          ? 'language'
          : patch.preferredDomain === 'code'
          ? 'code'
          : prev.activeDomain || 'code';
      const targetCourse =
        getCourseDomain(activeCourse) !== nextDomain
          ? allCourses.find((c) => getCourseDomain(c) === nextDomain)
          : null;

      return {
        progress: {
          ...prev,
          profile: nextProfile,
          activeDomain: nextDomain,
          ...(targetCourse
            ? {
                activeCourseId: targetCourse.id,
                currentLessonId:
                  prev.courseLastLesson?.[targetCourse.id] || targetCourse.lessons[0]?.id,
              }
            : {}),
        },
      };
    }),

  switchDomain: (domain) =>
    set((state) => {
      const prev = state.progress;
      const allCourses = getAllCoursesFromProgress(prev);
      const curCourse = allCourses.find((c) => c.id === prev.activeCourseId);
      if (curCourse && getCourseDomain(curCourse) === domain) {
        return { progress: { ...prev, activeDomain: domain } };
      }
      const fallback = allCourses.find((c) => getCourseDomain(c) === domain) || allCourses[0];
      const targetLesson =
        prev.courseLastLesson?.[fallback.id] || fallback.lessons[0]?.id || prev.currentLessonId;
      return {
        progress: {
          ...prev,
          activeDomain: domain,
          activeCourseId: fallback.id,
          currentLessonId: targetLesson,
          courseLastLesson: { ...(prev.courseLastLesson || {}), [fallback.id]: targetLesson },
        },
      };
    }),

  selectCourse: (courseId, lessonId) =>
    set((state) => {
      const prev = state.progress;
      const allCourses = getAllCoursesFromProgress(prev);
      const target = allCourses.find((c) => c.id === courseId) || allCourses[0];
      const domain = getCourseDomain(target);
      const targetLesson =
        lessonId || prev.courseLastLesson?.[target.id] || target.lessons[0]?.id || '';
      return {
        progress: {
          ...prev,
          activeDomain: domain,
          activeCourseId: target.id,
          currentLessonId: targetLesson,
          courseLastLesson: { ...(prev.courseLastLesson || {}), [target.id]: targetLesson },
        },
      };
    }),

  selectLesson: (lessonId) =>
    set((state) => {
      const prev = state.progress;
      const allCourses = getAllCoursesFromProgress(prev);
      const activeCourse =
        allCourses.find((c) => c.id === prev.activeCourseId) || allCourses[0];
      return {
        progress: {
          ...prev,
          currentLessonId: lessonId,
          courseLastLesson: {
            ...(prev.courseLastLesson || {}),
            [activeCourse.id]: lessonId,
          },
        },
      };
    }),

  saveCourse: (savedCourse) => {
    const domain = getCourseDomain(savedCourse);
    set((state) => {
      const prev = state.progress;
      const existing = (prev.customCourses || []).some((c) => c.id === savedCourse.id);
      const nextCustom = existing
        ? (prev.customCourses || []).map((c) => (c.id === savedCourse.id ? savedCourse : c))
        : [...(prev.customCourses || []), savedCourse];
      const fallbackLesson = savedCourse.lessons[0]?.id || '';
      const lastForCourse = prev.courseLastLesson?.[savedCourse.id];
      const resolvedLesson =
        lastForCourse && savedCourse.lessons.some((l) => l.id === lastForCourse)
          ? lastForCourse
          : fallbackLesson;
      return {
        progress: {
          ...prev,
          customCourses: nextCustom,
          activeDomain: domain,
          activeCourseId: savedCourse.id,
          currentLessonId: resolvedLesson,
          courseLastLesson: {
            ...(prev.courseLastLesson || {}),
            [savedCourse.id]: resolvedLesson,
          },
        },
      };
    });
    useLessonWorkspaceStore.getState().invalidateLoadedLesson();
    toast(`Курс «${savedCourse.title}» сохранён!`);
  },

  duplicateCourse: (courseId) => {
    const prev = get().progress;
    const allCourses = getAllCoursesFromProgress(prev);
    const src = allCourses.find((c) => c.id === courseId);
    if (!src) return null;
    const exported = serializeCourseForExport(src);
    const copy = normalizeCourse({ ...exported, title: `${src.title} (копия)` }, true);
    set((state) => ({
      progress: {
        ...state.progress,
        customCourses: [...(state.progress.customCourses || []), copy],
      },
    }));
    toast('Создана редактируемая копия курса.');
    return copy;
  },

  deleteCourse: (courseId) => {
    set((state) => {
      const prev = state.progress;
      const nextCustom = (prev.customCourses || []).filter((c) => c.id !== courseId);
      const switching = prev.activeCourseId === courseId;
      const fallbackCourse = BUILT_IN_COURSES[0];
      const fallbackLesson =
        prev.courseLastLesson?.[fallbackCourse.id] || fallbackCourse.lessons[0]?.id || '';
      return {
        progress: {
          ...prev,
          customCourses: nextCustom,
          ...(switching
            ? {
                activeDomain: getCourseDomain(fallbackCourse),
                activeCourseId: fallbackCourse.id,
                currentLessonId: fallbackLesson,
              }
            : {}),
        },
      };
    });
    toast('Курс удалён.', 'info');
  },

  importCourse: (course, openImmediately = false) => {
    const domain = getCourseDomain(course);
    set((state) => {
      const prev = state.progress;
      const firstLesson = course.lessons[0]?.id || '';
      return {
        progress: {
          ...prev,
          customCourses: [...(prev.customCourses || []), course],
          ...(openImmediately
            ? {
                activeDomain: domain,
                activeCourseId: course.id,
                currentLessonId: firstLesson,
                courseLastLesson: {
                  ...(prev.courseLastLesson || {}),
                  [course.id]: firstLesson,
                },
              }
            : {}),
        },
      };
    });
    toast(`Курс «${course.title}» добавлен!`);
  },

  saveLessonCode: (lessonId, buf) =>
    set((state) => {
      const prev = state.progress;
      const cur = prev.lessonCode?.[lessonId];
      if (
        cur &&
        cur.html === buf.html &&
        cur.css === buf.css &&
        (cur.js || '') === buf.js &&
        (cur.code || '') === buf.code
      ) {
        return state;
      }
      return {
        progress: {
          ...prev,
          lessonCode: {
            ...prev.lessonCode,
            [lessonId]: buf,
          },
        },
      };
    }),

  markLessonCompleted: (lesson) => {
    let newlyCompleted = false;
    set((state) => {
      const prev = state.progress;
      if (prev.completedLessons.includes(lesson.id)) return state;
      newlyCompleted = true;
      return {
        progress: {
          ...prev,
          completedLessons: [...prev.completedLessons, lesson.id],
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (newlyCompleted) {
      toast(`Урок ${lesson.num} пройден! +${Number(lesson.xp) || 50} XP`, 'ok');
    }
  },

  toggleLessonComplete: (lesson) => {
    const prev = get().progress;
    const done = prev.completedLessons.includes(lesson.id);
    if (done) {
      set({
        progress: {
          ...prev,
          completedLessons: prev.completedLessons.filter((id) => id !== lesson.id),
        },
      });
      toast('Отметка о прохождении снята', 'info');
      return;
    }
    set({
      progress: {
        ...prev,
        completedLessons: [...prev.completedLessons, lesson.id],
        activeDates: recordActivityDate(prev.activeDates),
      },
    });
    toast(`Урок ${lesson.num} отмечен пройденным! +${lesson.xp || 50} XP`, 'ok');
  },

  masterLessonCard: (lessonId, cardId) =>
    set((state) => {
      const prev = state.progress;
      const map = prev.completedLessonCards || {};
      const cur = Array.isArray(map[lessonId]) ? map[lessonId] : [];
      if (cur.includes(cardId)) return state;
      return {
        progress: {
          ...prev,
          completedLessonCards: {
            ...map,
            [lessonId]: [...cur, cardId],
          },
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    }),

  completeLessonViaCards: (lesson) => {
    if (!lesson.theoryOnly && (lesson.checks?.length || 0) > 0) return;
    let newlyCompleted = false;
    set((state) => {
      const prev = state.progress;
      if (prev.completedLessons.includes(lesson.id)) return state;
      newlyCompleted = true;
      return {
        progress: {
          ...prev,
          completedLessons: [...prev.completedLessons, lesson.id],
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (newlyCompleted) {
      toast(`Урок ${lesson.num} пройден через карточки! +${lesson.xp || 50} XP`, 'ok');
    }
  },

  recordQuizScore: (lessonId, score, total) => {
    const prev = get().progress;
    const old = prev.quizScores?.[lessonId];
    const best = Math.max(old?.best || 0, score);
    const gain = !old ? score * 10 : Math.max(0, score - old.best) * 10;
    set({
      progress: {
        ...prev,
        activeDates: recordActivityDate(prev.activeDates),
        quizScores: {
          ...prev.quizScores,
          [lessonId]: { best, total },
        },
      },
    });
    if (gain > 0) toast(`Тест: ${score}/${total} (+${gain} XP)`);
  },

  saveDrillCode: (drillId, buf) =>
    set((state) => {
      const prev = state.progress;
      const cur = prev.drillCode?.[drillId];
      if (cur && cur.html === buf.html && cur.css === buf.css) return state;
      return {
        progress: {
          ...prev,
          drillCode: {
            ...(prev.drillCode || {}),
            [drillId]: buf,
          },
        },
      };
    }),

  completeDrill: (id, xp) => {
    let added = false;
    set((state) => {
      const prev = state.progress;
      if ((prev.completedDrills || []).includes(id)) return state;
      added = true;
      return {
        progress: {
          ...prev,
          completedDrills: [...(prev.completedDrills || []), id],
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (added) toast(`Задача решена! +${xp} XP`);
  },

  completeSelector: (id) => {
    let added = false;
    set((state) => {
      const prev = state.progress;
      if ((prev.completedSelectors || []).includes(id)) return state;
      added = true;
      return {
        progress: {
          ...prev,
          completedSelectors: [...(prev.completedSelectors || []), id],
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (added) toast(`Селектор верный! +${SELECTOR_XP} XP`);
  },

  completeFlashcard: (id) => {
    let added = false;
    set((state) => {
      const prev = state.progress;
      if ((prev.completedFlashcards || []).includes(id)) return state;
      added = true;
      return {
        progress: {
          ...prev,
          completedFlashcards: [...(prev.completedFlashcards || []), id],
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (added) toast(`Карточка изучена! +${FLASHCARD_XP} XP`);
  },

  savePlaygroundProject: (proj) => {
    set((state) => {
      const prev = state.progress;
      const list = prev.savedProjects || [];
      const existing = list.find((p) => (proj.id && p.id === proj.id) || p.name === proj.name);
      const saved = {
        ...proj,
        id: proj.id || existing?.id || `proj-${Date.now().toString(36)}`,
        updatedAt: new Date().toISOString(),
      };
      return {
        progress: {
          ...prev,
          savedProjects: [saved, ...list.filter((p) => p.id !== saved.id)],
        },
      };
    });
    toast(`Проект «${proj.name}» сохранён`);
  },

  deletePlaygroundProject: (id) =>
    set((state) => ({
      progress: {
        ...state.progress,
        savedProjects: (state.progress.savedProjects || []).filter((p) => p.id !== id),
      },
    })),

  addBatchLemmasToSrs: (list = []) => {
    if (!Array.isArray(list) || list.length === 0) return;
    const now = Date.now();
    let addedCount = 0;
    set((state) => {
      const prev = state.progress;
      const nextSrs = { ...(prev.lemmaSrs || {}) };
      for (const item of list) {
        if (item?.id && !nextSrs[item.id]) {
          nextSrs[item.id] = {
            reps: 0,
            interval: 0,
            ease: 2.5,
            due: now,
            lastReviewed: null,
          };
          addedCount += 1;
        }
      }
      if (addedCount === 0) return state;
      return { progress: { ...prev, lemmaSrs: nextSrs } };
    });
    if (addedCount > 0) {
      toast(`Добавлено в очередь повторения SRS: +${addedCount}`, 'ok');
    } else {
      toast('Все выбранные слова уже есть в SRS.', 'info');
    }
  },

  addLemmaToSrs: (lemmaObj) => {
    if (!lemmaObj?.id) return;
    let added = false;
    set((state) => {
      const prev = state.progress;
      if (prev.lemmaSrs?.[lemmaObj.id]) return state;
      added = true;
      return {
        progress: {
          ...prev,
          lemmaSrs: {
            ...(prev.lemmaSrs || {}),
            [lemmaObj.id]: {
              reps: 0,
              interval: 0,
              ease: 2.5,
              due: Date.now(),
              lastReviewed: null,
            },
          },
        },
      };
    });
    if (added) {
      toast(`«${lemmaObj.lemma || lemmaObj.id}» добавлено в повторение (SRS)`, 'info');
    }
  },

  removeLemmaSrs: (lemmaId) => {
    if (!lemmaId) return;
    set((state) => {
      const prev = state.progress;
      if (!prev.lemmaSrs || !prev.lemmaSrs[lemmaId]) return state;
      const nextSrs = { ...prev.lemmaSrs };
      delete nextSrs[lemmaId];
      return { progress: { ...prev, lemmaSrs: nextSrs } };
    });
  },

  reviewLemma: (lemmaId, quality) => {
    if (!lemmaId) return;
    let newlyMastered = false;
    set((state) => {
      const prev = state.progress;
      const oldEntry = prev.lemmaSrs?.[lemmaId];
      const wasMastered = isSrsMastered(oldEntry);
      const nextEntry = scheduleSrsReview(oldEntry, quality);
      const nowMastered = isSrsMastered(nextEntry);
      if (!wasMastered && nowMastered) newlyMastered = true;
      return {
        progress: {
          ...prev,
          lemmaSrs: {
            ...(prev.lemmaSrs || {}),
            [lemmaId]: nextEntry,
          },
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (newlyMastered) {
      toast(`Лемма закреплена! +${LEMMA_MASTERED_XP} XP`, 'ok');
    }
  },

  completeLanguageLesson: (lesson) => {
    if (!lesson?.id) return;
    let newlyCompleted = false;
    set((state) => {
      const prev = state.progress;
      const already = prev.completedLessons.includes(lesson.id);
      if (!already) newlyCompleted = true;
      const nextSrs = { ...(prev.lemmaSrs || {}) };
      (lesson.lemmas || []).forEach((w) => {
        if (w?.id && !nextSrs[w.id]) {
          nextSrs[w.id] = {
            reps: 1,
            interval: 1,
            ease: 2.5,
            due: Date.now() + 86400000,
            lastReviewed: Date.now(),
          };
        }
      });
      return {
        progress: {
          ...prev,
          completedLessons: already
            ? prev.completedLessons
            : [...prev.completedLessons, lesson.id],
          lemmaSrs: nextSrs,
          activeDates: recordActivityDate(prev.activeDates),
        },
      };
    });
    if (newlyCompleted) {
      toast(`Урок ${lesson.num} пройден! +${Number(lesson.xp) || 50} XP`, 'ok');
    }
  },

  restoreProgress: (imported, msg = 'Резервная копия восстановлена!') => {
    if (!isValidProgressBackup(imported)) {
      toast('Файл не является корректной резервной копией прогресса.', 'err');
      return false;
    }
    const sanitized = sanitizeProgress(imported);
    useLessonWorkspaceStore.getState().invalidateLoadedLesson();
    set({ progress: sanitized });
    toast(msg);
    return true;
  },

  resetProgress: () => {
    useLessonWorkspaceStore.getState().invalidateLoadedLesson();
    set((state) => {
      const prev = state.progress;
      const fallbackCourse =
        getAllCoursesFromProgress(prev).find((c) => c.id === prev.activeCourseId) ||
        BUILT_IN_COURSES[0];
      return {
        progress: {
          ...DEFAULT_PROGRESS,
          theme: prev.theme,
          profile: prev.profile,
          uiSettings: prev.uiSettings,
          customCourses: prev.customCourses,
          activeDomain: prev.activeDomain,
          activeCourseId: prev.activeCourseId,
          currentLessonId: fallbackCourse.lessons[0]?.id || DEFAULT_PROGRESS.currentLessonId,
        },
      };
    });
    toast('Прогресс сброшен.', 'info');
  },
}));

// Debounced persistence & flush on page unload
let saveTimer: ReturnType<typeof setTimeout> | null = null;
function flushPendingProgressSave() {
  if (!saveTimer) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  if (useProgressStore.getState().ready) {
    saveProgress(useProgressStore.getState().progress);
  }
}

useProgressStore.subscribe((state, prevState) => {
  if (!state.ready || state.progress === prevState.progress) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveProgress(useProgressStore.getState().progress);
  }, 500);
});

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('beforeunload', flushPendingProgressSave);
  window.addEventListener('pagehide', flushPendingProgressSave);
}

export function useDerivedCourseState() {
  const customCourses = useProgressStore((s) => s.progress.customCourses);
  const activeCourseId = useProgressStore((s) => s.progress.activeCourseId);
  const activeDomainRaw = useProgressStore((s) => s.progress.activeDomain);
  const courseLastLesson = useProgressStore((s) => s.progress.courseLastLesson);
  const currentLessonId = useProgressStore((s) => s.progress.currentLessonId);

  return useMemo(() => {
    const custom = (customCourses || []).map((c) => normalizeCourse(c, false));
    const allCourses = [...BUILT_IN_COURSES, ...custom];
    const activeCourse = allCourses.find((c) => c.id === activeCourseId) || allCourses[0];
    const activeDomain = activeDomainRaw || getCourseDomain(activeCourse);
    const courseMode: CourseMode = activeCourse?.mode || 'html-css';
    const lessons = activeCourse?.lessons || [];
    const preferredId = courseLastLesson?.[activeCourse?.id] || currentLessonId;
    const currentLesson = lessons.find((l) => l.id === preferredId) || lessons[0];
    const lessonIdx = lessons.findIndex((l) => l.id === currentLesson?.id);
    const prevLesson = lessonIdx > 0 ? lessons[lessonIdx - 1] : null;
    const nextLesson =
      lessonIdx >= 0 && lessonIdx < lessons.length - 1 ? lessons[lessonIdx + 1] : null;

    return {
      allCourses,
      activeCourse,
      activeDomain,
      courseMode,
      currentLesson,
      prevLesson,
      nextLesson,
    };
  }, [customCourses, activeCourseId, activeDomainRaw, courseLastLesson, currentLessonId]);
}

export function useUiPrefs(): {
  uiSettings: UiSettings;
  activePreset: ThemePreset;
  editorPrefs: EditorPreferences;
} {
  const rawUi = useProgressStore((s) => s.progress.uiSettings);
  return useMemo(() => {
    const uiSettings: UiSettings = { ...DEFAULT_UI_SETTINGS, ...(rawUi || {}) };
    const activePreset = getThemePreset(uiSettings.themePreset);
    const editorPrefs: EditorPreferences = {
      themePreset: uiSettings.themePreset,
      fontSize: uiSettings.editorFontSize,
      lineHeight: uiSettings.editorLineHeight,
      codeFont: uiSettings.codeFont,
      wordWrap: uiSettings.wordWrap,
      showLineNumbers: uiSettings.lineNumbers !== false,
    };
    return { uiSettings, activePreset, editorPrefs };
  }, [rawUi]);
}

export function useProgressStats(): ProgressStats {
  const progress = useProgressStore((s) => s.progress);
  const { allCourses, activeCourse } = useDerivedCourseState();
  return useMemo(
    () => computeProgressStats(progress, allCourses, activeCourse?.id),
    [progress, allCourses, activeCourse?.id]
  );
}

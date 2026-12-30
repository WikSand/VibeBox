import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BUILT_IN_COURSES,
  getCourseDomain,
  normalizeCourse,
  serializeCourseForExport,
} from '../data/courses';
import { ENGLISH_STARTER_LEMMAS } from '../data/englishExtraLemmas';
import { loadProgress, saveProgress, DEFAULT_PROGRESS } from '../services/storage';
import {
  computeProgressStats,
  recordActivityDate,
  LEMMA_MASTERED_XP,
} from '../services/progressStats';
import { DEFAULT_UI_SETTINGS, applyUiSettings, getThemePreset } from '../services/theme';
import {
  getLocalRuntimeInfo,
  isCloudAiEnabled,
  loadAiSettings,
  saveAiSettings,
  DEFAULT_AI_SETTINGS,
} from '../services/ai';
import {
  ensureLemmasSeeded,
  getLemmaSummary,
  LEMMA_TARGET_GOAL,
} from '../services/lemmaDb';
import { scheduleSrsReview, isSrsMastered } from '../services/srs';
import { configureTts } from '../services/tts';

export function useAppStore() {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [aiSettings, setAiSettings] = useState(DEFAULT_AI_SETTINGS);
  const [serverHealth, setServerHealth] = useState(() => getLocalRuntimeInfo());
  const [toast, setToast] = useState(null);
  const [lemmaSummary, setLemmaSummary] = useState({
    total: ENGLISH_STARTER_LEMMAS.length,
    goal: LEMMA_TARGET_GOAL,
    pctOfGoal: 0.2,
    byLevel: {},
    importedCount: 0,
  });

  const showToast = useCallback((msg, type = 'ok') => {
    setToast({ msg, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshLemmaSummary = useCallback(async () => {
    try {
      const sum = await getLemmaSummary(true);
      setLemmaSummary(sum);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [p, ai] = await Promise.all([loadProgress(), loadAiSettings()]);
      try {
        await ensureLemmasSeeded(ENGLISH_STARTER_LEMMAS);
        const sum = await getLemmaSummary(true);
        if (alive) setLemmaSummary(sum);
      } catch {
        // ignore
      }
      if (!alive) return;
      setProgress(p);
      setAiSettings(ai);
      setServerHealth(getLocalRuntimeInfo());
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      saveProgress(progress);
    }, 500);
    return () => clearTimeout(t);
  }, [progress, ready]);

  const allCourses = useMemo(() => {
    const custom = (progress.customCourses || []).map((c) => normalizeCourse(c, false));
    return [...BUILT_IN_COURSES, ...custom];
  }, [progress.customCourses]);

  const activeCourse = useMemo(
    () => allCourses.find((c) => c.id === progress.activeCourseId) || allCourses[0],
    [allCourses, progress.activeCourseId]
  );

  const activeDomain = progress.activeDomain || getCourseDomain(activeCourse);
  const courseMode = activeCourse?.mode || 'html-css';

  const currentLesson = useMemo(() => {
    const ls = activeCourse?.lessons || [];
    const preferredId = progress.courseLastLesson?.[activeCourse?.id] || progress.currentLessonId;
    return ls.find((l) => l.id === preferredId) || ls[0];
  }, [activeCourse, progress.courseLastLesson, progress.currentLessonId]);

  const lessonIdx = useMemo(
    () => (activeCourse?.lessons || []).findIndex((l) => l.id === currentLesson?.id),
    [activeCourse, currentLesson]
  );
  const prevLesson = lessonIdx > 0 ? activeCourse.lessons[lessonIdx - 1] : null;
  const nextLesson =
    lessonIdx >= 0 && lessonIdx < (activeCourse?.lessons?.length || 0) - 1
      ? activeCourse.lessons[lessonIdx + 1]
      : null;

  const uiSettings = useMemo(
    () => ({ ...DEFAULT_UI_SETTINGS, ...(progress.uiSettings || {}) }),
    [progress.uiSettings]
  );

  const activePreset = useMemo(
    () => getThemePreset(uiSettings.themePreset),
    [uiSettings.themePreset]
  );

  const editorPrefs = useMemo(
    () => ({
      themePreset: uiSettings.themePreset,
      fontSize: uiSettings.editorFontSize,
      lineHeight: uiSettings.editorLineHeight,
      codeFont: uiSettings.codeFont,
      wordWrap: uiSettings.wordWrap,
      showLineNumbers: uiSettings.lineNumbers !== false,
    }),
    [uiSettings]
  );

  useEffect(() => {
    applyUiSettings(uiSettings);
    configureTts({
      ttsEngine: uiSettings.ttsEngine,
      ttsVoice: uiSettings.ttsVoice,
      ttsEndpoint: uiSettings.ttsEndpoint,
      ttsSpeed: uiSettings.ttsSpeed,
      ttsFallbackSystem: uiSettings.ttsFallbackSystem,
    });
    const brand = uiSettings.brandName?.trim() || 'VibeBox';
    document.title = `${brand} — Платформа обучения`;
  }, [uiSettings]);

  const changeUi = useCallback((patch) => {
    setProgress((prev) => {
      const nextUi = { ...DEFAULT_UI_SETTINGS, ...(prev.uiSettings || {}), ...patch };
      const preset = getThemePreset(nextUi.themePreset);
      return { ...prev, theme: preset.mode, uiSettings: nextUi };
    });
  }, []);

  const toggleQuickTheme = useCallback(() => {
    changeUi({ themePreset: activePreset.mode === 'dark' ? 'light' : 'discord' });
  }, [activePreset.mode, changeUi]);

  const updateProfile = useCallback(
    (patch) => {
      setProgress((prev) => {
        const nextProfile = { ...(prev.profile || {}), ...patch };
        const nextDomain =
          patch.preferredDomain === 'language'
            ? 'language'
            : patch.preferredDomain === 'code'
            ? 'code'
            : prev.activeDomain || 'code';
        const targetCourse =
          nextDomain === 'language' && getCourseDomain(activeCourse) !== 'language'
            ? allCourses.find((c) => getCourseDomain(c) === 'language')
            : null;

        return {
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
        };
      });
    },
    [allCourses, activeCourse]
  );

  const switchDomain = useCallback(
    (domain) => {
      setProgress((prev) => {
        const curCourse = allCourses.find((c) => c.id === prev.activeCourseId);
        if (curCourse && getCourseDomain(curCourse) === domain) {
          return { ...prev, activeDomain: domain };
        }
        const fallback =
          allCourses.find((c) => getCourseDomain(c) === domain) || allCourses[0];
        const targetLesson =
          prev.courseLastLesson?.[fallback.id] || fallback.lessons[0]?.id;
        return {
          ...prev,
          activeDomain: domain,
          activeCourseId: fallback.id,
          currentLessonId: targetLesson,
          courseLastLesson: { ...(prev.courseLastLesson || {}), [fallback.id]: targetLesson },
        };
      });
    },
    [allCourses]
  );

  const selectCourse = useCallback(
    (courseId, lessonId) => {
      const target = allCourses.find((c) => c.id === courseId) || allCourses[0];
      const domain = getCourseDomain(target);
      const targetLesson =
        lessonId || progress.courseLastLesson?.[target.id] || target.lessons[0]?.id;
      setProgress((prev) => ({
        ...prev,
        activeDomain: domain,
        activeCourseId: target.id,
        currentLessonId: targetLesson,
        courseLastLesson: { ...(prev.courseLastLesson || {}), [target.id]: targetLesson },
      }));
    },
    [allCourses, progress.courseLastLesson]
  );

  const selectLesson = useCallback(
    (lessonId) => {
      setProgress((prev) => ({
        ...prev,
        currentLessonId: lessonId,
        courseLastLesson: { ...(prev.courseLastLesson || {}), [activeCourse.id]: lessonId },
      }));
    },
    [activeCourse?.id]
  );

  const saveCourse = useCallback(
    (savedCourse) => {
      const domain = getCourseDomain(savedCourse);
      setProgress((prev) => {
        const existing = (prev.customCourses || []).some((c) => c.id === savedCourse.id);
        const nextCustom = existing
          ? (prev.customCourses || []).map((c) => (c.id === savedCourse.id ? savedCourse : c))
          : [...(prev.customCourses || []), savedCourse];
        return {
          ...prev,
          customCourses: nextCustom,
          activeDomain: domain,
          activeCourseId: savedCourse.id,
          currentLessonId: savedCourse.lessons[0]?.id,
          courseLastLesson: {
            ...(prev.courseLastLesson || {}),
            [savedCourse.id]:
              prev.courseLastLesson?.[savedCourse.id] &&
              savedCourse.lessons.some((l) => l.id === prev.courseLastLesson[savedCourse.id])
                ? prev.courseLastLesson[savedCourse.id]
                : savedCourse.lessons[0]?.id,
          },
        };
      });
      showToast(`Курс «${savedCourse.title}» сохранён!`);
    },
    [showToast]
  );

  const duplicateCourse = useCallback(
    (courseId) => {
      const src = allCourses.find((c) => c.id === courseId);
      if (!src) return null;
      const exported = serializeCourseForExport(src);
      const copy = normalizeCourse({ ...exported, title: `${src.title} (копия)` }, true);
      setProgress((prev) => ({
        ...prev,
        customCourses: [...(prev.customCourses || []), copy],
      }));
      showToast('Создана редактируемая копия курса.');
      return copy;
    },
    [allCourses, showToast]
  );

  const deleteCourse = useCallback(
    (courseId) => {
      setProgress((prev) => {
        const nextCustom = (prev.customCourses || []).filter((c) => c.id !== courseId);
        const switching = prev.activeCourseId === courseId;
        return {
          ...prev,
          customCourses: nextCustom,
          activeCourseId: switching ? BUILT_IN_COURSES[0].id : prev.activeCourseId,
        };
      });
      showToast('Курс удалён.', 'info');
    },
    [showToast]
  );

  const importCourse = useCallback(
    (course, openImmediately = false) => {
      const domain = getCourseDomain(course);
      setProgress((prev) => ({
        ...prev,
        customCourses: [...(prev.customCourses || []), course],
        ...(openImmediately
          ? {
              activeDomain: domain,
              activeCourseId: course.id,
              currentLessonId: course.lessons[0]?.id,
              courseLastLesson: {
                ...(prev.courseLastLesson || {}),
                [course.id]: course.lessons[0]?.id,
              },
            }
          : {}),
      }));
      showToast(`Курс «${course.title}» добавлен!`);
    },
    [showToast]
  );

  const addBatchLemmasToSrs = useCallback(
    (list = []) => {
      if (!Array.isArray(list) || list.length === 0) return;
      let addedCount = 0;
      const now = Date.now();
      setProgress((prev) => {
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
        if (addedCount === 0) return prev;
        return { ...prev, lemmaSrs: nextSrs };
      });
      showToast(`Добавлено в очередь повторения SRS: +${list.length}`, 'ok');
    },
    [showToast]
  );

  const addLemmaToSrs = useCallback(
    (lemmaObj) => {
      if (!lemmaObj?.id) return;
      setProgress((prev) => {
        if (prev.lemmaSrs?.[lemmaObj.id]) return prev;
        return {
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
        };
      });
      showToast(`«${lemmaObj.lemma}» добавлено в повторение (SRS)`, 'info');
    },
    [showToast]
  );

  const reviewLemma = useCallback(
    (lemmaId, quality) => {
      if (!lemmaId) return;
      setProgress((prev) => {
        const oldEntry = prev.lemmaSrs?.[lemmaId];
        const wasMastered = isSrsMastered(oldEntry);
        const nextEntry = scheduleSrsReview(oldEntry, quality);
        const nowMastered = isSrsMastered(nextEntry);
        if (!wasMastered && nowMastered) {
          showToast(`Лемма закреплена! +${LEMMA_MASTERED_XP} XP`, 'ok');
        }
        return {
          ...prev,
          lemmaSrs: {
            ...(prev.lemmaSrs || {}),
            [lemmaId]: nextEntry,
          },
          activeDates: recordActivityDate(prev.activeDates),
        };
      });
    },
    [showToast]
  );

  const completeLanguageLesson = useCallback(
    (lesson) => {
      if (!lesson?.id) return;
      setProgress((prev) => {
        const already = prev.completedLessons.includes(lesson.id);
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
        if (!already) {
          showToast(`Урок ${lesson.num} пройден! +${lesson.xp || 60} XP`, 'ok');
        }
        return {
          ...prev,
          completedLessons: already
            ? prev.completedLessons
            : [...prev.completedLessons, lesson.id],
          lemmaSrs: nextSrs,
          activeDates: recordActivityDate(prev.activeDates),
        };
      });
    },
    [showToast]
  );

  const saveAi = useCallback(
    async (next) => {
      const res = await saveAiSettings(next);
      setAiSettings(res?.sanitizedSettings || next);
      showToast('Настройки Gemini сохранены.');
      return res;
    },
    [showToast]
  );

  const restoreProgress = useCallback(
    (imported, msg = 'Резервная копия восстановлена!') => {
      setProgress({
        ...DEFAULT_PROGRESS,
        ...imported,
        uiSettings: {
          ...DEFAULT_UI_SETTINGS,
          ...(imported.uiSettings || {}),
        },
      });
      showToast(msg);
    },
    [showToast]
  );

  const resetProgress = useCallback(() => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      theme: prev.theme,
      profile: prev.profile,
      uiSettings: prev.uiSettings,
      customCourses: prev.customCourses,
      activeDomain: prev.activeDomain,
      activeCourseId: prev.activeCourseId,
    }));
    showToast('Прогресс сброшен.', 'info');
  }, [showToast]);

  const isCloudAi = isCloudAiEnabled(aiSettings, serverHealth);
  const stats = useMemo(
    () => computeProgressStats(progress, allCourses, activeCourse?.id),
    [progress, allCourses, activeCourse?.id]
  );

  useEffect(() => {
    if (!ready) return;
    if (progress.xp !== stats.xp || progress.streakDays !== stats.streakDays) {
      setProgress((prev) => {
        if (prev.xp === stats.xp && prev.streakDays === stats.streakDays) return prev;
        return { ...prev, xp: stats.xp, streakDays: stats.streakDays };
      });
    }
  }, [ready, stats.xp, stats.streakDays, progress.xp, progress.streakDays]);

  return {
    ready,
    progress,
    setProgress,
    aiSettings,
    serverHealth,
    setServerHealth,
    toast,
    showToast,
    allCourses,
    activeCourse,
    activeDomain,
    courseMode,
    currentLesson,
    prevLesson,
    nextLesson,
    uiSettings,
    activePreset,
    editorPrefs,
    isCloudAi,
    stats,
    lemmaSummary,
    refreshLemmaSummary,
    completedCount: stats.activeCourseDone,
    totalInCourse: stats.activeCourseTotal,
    changeUi,
    toggleQuickTheme,
    updateProfile,
    switchDomain,
    selectCourse,
    selectLesson,
    saveCourse,
    duplicateCourse,
    deleteCourse,
    importCourse,
    addLemmaToSrs,
    addBatchLemmasToSrs,
    reviewLemma,
    completeLanguageLesson,
    saveAi,
    restoreProgress,
    resetProgress,
  };
}

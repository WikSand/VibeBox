import { create } from 'zustand';
import type { CheckResult, Course, CourseMode, EditorTabId, Lesson, LessonCodeBuffer } from '@/types';
import { runChecks as executeValidatorChecks } from '@/services/validator';
import { useNavigationStore } from './useNavigationStore';
import { useProgressStore } from './useProgressStore';

export type LessonTabId = 'theory' | 'tasks' | 'quiz' | 'cards';
export type CompactTabId = 'lesson' | 'code' | 'preview';

interface LessonWorkspaceState {
  html: string;
  css: string;
  js: string;
  code: string;
  checkResults: CheckResult[];
  lessonInteracted: boolean;
  inheritedFromPrev: boolean;
  lessonTab: LessonTabId;
  editorTab: EditorTabId;
  compactTab: CompactTabId;
  loadedLessonKey: string;

  invalidateLoadedLesson: () => void;
  syncWithLesson: (
    lesson: Lesson,
    courseId: string,
    courseMode: CourseMode,
    lessonCodeMap: Record<string, LessonCodeBuffer>
  ) => void;
  setHtml: (v: string) => void;
  setCss: (v: string) => void;
  setJs: (v: string) => void;
  setCode: (v: string) => void;
  setLessonTab: (tab: LessonTabId) => void;
  setEditorTab: (tab: EditorTabId) => void;
  setCompactTab: (tab: CompactTabId) => void;
  runChecks: (lesson: Lesson | undefined, silent?: boolean, isCompact?: boolean) => Promise<void>;
  resetCode: (lesson: Lesson | undefined) => void;
  applySolution: (lesson: Lesson | undefined) => void;
  pullPrevStep: (
    lesson: Lesson | undefined,
    activeCourse: Course | undefined,
    lessonCodeMap: Record<string, LessonCodeBuffer>
  ) => void;
  insertCode: (
    lang: string,
    inserted: string,
    courseMode: CourseMode,
    isCompact: boolean,
    fallbackContext?: { html?: string; css?: string }
  ) => void;
}

let checkSeq = 0;

export const useLessonWorkspaceStore = create<LessonWorkspaceState>((set, get) => ({
  html: '',
  css: '',
  js: '',
  code: '',
  checkResults: [],
  lessonInteracted: false,
  inheritedFromPrev: false,
  lessonTab: 'theory',
  editorTab: 'html',
  compactTab: 'lesson',
  loadedLessonKey: '',

  invalidateLoadedLesson: () => set({ loadedLessonKey: '', lessonInteracted: false }),

  syncWithLesson: (lesson, courseId, courseMode, lessonCodeMap) => {
    const key = `${courseId}:${lesson.id}`;
    if (get().loadedLessonKey === key) return;

    const saved = lessonCodeMap?.[lesson.id];
    const prevSaved = lesson.continuesFrom ? lessonCodeMap?.[lesson.continuesFrom] : null;

    let html = lesson.starterHtml ?? '';
    let css = lesson.starterCss ?? '';
    let js = lesson.starterJs ?? '';
    let code = lesson.starterCode ?? '';
    let inheritedFromPrev = false;

    if (saved) {
      html = saved.html ?? lesson.starterHtml ?? '';
      css = saved.css ?? lesson.starterCss ?? '';
      js = saved.js ?? lesson.starterJs ?? '';
      code = saved.code ?? lesson.starterCode ?? '';
    } else if (prevSaved) {
      html = prevSaved.html ?? lesson.starterHtml ?? '';
      css = prevSaved.css ?? lesson.starterCss ?? '';
      js = prevSaved.js ?? lesson.starterJs ?? '';
      code = prevSaved.code ?? lesson.starterCode ?? '';
      inheritedFromPrev = true;
    }

    let editorTab: EditorTabId = 'html';
    if (lesson.defaultTab && ['html', 'css', 'js', 'code'].includes(lesson.defaultTab)) {
      editorTab = lesson.defaultTab;
    } else if (courseMode === 'web-js') {
      editorTab = 'js';
    } else if (
      lesson.track === 'CSS' &&
      (lesson.starterCss || '').trim().length > 0 &&
      (lesson.starterHtml || '').length > 60
    ) {
      editorTab = 'css';
    }

    set({
      html,
      css,
      js,
      code,
      checkResults: [],
      lessonInteracted: false,
      inheritedFromPrev,
      lessonTab: 'theory',
      editorTab,
      loadedLessonKey: key,
    });
  },

  setHtml: (html) => set({ html, lessonInteracted: true }),
  setCss: (css) => set({ css, lessonInteracted: true }),
  setJs: (js) => set({ js, lessonInteracted: true }),
  setCode: (code) => set({ code, lessonInteracted: true }),
  setLessonTab: (lessonTab) => set({ lessonTab }),
  setEditorTab: (editorTab) => set({ editorTab }),
  setCompactTab: (compactTab) => set({ compactTab }),

  runChecks: async (lesson, silent = false, isCompact = false) => {
    const nav = useNavigationStore.getState();
    if (!silent) set({ lessonInteracted: true });
    if (!lesson || !lesson.checks?.length) {
      if (!silent) {
        nav.showToast('В этом уроке нет автопроверок — отметьте его пройденным вручную.', 'info');
      }
      return;
    }
    const seq = ++checkSeq;
    const targetKey = get().loadedLessonKey;
    const { html, css, js, code } = get();
    const res = await executeValidatorChecks(lesson.checks, html, css, js, code);
    if (seq !== checkSeq || get().loadedLessonKey !== targetKey) {
      return;
    }
    set({ checkResults: res });
    const allPassed = res.length > 0 && res.every((r) => r.passed);
    if (allPassed) {
      useProgressStore.getState().markLessonCompleted(lesson);
    } else if (!silent) {
      const left = res.filter((r) => !r.passed).length;
      nav.showToast(`Осталось выполнить проверок: ${left}`, 'info');
      set({ lessonTab: 'tasks', ...(isCompact ? { compactTab: 'lesson' } : {}) });
    }
  },

  resetCode: (lesson) => {
    if (!lesson) return;
    set({
      html: lesson.starterHtml || '',
      css: lesson.starterCss || '',
      js: lesson.starterJs || '',
      code: lesson.starterCode || '',
      checkResults: [],
      inheritedFromPrev: false,
      lessonInteracted: true,
    });
    useNavigationStore
      .getState()
      .showToast(
        lesson.projectId
          ? 'Загружена чистая контрольная точка этого шага.'
          : 'Код урока сброшен к стартовому шаблону.',
        'info'
      );
  },

  applySolution: (lesson) => {
    if (!lesson) return;
    set({
      html: lesson.solutionHtml || '',
      css: lesson.solutionCss || '',
      js: lesson.solutionJs || '',
      code: lesson.solutionCode || '',
      inheritedFromPrev: false,
      lessonInteracted: true,
    });
    useNavigationStore.getState().showToast('Эталонное решение загружено в редактор.', 'info');
  },

  pullPrevStep: (lesson, activeCourse, lessonCodeMap) => {
    if (!lesson?.continuesFrom) return;
    const nav = useNavigationStore.getState();
    const prevSaved = lessonCodeMap?.[lesson.continuesFrom];
    if (prevSaved) {
      set({
        html: prevSaved.html ?? '',
        css: prevSaved.css ?? '',
        js: prevSaved.js ?? '',
        code: prevSaved.code ?? '',
        inheritedFromPrev: true,
        lessonInteracted: true,
        checkResults: [],
      });
      nav.showToast(
        `Код из шага ${(lesson.projectStep || 2) - 1} подтянут в текущий урок.`,
        'ok'
      );
      return;
    }
    const prevLessonObj = (activeCourse?.lessons || []).find((l) => l.id === lesson.continuesFrom);
    if (prevLessonObj) {
      set({
        html: prevLessonObj.solutionHtml || lesson.starterHtml || '',
        css: prevLessonObj.solutionCss || lesson.starterCss || '',
        js: prevLessonObj.solutionJs || lesson.starterJs || '',
        inheritedFromPrev: false,
        lessonInteracted: true,
        checkResults: [],
      });
      nav.showToast('Загружена базовая контрольная точка предыдущего шага.', 'info');
    }
  },

  insertCode: (lang, inserted, courseMode, isCompact, fallbackContext) => {
    const nav = useNavigationStore.getState();
    if (nav.view === 'learn' && courseMode !== 'language') {
      if (courseMode === 'code') {
        set({ code: inserted, lessonInteracted: true });
      } else if (lang === 'css') {
        set({ css: inserted, editorTab: 'css', lessonInteracted: true });
      } else if ((lang === 'js' || lang === 'javascript') && courseMode === 'web-js') {
        set({ js: inserted, editorTab: 'js', lessonInteracted: true });
      } else {
        set({ html: inserted, editorTab: 'html', lessonInteracted: true });
      }
      if (isCompact) set({ compactTab: 'code' });
      nav.showToast('Код вставлен в редактор.');
    } else {
      useProgressStore.getState().switchDomain('code');
      nav.setPlaygroundDraft((prev) => ({
        name: prev?.name || 'Фрагмент из ИИ',
        html: lang === 'html' ? inserted : prev?.html || fallbackContext?.html || '',
        css: lang === 'css' ? inserted : prev?.css || fallbackContext?.css || '',
        stamp: Date.now(),
      }));
      nav.setView('playground');
      nav.showToast('Код открыт в песочнице.');
    }
  },
}));

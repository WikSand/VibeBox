import { create } from 'zustand';
import type { AppView, Course, SettingsTabId, ToastMessage, UpdaterState } from '@/types';
import { platform } from '@/platform';
import { useProgressStore } from './useProgressStore';

export interface PlaygroundDraft {
  name: string;
  html: string;
  css: string;
  stamp: number;
}

interface NavigationState {
  view: AppView;
  sidebarOpen: boolean;
  aiOpen: boolean;
  settingsTab: SettingsTabId | null;
  editingCourse: Course | null;
  playgroundDraft: PlaygroundDraft | null;
  toast: ToastMessage | null;
  updaterState: UpdaterState | null;

  setView: (view: AppView) => void;
  setSidebarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  toggleSidebar: () => void;
  setAiOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  toggleAi: () => void;
  openSettings: (tab?: SettingsTabId) => void;
  closeSettings: () => void;
  setEditingCourse: (course: Course | null) => void;
  setPlaygroundDraft: (
    draft: PlaygroundDraft | null | ((prev: PlaygroundDraft | null) => PlaygroundDraft | null)
  ) => void;
  openPlaygroundSnippet: (snippetOrHtml: string | { name?: string; html?: string; css?: string }, css?: string) => void;
  showToast: (msg: string, type?: ToastMessage['type']) => void;
  clearToast: () => void;
  setUpdaterState: (state: UpdaterState | null) => void;
  hydrateUpdaterState: () => Promise<void>;
  openCourse: (courseId: string, lessonId?: string) => void;
  selectLessonAndOpen: (lessonId: string, canDockSidebars: boolean) => void;
  switchDomainView: (domain: 'code' | 'language', targetView?: AppView | null) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useNavigationStore = create<NavigationState>((set, get) => ({
  view: 'home',
  sidebarOpen: false,
  aiOpen: false,
  settingsTab: null,
  editingCourse: null,
  playgroundDraft: null,
  toast: null,
  updaterState: null,

  setView: (view) => set({ view }),

  setSidebarOpen: (open) =>
    set((s) => ({ sidebarOpen: typeof open === 'function' ? open(s.sidebarOpen) : open })),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setAiOpen: (open) =>
    set((s) => ({ aiOpen: typeof open === 'function' ? open(s.aiOpen) : open })),

  toggleAi: () => set((s) => ({ aiOpen: !s.aiOpen })),

  openSettings: (tab = 'appearance') => set({ settingsTab: tab }),

  closeSettings: () => set({ settingsTab: null }),

  setEditingCourse: (editingCourse) => set({ editingCourse }),

  setPlaygroundDraft: (draft) =>
    set((s) => ({
      playgroundDraft: typeof draft === 'function' ? draft(s.playgroundDraft) : draft,
    })),

  openPlaygroundSnippet: (snippetOrHtml, snippetCss) => {
    const draft: PlaygroundDraft =
      snippetOrHtml && typeof snippetOrHtml === 'object'
        ? {
            name: snippetOrHtml.name || 'Фрагмент кода',
            html: snippetOrHtml.html || '',
            css: snippetOrHtml.css || '',
            stamp: Date.now(),
          }
        : {
            name: 'Пример из урока',
            html: snippetOrHtml || '',
            css: snippetCss || '',
            stamp: Date.now(),
          };
    useProgressStore.getState().switchDomain('code');
    set({ playgroundDraft: draft, view: 'playground' });
    get().showToast('Пример открыт в песочнице.', 'info');
  },

  showToast: (msg, type = 'ok') => {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    const next: ToastMessage = { msg, type, id: Date.now() };
    set({ toast: next });
    toastTimer = setTimeout(() => {
      set((s) => (s.toast?.id === next.id ? { toast: null } : s));
      toastTimer = null;
    }, 3200);
  },

  clearToast: () => {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    set({ toast: null });
  },

  setUpdaterState: (updaterState) => set({ updaterState }),

  hydrateUpdaterState: async () => {
    try {
      const st = await platform.updaterGetState();
      if (st) set({ updaterState: st });
    } catch {
      // ignore
    }
  },

  openCourse: (courseId, lessonId) => {
    useProgressStore.getState().selectCourse(courseId, lessonId);
    set({ view: 'learn' });
  },

  selectLessonAndOpen: (lessonId, canDockSidebars) => {
    useProgressStore.getState().selectLesson(lessonId);
    set((s) => ({
      view: 'learn',
      sidebarOpen: canDockSidebars ? s.sidebarOpen : false,
    }));
  },

  switchDomainView: (domain, targetView = null) => {
    useProgressStore.getState().switchDomain(domain);
    if (targetView) {
      set({ view: targetView });
      return;
    }
    const curView = get().view;
    const codeOnly = new Set<AppView>(['practice', 'playground', 'reference']);
    const langOnly = new Set<AppView>(['dictionary', 'lang-practice', 'dialogue']);
    if (domain === 'language' && codeOnly.has(curView)) {
      set({ view: curView === 'practice' ? 'lang-practice' : 'dictionary' });
    } else if (domain === 'code' && langOnly.has(curView)) {
      set({ view: curView === 'lang-practice' ? 'practice' : 'learn' });
    }
  },
}));

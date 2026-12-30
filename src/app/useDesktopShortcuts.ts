import { useEffect, type MutableRefObject } from 'react';
import { platform } from '@/platform';
import type { AppView, Course, SettingsTabId } from '@/types';

export interface MenuActions {
  toggleTheme?: () => void;
  exportCurrent?: () => void | Promise<void>;
}

interface UseDesktopShortcutsParams {
  view: AppView;
  settingsTab: SettingsTabId | null;
  editingCourse: Course | null;
  sidebarOpen: boolean;
  aiOpen: boolean;
  canDockSidebars: boolean;
  setView: (view: AppView) => void;
  setAiOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setSettingsTab: (tab: SettingsTabId | null) => void;
  setEditingCourse: (course: Course | null) => void;
  setSidebarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  menuActionsRef: MutableRefObject<MenuActions>;
}

export function useDesktopShortcuts({
  view,
  settingsTab,
  editingCourse,
  sidebarOpen,
  aiOpen,
  canDockSidebars,
  setView,
  setAiOpen,
  setSettingsTab,
  setEditingCourse,
  setSidebarOpen,
  menuActionsRef,
}: UseDesktopShortcutsParams): void {
  useEffect(() => {
    const off = platform.onDesktopAction((action) => {
      if (action === 'view:home') setView('home');
      else if (action === 'view:courses') setView('courses');
      else if (action === 'view:learn' || action === 'view:course') setView('learn');
      else if (action === 'view:practice') setView('practice');
      else if (action === 'view:playground') setView('playground');
      else if (action === 'view:reference') setView('reference');
      else if (action === 'view:progress') setView('progress');
      else if (action === 'toggle-ai') setAiOpen((s) => !s);
      else if (action === 'open-settings') setSettingsTab('gemini');
      else if (action === 'open-appearance') setSettingsTab('appearance');
      else if (action === 'open-updates') setSettingsTab('updates');
      else if (action === 'toggle-theme') menuActionsRef.current.toggleTheme?.();
      else if (action === 'export-html') menuActionsRef.current.exportCurrent?.();
    });
    return () => {
      off();
    };
  }, [setView, setAiOpen, setSettingsTab, menuActionsRef]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (settingsTab) setSettingsTab(null);
        else if (editingCourse) setEditingCourse(null);
        else if (sidebarOpen && !canDockSidebars) setSidebarOpen(false);
        else if (aiOpen && !canDockSidebars) setAiOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && view === 'learn') {
        e.preventDefault();
        setSidebarOpen((s) => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    view,
    settingsTab,
    editingCourse,
    sidebarOpen,
    aiOpen,
    canDockSidebars,
    setSettingsTab,
    setEditingCourse,
    setSidebarOpen,
    setAiOpen,
  ]);
}

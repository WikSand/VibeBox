import { useEffect } from 'react';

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
}) {
  useEffect(() => {
    const off = window.desktopAPI?.onAction?.((action) => {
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
      off?.();
    };
  }, [setView, setAiOpen, setSettingsTab, menuActionsRef]);

  useEffect(() => {
    const onKey = (e) => {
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

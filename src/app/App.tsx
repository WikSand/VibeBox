import { useCallback, useEffect, useMemo, useRef } from 'react';
import { getCourseDomain } from '@/content/courses';
import {
  exportCustomCoursesBundle,
  exportProgressBackup,
  exportProjectHtml,
} from '@/services/exportService';
import { applyUiSettings } from '@/services/theme';
import { configureTts } from '@/services/tts';
import {
  selectIsCloudAi,
  useAiStore,
  useDerivedCourseState,
  useLessonWorkspaceStore,
  useNavigationStore,
  useProgressStats,
  useProgressStore,
  useUiPrefs,
} from '@/stores';
import type { AiContext } from '@/types';
import CourseSidebar from '@/features/learn/CourseSidebar';
import AiTutorPanel from '@/features/learn/AiTutorPanel';
import SettingsModal from '@/features/settings/SettingsModal';
import CourseBuilderModal from '@/features/course-builder/CourseBuilderModal';
import OnboardingModal from '@/features/home/OnboardingModal';
import Topbar from './Topbar';
import Statusbar from './Statusbar';
import AppRouter from './AppRouter';
import { useDesktopShortcuts, type MenuActions } from './useDesktopShortcuts';
import { useViewport } from './useViewport';

export default function App() {
  const { vw, isCompact, canDockSidebars } = useViewport();

  const ready = useProgressStore((s) => s.ready);
  const progress = useProgressStore((s) => s.progress);
  const hydrateProgress = useProgressStore((s) => s.hydrate);
  const setProgress = useProgressStore((s) => s.setProgress);
  const changeUi = useProgressStore((s) => s.changeUi);
  const toggleQuickTheme = useProgressStore((s) => s.toggleQuickTheme);
  const updateProfile = useProgressStore((s) => s.updateProfile);
  const saveCourse = useProgressStore((s) => s.saveCourse);
  const saveLessonCode = useProgressStore((s) => s.saveLessonCode);
  const restoreProgress = useProgressStore((s) => s.restoreProgress);

  const aiSettings = useAiStore((s) => s.aiSettings);
  const serverHealth = useAiStore((s) => s.serverHealth);
  const pendingAiPrompt = useAiStore((s) => s.pendingAiPrompt);
  const externalContext = useAiStore((s) => s.externalContext);
  const hydrateAi = useAiStore((s) => s.hydrateAi);
  const saveAi = useAiStore((s) => s.saveAi);
  const setServerHealth = useAiStore((s) => s.setServerHealth);
  const consumePendingPrompt = useAiStore((s) => s.consumePendingPrompt);
  const isCloudAi = useAiStore(selectIsCloudAi);

  const view = useNavigationStore((s) => s.view);
  const setView = useNavigationStore((s) => s.setView);
  const sidebarOpen = useNavigationStore((s) => s.sidebarOpen);
  const setSidebarOpen = useNavigationStore((s) => s.setSidebarOpen);
  const toggleSidebar = useNavigationStore((s) => s.toggleSidebar);
  const aiOpen = useNavigationStore((s) => s.aiOpen);
  const setAiOpen = useNavigationStore((s) => s.setAiOpen);
  const toggleAi = useNavigationStore((s) => s.toggleAi);
  const settingsTab = useNavigationStore((s) => s.settingsTab);
  const openSettings = useNavigationStore((s) => s.openSettings);
  const closeSettings = useNavigationStore((s) => s.closeSettings);
  const editingCourse = useNavigationStore((s) => s.editingCourse);
  const setEditingCourse = useNavigationStore((s) => s.setEditingCourse);
  const toast = useNavigationStore((s) => s.toast);
  const showToast = useNavigationStore((s) => s.showToast);
  const updaterState = useNavigationStore((s) => s.updaterState);
  const setUpdaterState = useNavigationStore((s) => s.setUpdaterState);
  const hydrateUpdaterState = useNavigationStore((s) => s.hydrateUpdaterState);
  const selectLessonAndOpen = useNavigationStore((s) => s.selectLessonAndOpen);
  const switchDomainView = useNavigationStore((s) => s.switchDomainView);

  const html = useLessonWorkspaceStore((s) => s.html);
  const css = useLessonWorkspaceStore((s) => s.css);
  const js = useLessonWorkspaceStore((s) => s.js);
  const code = useLessonWorkspaceStore((s) => s.code);
  const checkResults = useLessonWorkspaceStore((s) => s.checkResults);
  const lessonInteracted = useLessonWorkspaceStore((s) => s.lessonInteracted);
  const lessonTab = useLessonWorkspaceStore((s) => s.lessonTab);
  const syncWithLesson = useLessonWorkspaceStore((s) => s.syncWithLesson);
  const runChecks = useLessonWorkspaceStore((s) => s.runChecks);
  const insertCode = useLessonWorkspaceStore((s) => s.insertCode);

  const { allCourses, activeCourse, activeDomain, courseMode, currentLesson } =
    useDerivedCourseState();
  const { uiSettings } = useUiPrefs();
  const stats = useProgressStats();

  const sidePreview = uiSettings.previewSide === 'right' && !isCompact && vw >= 1180;

  useEffect(() => {
    void hydrateProgress();
    void hydrateAi();
    void hydrateUpdaterState();
  }, [hydrateProgress, hydrateAi, hydrateUpdaterState]);

  useEffect(() => {
    if (!ready) return;
    applyUiSettings(uiSettings);
    configureTts(uiSettings);
    document.title = `${uiSettings.brandName || 'VibeBox'} — Платформа обучения`;
  }, [ready, uiSettings]);

  useEffect(() => {
    if (!ready) return;
    if (progress.xp !== stats.xp || progress.streakDays !== stats.streakDays) {
      setProgress((prev) => ({
        ...prev,
        xp: stats.xp,
        streakDays: stats.streakDays,
      }));
    }
  }, [ready, stats.xp, stats.streakDays, progress.xp, progress.streakDays, setProgress]);

  useEffect(() => {
    if (!ready || !currentLesson || !activeCourse) return;
    syncWithLesson(currentLesson, activeCourse.id, courseMode, progress.lessonCode);
  }, [ready, activeCourse, currentLesson, courseMode, progress.lessonCode, syncWithLesson]);

  useEffect(() => {
    if (!ready || !currentLesson) return;
    const latest = { lessonId: currentLesson.id, html, css, js, code };
    const t = setTimeout(() => {
      saveLessonCode(latest.lessonId, {
        html: latest.html,
        css: latest.css,
        js: latest.js,
        code: latest.code,
      });
    }, 600);
    return () => {
      clearTimeout(t);
      if (useLessonWorkspaceStore.getState().lessonInteracted) {
        saveLessonCode(latest.lessonId, {
          html: latest.html,
          css: latest.css,
          js: latest.js,
          code: latest.code,
        });
      }
    };
  }, [ready, currentLesson, html, css, js, code, saveLessonCode]);

  useEffect(() => {
    if (
      !ready ||
      view !== 'learn' ||
      courseMode === 'language' ||
      lessonTab !== 'tasks' ||
      uiSettings.autoCheck !== true ||
      !lessonInteracted ||
      !currentLesson
    ) {
      return;
    }
    const t = setTimeout(() => {
      void runChecks(currentLesson, true, isCompact);
    }, 900);
    return () => clearTimeout(t);
  }, [
    ready,
    view,
    courseMode,
    lessonTab,
    uiSettings.autoCheck,
    lessonInteracted,
    currentLesson,
    isCompact,
    html,
    css,
    js,
    code,
    runChecks,
  ]);

  const menuActionsRef = useRef<MenuActions>({});
  menuActionsRef.current = {
    toggleTheme: toggleQuickTheme,
    exportCurrent: async () => {
      if (view === 'playground') {
        const msg = await exportProjectHtml({
          html: externalContext.html ?? '',
          css: externalContext.css ?? '',
          js: '',
          filename: 'playground.html',
        });
        if (msg) showToast(msg);
        return;
      }
      if (courseMode === 'web-js' || courseMode === 'html-css') {
        const msg = await exportProjectHtml({
          html,
          css,
          js,
          filename: `${currentLesson?.id || 'lesson'}.html`,
        });
        if (msg) showToast(msg);
      } else {
        showToast('Экспорт в HTML доступен только для веб-проектов.', 'info');
      }
    },
  };

  const handleSetSettingsTab = useCallback(
    (t: Parameters<typeof openSettings>[0] | null) => {
      if (t) openSettings(t);
      else closeSettings();
    },
    [openSettings, closeSettings]
  );

  useDesktopShortcuts({
    view,
    settingsTab,
    editingCourse,
    sidebarOpen,
    aiOpen,
    canDockSidebars,
    setView,
    setAiOpen,
    setSettingsTab: handleSetSettingsTab,
    setEditingCourse,
    setSidebarOpen,
    menuActionsRef,
  });

  const aiContext = useMemo<AiContext>(() => {
    if (view === 'learn' && currentLesson) {
      return {
        mode: courseMode,
        courseTitle: activeCourse?.title,
        codeLang: activeCourse?.codeLang,
        lesson: currentLesson,
        html,
        css,
        js,
        code,
        checkResults,
      };
    }
    return {
      mode: externalContext.mode || courseMode,
      courseTitle: externalContext.courseTitle ?? activeCourse?.title,
      codeLang: externalContext.codeLang ?? activeCourse?.codeLang,
      lesson: externalContext.lesson ?? null,
      html: externalContext.html ?? '',
      css: externalContext.css ?? '',
      js: externalContext.js ?? '',
      code: externalContext.code ?? '',
      checkResults: externalContext.checkResults ?? [],
    };
  }, [
    view,
    currentLesson,
    activeCourse?.title,
    activeCourse?.codeLang,
    courseMode,
    html,
    css,
    js,
    code,
    checkResults,
    externalContext,
  ]);

  const completedInActiveCourse = useMemo(() => {
    if (!activeCourse) return 0;
    const setIds = new Set(progress.completedLessons);
    return activeCourse.lessons.filter((l) => setIds.has(l.id)).length;
  }, [activeCourse, progress.completedLessons]);

  if (!ready) {
    return (
      <div className="app-shell">
        <div className="splash-screen">Загрузка учебной среды...</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Topbar
        view={view}
        activeDomain={activeDomain}
        brandLabel={uiSettings.brandName || 'VibeBox'}
        activeCourse={activeCourse}
        sidebarOpen={sidebarOpen}
        aiOpen={aiOpen}
        isCloudAi={isCloudAi}
        themeMode={progress.theme}
        lemmasDue={stats.lemmasDue}
        onToggleSidebar={toggleSidebar}
        onGoHome={() => setView('home')}
        onSelectDomain={(dom) => switchDomainView(dom)}
        onSelectView={(v) => setView(v)}
        onEditCourse={() => {
          if (activeCourse && !activeCourse.builtIn) {
            setEditingCourse(activeCourse);
          }
        }}
        onToggleAi={toggleAi}
        onToggleTheme={toggleQuickTheme}
        onOpenSettings={() => openSettings('appearance')}
      />

      <div className="main-frame">
        {view === 'learn' && sidebarOpen && canDockSidebars && activeCourse && (
          <CourseSidebar
            course={activeCourse}
            currentLessonId={currentLesson?.id || ''}
            completedLessons={progress.completedLessons}
            xp={stats.xp}
            streakDays={stats.streakDays}
            onSelectLesson={(id) => selectLessonAndOpen(id, canDockSidebars)}
            onOpenCatalog={() => setView('courses')}
            onEditCourse={
              !activeCourse.builtIn ? () => setEditingCourse(activeCourse) : null
            }
            onClose={() => setSidebarOpen(false)}
          />
        )}

        <main className="view-host">
          <AppRouter
            isCompact={isCompact}
            sidePreview={sidePreview}
            canDockSidebars={canDockSidebars}
          />
        </main>

        {aiOpen && canDockSidebars && (
          <AiTutorPanel
            aiSettings={aiSettings}
            serverHealth={serverHealth}
            context={aiContext}
            pendingPrompt={pendingAiPrompt}
            onConsumePendingPrompt={consumePendingPrompt}
            onOpenSettings={() => openSettings('gemini')}
            onClose={() => setAiOpen(false)}
            onInsertCode={(lang, inserted) =>
              insertCode(lang, inserted, courseMode, isCompact, externalContext)
            }
          />
        )}
      </div>

      {view === 'learn' && sidebarOpen && !canDockSidebars && activeCourse && (
        <div
          className="drawer-backdrop left"
          onMouseDown={() => setSidebarOpen(false)}
        >
          <div className="drawer-slot" onMouseDown={(e) => e.stopPropagation()}>
            <CourseSidebar
              isDrawer
              course={activeCourse}
              currentLessonId={currentLesson?.id || ''}
              completedLessons={progress.completedLessons}
              xp={stats.xp}
              streakDays={stats.streakDays}
              onSelectLesson={(id) => selectLessonAndOpen(id, canDockSidebars)}
              onOpenCatalog={() => {
                setSidebarOpen(false);
                setView('courses');
              }}
              onEditCourse={
                !activeCourse.builtIn
                  ? () => {
                      setSidebarOpen(false);
                      setEditingCourse(activeCourse);
                    }
                  : null
              }
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {aiOpen && !canDockSidebars && (
        <div
          className="drawer-backdrop right"
          onMouseDown={() => setAiOpen(false)}
        >
          <div className="drawer-slot" onMouseDown={(e) => e.stopPropagation()}>
            <AiTutorPanel
              isDrawer
              aiSettings={aiSettings}
              serverHealth={serverHealth}
              context={aiContext}
              pendingPrompt={pendingAiPrompt}
              onConsumePendingPrompt={consumePendingPrompt}
              onOpenSettings={() => {
                setAiOpen(false);
                openSettings('gemini');
              }}
              onClose={() => setAiOpen(false)}
              onInsertCode={(lang, inserted) =>
                insertCode(lang, inserted, courseMode, isCompact, externalContext)
              }
            />
          </div>
        </div>
      )}

      {settingsTab && (
        <SettingsModal
          initialTab={settingsTab}
          aiSettings={aiSettings}
          uiSettings={uiSettings}
          serverHealth={serverHealth}
          onUpdateServerHealth={setServerHealth}
          customCoursesCount={(progress.customCourses || []).length}
          onChangeUi={changeUi}
          onSaveAi={saveAi}
          onExportBackup={() => {
            exportProgressBackup(progress);
            showToast('Резервная копия сохранена.');
          }}
          onImportBackup={(imported) => restoreProgress(imported)}
          onExportCoursesOnly={() => {
            exportCustomCoursesBundle(progress.customCourses || []);
            showToast('Пакет курсов экспортирован.');
          }}
          onVersionChanged={(st) => {
            if (st) setUpdaterState(st);
          }}
          onClose={closeSettings}
        />
      )}

      {editingCourse && (
        <CourseBuilderModal
          initialCourse={editingCourse}
          aiSettings={aiSettings}
          serverHealth={serverHealth}
          onSave={(savedCourse) => {
            saveCourse(savedCourse);
            if (getCourseDomain(savedCourse) === 'language') {
              setView('learn');
            }
            setEditingCourse(null);
          }}
          onClose={() => setEditingCourse(null)}
        />
      )}

      {ready && !progress.profile?.onboardingDone && (
        <OnboardingModal
          brandName={uiSettings.brandName}
          onComplete={(profileData) => {
            updateProfile(profileData);
            showToast('Профиль настроен! Удачной учёбы.');
          }}
          onSkip={() => updateProfile({ onboardingDone: true })}
        />
      )}

      <Statusbar
        courseBadge={activeCourse?.badge || 'HTML/CSS'}
        completedCount={completedInActiveCourse}
        totalInCourse={activeCourse?.lessons?.length || 0}
        xp={stats.xp}
        isCloudAi={isCloudAi}
        model={aiSettings.model}
        appVersion={updaterState?.activeVersion || updaterState?.bundledVersion || __APP_VERSION__}
        isPatched={Boolean(updaterState?.isPatched)}
        onOpenCourses={() => setView('courses')}
        onOpenGeminiSettings={() => openSettings('gemini')}
        onOpenUpdates={() => openSettings('updates')}
      />

      {toast && (
        <div className={`toast ${toast.type}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  );
}

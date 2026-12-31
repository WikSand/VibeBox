import { lazy, Suspense } from 'react';
import { createBlankCourse, getCourseDomain } from '@/content/courses';
import { exportProjectFolder, exportProjectHtml } from '@/services/exportService';
import {
  useAiStore,
  useDerivedCourseState,
  useLessonWorkspaceStore,
  useNavigationStore,
  useProgressStats,
  useProgressStore,
  useUiPrefs,
} from '@/stores';
import HomeView from '@/features/home/HomeView';

const CoursesHubView = lazy(() => import('@/features/courses-hub/CoursesHubView'));
const LearnStudio = lazy(() => import('@/features/learn/LearnStudio'));
const LanguageLessonView = lazy(() => import('@/features/language/LanguageLessonView'));
const DictionaryView = lazy(() => import('@/features/language/dictionary/DictionaryView'));
const LanguagePracticeView = lazy(() => import('@/features/language/LanguagePracticeView'));
const AiDialogueView = lazy(() => import('@/features/language/AiDialogueView'));
const PracticeView = lazy(() => import('@/features/practice/PracticeView'));
const PlaygroundView = lazy(() => import('@/features/playground/PlaygroundView'));
const ReferenceView = lazy(() => import('@/features/reference/ReferenceView'));
const ProgressView = lazy(() => import('@/features/progress/ProgressView'));

interface AppRouterProps {
  isCompact: boolean;
  sidePreview: boolean;
  canDockSidebars: boolean;
}

export default function AppRouter({
  isCompact,
  sidePreview,
  canDockSidebars,
}: AppRouterProps) {
  const view = useNavigationStore((s) => s.view);
  const setView = useNavigationStore((s) => s.setView);
  const setSidebarOpen = useNavigationStore((s) => s.setSidebarOpen);
  const setEditingCourse = useNavigationStore((s) => s.setEditingCourse);
  const openSettings = useNavigationStore((s) => s.openSettings);
  const openCourse = useNavigationStore((s) => s.openCourse);
  const selectLessonAndOpen = useNavigationStore((s) => s.selectLessonAndOpen);
  const switchDomainView = useNavigationStore((s) => s.switchDomainView);
  const playgroundDraft = useNavigationStore((s) => s.playgroundDraft);
  const openPlaygroundSnippet = useNavigationStore((s) => s.openPlaygroundSnippet);
  const showToast = useNavigationStore((s) => s.showToast);

  const progress = useProgressStore((s) => s.progress);
  const lemmaSummary = useProgressStore((s) => s.lemmaSummary);
  const refreshLemmaSummary = useProgressStore((s) => s.refreshLemmaSummary);
  const duplicateCourse = useProgressStore((s) => s.duplicateCourse);
  const deleteCourse = useProgressStore((s) => s.deleteCourse);
  const importCourse = useProgressStore((s) => s.importCourse);
  const saveDrillCode = useProgressStore((s) => s.saveDrillCode);
  const completeDrill = useProgressStore((s) => s.completeDrill);
  const completeSelector = useProgressStore((s) => s.completeSelector);
  const completeFlashcard = useProgressStore((s) => s.completeFlashcard);
  const savePlaygroundProject = useProgressStore((s) => s.savePlaygroundProject);
  const deletePlaygroundProject = useProgressStore((s) => s.deletePlaygroundProject);
  const addLemmaToSrs = useProgressStore((s) => s.addLemmaToSrs);
  const addBatchLemmasToSrs = useProgressStore((s) => s.addBatchLemmasToSrs);
  const removeLemmaSrs = useProgressStore((s) => s.removeLemmaSrs);
  const reviewLemma = useProgressStore((s) => s.reviewLemma);
  const completeLanguageLesson = useProgressStore((s) => s.completeLanguageLesson);
  const recordQuizScore = useProgressStore((s) => s.recordQuizScore);
  const restoreProgress = useProgressStore((s) => s.restoreProgress);
  const resetProgress = useProgressStore((s) => s.resetProgress);

  const aiSettings = useAiStore((s) => s.aiSettings);
  const serverHealth = useAiStore((s) => s.serverHealth);
  const askAi = useAiStore((s) => s.askAi);
  const setExternalContext = useAiStore((s) => s.setExternalContext);

  const setLessonTab = useLessonWorkspaceStore((s) => s.setLessonTab);
  const { allCourses, activeCourse, activeDomain, courseMode, currentLesson, prevLesson, nextLesson } =
    useDerivedCourseState();
  const { uiSettings, activePreset, editorPrefs } = useUiPrefs();
  const stats = useProgressStats();

  const renderView = () => {
    if (view === 'home') {
      return (
        <HomeView
          brandName={uiSettings.brandName}
          profile={progress.profile}
          activeDomain={activeDomain}
          activeCourse={activeCourse}
          currentLesson={currentLesson}
          courses={allCourses}
          stats={stats}
          lemmaSummary={lemmaSummary}
          onContinueLesson={() => setView('learn')}
          onSelectDomain={(dom, targetView) => switchDomainView(dom, targetView)}
          onNavigate={(v) => setView(v)}
          onCreateCourse={() => setEditingCourse(createBlankCourse())}
        />
      );
    }

    if (view === 'courses') {
      return (
        <CoursesHubView
          courses={allCourses}
          activeCourseId={activeCourse?.id || ''}
          completedLessons={progress.completedLessons}
          aiSettings={aiSettings}
          serverHealth={serverHealth}
          onOpenCourse={(courseId) => openCourse(courseId)}
          onCreateCourse={() => setEditingCourse(createBlankCourse())}
          onEditCourse={(id) => {
            const found = allCourses.find((c) => c.id === id);
            if (found) setEditingCourse(found);
          }}
          onDuplicateCourse={duplicateCourse}
          onDeleteCourse={deleteCourse}
          onImportCourse={(course, openImmediately) => {
            importCourse(course, openImmediately);
            if (openImmediately) setView('learn');
          }}
          onOpenSettings={(tab) => openSettings(tab || 'gemini')}
        />
      );
    }

    if (view === 'learn' && courseMode === 'language' && currentLesson && activeCourse) {
      return (
        <LanguageLessonView
          course={activeCourse}
          lesson={currentLesson}
          totalLessons={activeCourse.lessons.length}
          prevLesson={prevLesson}
          nextLesson={nextLesson}
          isCompleted={progress.completedLessons.includes(currentLesson.id)}
          isCompact={isCompact}
          quizBest={progress.quizScores?.[currentLesson.id]}
          lemmaSrs={progress.lemmaSrs}
          onOpenCurriculum={() => setSidebarOpen((s) => !s)}
          onSelectLesson={(id) => selectLessonAndOpen(id, canDockSidebars)}
          onCompleteLesson={() => completeLanguageLesson(currentLesson)}
          onAddLemmaToSrs={addLemmaToSrs}
          onQuizFinish={(lessonId, score, total) => recordQuizScore(lessonId, score, total)}
          onAskAi={(prompt) => askAi(prompt)}
        />
      );
    }

    if (view === 'learn') {
      return (
        <LearnStudio
          isCompact={isCompact}
          sidePreview={sidePreview}
          canDockSidebars={canDockSidebars}
        />
      );
    }

    if (view === 'dictionary') {
      return (
        <DictionaryView
          lemmaSrs={progress.lemmaSrs}
          onReviewLemma={reviewLemma}
          onAddToSrs={addLemmaToSrs}
          onAddBatchToSrs={addBatchLemmasToSrs}
          onRemoveLemmaSrs={removeLemmaSrs}
          onLemmasChanged={() => {
            void refreshLemmaSummary();
          }}
        />
      );
    }

    if (view === 'lang-practice') {
      return <LanguagePracticeView onReviewLemma={reviewLemma} />;
    }

    if (view === 'dialogue') {
      return (
        <AiDialogueView
          aiSettings={aiSettings}
          serverHealth={serverHealth}
          onOpenSettings={() => openSettings('gemini')}
        />
      );
    }

    if (view === 'practice') {
      return (
        <PracticeView
          theme={activePreset.mode}
          isCompact={isCompact}
          editorPrefs={editorPrefs}
          aiSettings={aiSettings}
          serverHealth={serverHealth}
          completedDrills={progress.completedDrills}
          completedSelectors={progress.completedSelectors}
          completedFlashcards={progress.completedFlashcards}
          drillCode={progress.drillCode}
          onSaveDrillCode={saveDrillCode}
          onCompleteDrill={completeDrill}
          onCompleteSelector={completeSelector}
          onCompleteFlashcard={completeFlashcard}
          onOpenSettings={() => openSettings('gemini')}
          onOpenInPlayground={openPlaygroundSnippet}
          onSyncContext={setExternalContext}
        />
      );
    }

    if (view === 'playground') {
      return (
        <PlaygroundView
          theme={activePreset.mode}
          isCompact={isCompact}
          editorPrefs={editorPrefs}
          initialDraft={playgroundDraft}
          savedProjects={progress.savedProjects}
          onSaveProject={savePlaygroundProject}
          onDeleteProject={deletePlaygroundProject}
          onExportHtml={async (name, h, c) => {
            const m = await exportProjectHtml({ html: h, css: c, filename: `${name}.html` });
            if (m) showToast(m);
          }}
          onExportFolder={async (name, h, c) => {
            const m = await exportProjectFolder({ html: h, css: c, name });
            if (m) showToast(m);
          }}
          onSyncContext={setExternalContext}
          onAskAi={(prompt) => askAi(prompt)}
        />
      );
    }

    if (view === 'reference') {
      return <ReferenceView onOpenInPlayground={openPlaygroundSnippet} />;
    }

    return (
      <ProgressView
        courses={allCourses}
        progress={progress}
        stats={stats}
        lemmaSummary={lemmaSummary}
        onOpenLesson={(courseId, lessonId) => {
          if (courseId && courseId !== activeCourse?.id) {
            openCourse(courseId, lessonId);
          } else {
            selectLessonAndOpen(lessonId, canDockSidebars);
            setView('learn');
          }
          const owner = allCourses.find((c) => c.id === courseId);
          if (!owner || getCourseDomain(owner) !== 'language') {
            setLessonTab('theory');
          }
        }}
        onImportProgress={(imported) => restoreProgress(imported, 'Прогресс восстановлен из файла!')}
        onResetProgress={resetProgress}
      />
    );
  };

  return (
    <Suspense fallback={<div className="splash-screen">Загрузка раздела...</div>}>
      {renderView()}
    </Suspense>
  );
}

import { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Download,
  Eye,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { CODE_LANGUAGES } from '@/content/courses';
import { exportProjectFolder, exportProjectHtml } from '@/services/exportService';
import {
  useAiStore,
  useDerivedCourseState,
  useLessonWorkspaceStore,
  useNavigationStore,
  useProgressStore,
  useUiPrefs,
} from '@/stores';
import CodeEditor from '@/shared/CodeEditor';
import PreviewPane from '@/shared/PreviewPane';
import WorkspaceCanvas, { type WorkspacePaneDef } from '@/shared/workspace/WorkspaceCanvas';
import LessonPane from './lesson-pane/LessonPane';

function getCodeFilename(codeLang = 'javascript') {
  const found = CODE_LANGUAGES.find((l) => l.id === codeLang);
  return found?.ext ? `main.${found.ext}` : 'code.txt';
}

export default function LearnStudio({
  isCompact,
  sidePreview,
  canDockSidebars,
}: {
  isCompact: boolean;
  sidePreview: boolean;
  canDockSidebars: boolean;
}) {
  const { activeCourse, courseMode, currentLesson, prevLesson, nextLesson } =
    useDerivedCourseState();
  const { activePreset, editorPrefs } = useUiPrefs();

  const completedLessons = useProgressStore((s) => s.progress.completedLessons);
  const quizScores = useProgressStore((s) => s.progress.quizScores);
  const completedLessonCards = useProgressStore((s) => s.progress.completedLessonCards);
  const lessonCodeMap = useProgressStore((s) => s.progress.lessonCode);
  const toggleLessonComplete = useProgressStore((s) => s.toggleLessonComplete);
  const masterLessonCard = useProgressStore((s) => s.masterLessonCard);
  const completeLessonViaCards = useProgressStore((s) => s.completeLessonViaCards);
  const recordQuizScore = useProgressStore((s) => s.recordQuizScore);

  const setSidebarOpen = useNavigationStore((s) => s.setSidebarOpen);
  const showToast = useNavigationStore((s) => s.showToast);
  const openPlaygroundSnippet = useNavigationStore((s) => s.openPlaygroundSnippet);
  const selectLessonAndOpen = useNavigationStore((s) => s.selectLessonAndOpen);

  const askAi = useAiStore((s) => s.askAi);

  const html = useLessonWorkspaceStore((s) => s.html);
  const css = useLessonWorkspaceStore((s) => s.css);
  const js = useLessonWorkspaceStore((s) => s.js);
  const code = useLessonWorkspaceStore((s) => s.code);
  const checkResults = useLessonWorkspaceStore((s) => s.checkResults);
  const inheritedFromPrev = useLessonWorkspaceStore((s) => s.inheritedFromPrev);
  const lessonTab = useLessonWorkspaceStore((s) => s.lessonTab);
  const editorTab = useLessonWorkspaceStore((s) => s.editorTab);
  const setLessonTab = useLessonWorkspaceStore((s) => s.setLessonTab);
  const setEditorTab = useLessonWorkspaceStore((s) => s.setEditorTab);
  const setHtml = useLessonWorkspaceStore((s) => s.setHtml);
  const setCss = useLessonWorkspaceStore((s) => s.setCss);
  const setJs = useLessonWorkspaceStore((s) => s.setJs);
  const setCode = useLessonWorkspaceStore((s) => s.setCode);
  const runChecks = useLessonWorkspaceStore((s) => s.runChecks);
  const resetCode = useLessonWorkspaceStore((s) => s.resetCode);
  const applySolution = useLessonWorkspaceStore((s) => s.applySolution);
  const pullPrevStep = useLessonWorkspaceStore((s) => s.pullPrevStep);
  const insertCode = useLessonWorkspaceStore((s) => s.insertCode);

  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setConfirmReset(false);
  }, [currentLesson?.id]);

  if (!currentLesson || !activeCourse) return null;

  const totalInCourse = activeCourse.lessons?.length || 0;
  const isCompleted = completedLessons.includes(currentLesson.id);
  const supportsPreview = courseMode === 'html-css' || courseMode === 'web-js';
  const supportsEditor = courseMode !== 'theory';

  const handleExportHtml = async (filename: string) => {
    const msg = await exportProjectHtml({ html, css, js, filename });
    if (msg) showToast(msg);
  };

  const handleExportFolder = async (name: string) => {
    const msg = await exportProjectFolder({ html, css, js, name });
    if (msg) showToast(msg);
  };

  const lessonNode = (
    <LessonPane
      courseMode={courseMode}
      courseTitle={activeCourse.title}
      lesson={currentLesson}
      totalLessons={totalInCourse}
      activeTab={lessonTab}
      onTabChange={setLessonTab}
      checkResults={checkResults}
      isCompleted={isCompleted}
      quizBest={quizScores?.[currentLesson.id]}
      onOpenCurriculum={() => setSidebarOpen(true)}
      onRunChecks={() => runChecks(currentLesson, false, isCompact)}
      onToggleComplete={() => toggleLessonComplete(currentLesson)}
      onResetCode={() => resetCode(currentLesson)}
      onApplySolution={() => applySolution(currentLesson)}
      onTrySnippet={openPlaygroundSnippet}
      onInsertCode={(lang, snippet) => insertCode(lang, snippet, courseMode, isCompact)}
      onAskAi={askAi}
      onQuizFinish={recordQuizScore}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      onSelectLesson={(id) => selectLessonAndOpen(id, canDockSidebars)}
      masteredCardIds={completedLessonCards?.[currentLesson.id] || []}
      onMasterCard={masterLessonCard}
      onCompleteAllCards={(lessonId) => {
        if (currentLesson.id === lessonId) completeLessonViaCards(currentLesson);
      }}
      inheritedFromPrev={inheritedFromPrev}
      onPullPrevStep={() => pullPrevStep(currentLesson, activeCourse, lessonCodeMap)}
      onExportProjectHtml={() =>
        handleExportHtml(`${currentLesson.projectFilename || `lesson-${currentLesson.num}`}.html`)
      }
      onExportProjectFolder={() =>
        handleExportFolder(currentLesson.projectFilename || `lesson-${currentLesson.num}`)
      }
    />
  );

  if (courseMode === 'theory' || currentLesson.theoryOnly) {
    return (
      <div className="learn-studio theory-only">
        <section className="lesson-col">{lessonNode}</section>
      </div>
    );
  }

  const editorNode = (
    <div className="editor-pane" style={{ flex: 1 }}>
      <div className="pane-toolbar">
        <div className="file-tabs">
          {(courseMode === 'html-css' || courseMode === 'web-js') && (
            <>
              <button
                type="button"
                className={`file-tab html ${editorTab === 'html' ? 'active' : ''}`}
                onClick={() => setEditorTab('html')}
              >
                <span className="dot" /> index.html
              </button>
              <button
                type="button"
                className={`file-tab css ${editorTab === 'css' ? 'active' : ''}`}
                onClick={() => setEditorTab('css')}
              >
                <span className="dot" /> style.css
              </button>
            </>
          )}
          {courseMode === 'web-js' && (
            <button
              type="button"
              className={`file-tab js ${editorTab === 'js' ? 'active' : ''}`}
              onClick={() => setEditorTab('js')}
            >
              <span className="dot" /> script.js
            </button>
          )}
          {courseMode === 'code' && (
            <span className="file-tab active">
              <span className="dot" style={{ background: activeCourse.accent }} />
              {getCodeFilename(activeCourse.codeLang)}
            </span>
          )}
        </div>
        <div className="pane-toolbar-right">
          {currentLesson.continuesFrom && (
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() => pullPrevStep(currentLesson, activeCourse, lessonCodeMap)}
              title="Подтянуть ваш актуальный код из предыдущего шага проекта"
            >
              <RefreshCw size={12} /> Из шага {(currentLesson.projectStep || 2) - 1}
            </button>
          )}
          {currentLesson.isProjectFinal && (
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() =>
                handleExportHtml(
                  `${currentLesson.projectFilename || `lesson-${currentLesson.num}`}.html`
                )
              }
              title="Скачать готовый проект"
            >
              <Download size={12} /> Проект
            </button>
          )}
          {!confirmReset ? (
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => setConfirmReset(true)}
              title={
                currentLesson.projectId
                  ? 'Сбросить к контрольной точке этого шага'
                  : 'Сбросить код к шаблону'
              }
            >
              <RotateCcw size={13} />
            </button>
          ) : (
            <div className="confirm-inline">
              <button
                type="button"
                className="btn-danger-xs"
                onClick={() => {
                  resetCode(currentLesson);
                  setConfirmReset(false);
                }}
              >
                Сбросить
              </button>
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setConfirmReset(false)}
              >
                Отмена
              </button>
            </div>
          )}
          {(currentLesson.checks?.length || 0) > 0 ? (
            <button
              type="button"
              className="btn-run"
              onClick={() => runChecks(currentLesson, false, isCompact)}
              title="Проверить задание (Ctrl+Enter)"
            >
              <Play size={12} />
              <span>Проверить</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-run"
              onClick={() => toggleLessonComplete(currentLesson)}
            >
              <CheckCircle2 size={12} />
              <span>{isCompleted ? 'Пройден' : 'Готово'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="editor-body">
        {courseMode === 'code' ? (
          <CodeEditor
            docKey={`${currentLesson.id}:code`}
            value={code}
            onChange={setCode}
            language={activeCourse.codeLang || 'plain'}
            theme={activePreset.mode}
            {...editorPrefs}
            onRun={() => runChecks(currentLesson, false, isCompact)}
          />
        ) : (
          <CodeEditor
            docKey={`${currentLesson.id}:${editorTab}`}
            value={editorTab === 'html' ? html : editorTab === 'css' ? css : js}
            onChange={
              editorTab === 'html' ? setHtml : editorTab === 'css' ? setCss : setJs
            }
            language={editorTab === 'js' ? 'javascript' : editorTab}
            theme={activePreset.mode}
            {...editorPrefs}
            onRun={() => runChecks(currentLesson, false, isCompact)}
          />
        )}
      </div>
    </div>
  );

  const previewNode = (
    <PreviewPane
      html={html}
      css={css}
      js={js}
      showConsole={courseMode === 'web-js'}
      title="Живое превью"
      onExport={() =>
        handleExportHtml(`${currentLesson.projectFilename || `lesson-${currentLesson.num}`}.html`)
      }
    />
  );

  const panes = useMemo<WorkspacePaneDef[]>(() => {
    const list: WorkspacePaneDef[] = [
      {
        id: 'lesson',
        title: `Урок ${currentLesson.num}`,
        icon: BookOpen,
        accent: activeCourse.accent || '#5865f2',
        content: lessonNode,
      },
    ];
    if (supportsEditor) {
      list.push({
        id: 'editor',
        title: 'Редактор кода',
        icon: Code2,
        accent: '#f97316',
        content: editorNode,
      });
    }
    if (supportsPreview) {
      list.push({
        id: 'preview',
        title: 'Превью',
        icon: Eye,
        accent: '#38bdf8',
        content: previewNode,
      });
    }
    return list;
  }, [
    currentLesson.num,
    activeCourse.accent,
    supportsEditor,
    supportsPreview,
    lessonNode,
    editorNode,
    previewNode,
  ]);

  return (
    <WorkspaceCanvas
      storageKey={`learn-${courseMode}`}
      panes={panes}
      defaultLayout={sidePreview && panes.length === 3 ? 'columns' : 'split'}
      isCompact={isCompact}
    />
  );
}

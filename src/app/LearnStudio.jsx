import React, { useState, useEffect, useMemo } from 'react';
import { Play, RotateCcw, CheckCircle2, BookOpen, Code2, Eye, RefreshCw, Download } from 'lucide-react';
import { CODE_LANGUAGES } from '../data/courses';
import LessonPane from '../features/lesson-workspace/LessonPane';
import CodeEditor from '../shared/CodeEditor';
import PreviewPane from '../shared/PreviewPane';
import WorkspaceCanvas from '../shared/WorkspaceCanvas';

function getCodeFilename(codeLang = 'javascript') {
  const found = CODE_LANGUAGES.find((l) => l.id === codeLang);
  return found?.ext ? `main.${found.ext}` : 'code.txt';
}

export default function LearnStudio({
  activeCourse,
  courseMode,
  currentLesson,
  totalInCourse,
  prevLesson,
  nextLesson,
  lessonTab,
  editorTab,
  isCompact,
  sidePreview,
  activePreset,
  editorPrefs,
  progress,
  html,
  css,
  js,
  code,
  checkResults,
  onLessonTabChange,
  onEditorTabChange,
  onHtmlChange,
  onCssChange,
  onJsChange,
  onCodeChange,
  onOpenCurriculum,
  onRunChecks,
  onToggleComplete,
  onResetCode,
  onApplySolution,
  onTrySnippet,
  onInsertCode,
  onAskAi,
  onQuizFinish,
  onSelectLesson,
  onExportHtml,
  onExportFolder,
  masteredCardIds = [],
  onMasterCard,
  onCompleteAllCards,
  inheritedFromPrev = false,
  onPullPrevStep,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setConfirmReset(false);
  }, [currentLesson?.id]);

  const isCompleted = progress.completedLessons.includes(currentLesson.id);
  const supportsPreview = courseMode === 'html-css' || courseMode === 'web-js';
  const supportsEditor = courseMode !== 'theory';

  const lessonNode = (
    <LessonPane
      courseMode={courseMode}
      courseTitle={activeCourse.title}
      lesson={currentLesson}
      totalLessons={totalInCourse}
      activeTab={lessonTab}
      onTabChange={onLessonTabChange}
      checkResults={checkResults}
      isCompleted={isCompleted}
      quizBest={progress.quizScores?.[currentLesson.id]}
      onOpenCurriculum={onOpenCurriculum}
      onRunChecks={() => onRunChecks(false)}
      onToggleComplete={onToggleComplete}
      onResetCode={onResetCode}
      onApplySolution={onApplySolution}
      onTrySnippet={onTrySnippet}
      onInsertCode={onInsertCode}
      onAskAi={onAskAi}
      onQuizFinish={onQuizFinish}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      onSelectLesson={onSelectLesson}
      masteredCardIds={masteredCardIds}
      onMasterCard={onMasterCard}
      onCompleteAllCards={onCompleteAllCards}
      inheritedFromPrev={inheritedFromPrev}
      onPullPrevStep={onPullPrevStep}
      onExportProjectHtml={() =>
        onExportHtml(
          html,
          css,
          `${currentLesson.projectFilename || `lesson-${currentLesson.num}`}.html`,
          js
        )
      }
      onExportProjectFolder={
        onExportFolder
          ? () =>
              onExportFolder(
                html,
                css,
                currentLesson.projectFilename || `lesson-${currentLesson.num}`,
                js
              )
          : undefined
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
                onClick={() => onEditorTabChange('html')}
              >
                <span className="dot" /> index.html
              </button>
              <button
                type="button"
                className={`file-tab css ${editorTab === 'css' ? 'active' : ''}`}
                onClick={() => onEditorTabChange('css')}
              >
                <span className="dot" /> style.css
              </button>
            </>
          )}
          {courseMode === 'web-js' && (
            <button
              type="button"
              className={`file-tab js ${editorTab === 'js' ? 'active' : ''}`}
              onClick={() => onEditorTabChange('js')}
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
          {currentLesson.continuesFrom && onPullPrevStep && (
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={onPullPrevStep}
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
                onExportHtml(
                  html,
                  css,
                  `${currentLesson.projectFilename || `lesson-${currentLesson.num}`}.html`,
                  js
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
              title={currentLesson.projectId ? "Сбросить к контрольной точке этого шага" : "Сбросить код к шаблону"}
            >
              <RotateCcw size={13} />
            </button>
          ) : (
            <div className="confirm-inline">
              <button
                type="button"
                className="btn-danger-xs"
                onClick={() => {
                  onResetCode();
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
          {currentLesson.checks?.length > 0 ? (
            <button
              type="button"
              className="btn-run"
              onClick={() => onRunChecks(false)}
              title="Проверить задание (Ctrl+Enter)"
            >
              <Play size={12} />
              <span>Проверить</span>
            </button>
          ) : (
            <button type="button" className="btn-run" onClick={onToggleComplete}>
              <CheckCircle2 size={12} />
              <span>{isCompleted ? 'Пройден' : 'Готово'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="editor-body">
        {courseMode === 'code' ? (
          <CodeEditor
            value={code}
            onChange={onCodeChange}
            language={activeCourse.codeLang || 'plain'}
            theme={activePreset.mode}
            {...editorPrefs}
            onRun={() => onRunChecks(false)}
          />
        ) : (
          <CodeEditor
            value={editorTab === 'html' ? html : editorTab === 'css' ? css : js}
            onChange={
              editorTab === 'html'
                ? onHtmlChange
                : editorTab === 'css'
                ? onCssChange
                : onJsChange
            }
            language={editorTab === 'js' ? 'javascript' : editorTab}
            theme={activePreset.mode}
            {...editorPrefs}
            onRun={() => onRunChecks(false)}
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
      onExport={() => onExportHtml(html, css, `${currentLesson.projectFilename || `lesson-${currentLesson.num}`}.html`, js)}
    />
  );

  const panes = useMemo(() => {
    const list = [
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

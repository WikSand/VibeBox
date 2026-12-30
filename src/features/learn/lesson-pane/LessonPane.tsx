import type React from 'react';
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  FolderDown,
  GitBranch,
  HelpCircle,
  Layers,
  List,
  RefreshCw,
  X,
} from 'lucide-react';
import { InlineMd } from '@/shared/RichText';
import { platform } from '@/platform';
import type { CheckResult, CourseMode, Lesson, QuizScoreEntry } from '@/types';
import type { LessonTabId } from '@/stores';
import LessonCardsTab from '../LessonCardsTab';
import TheoryTab from './TheoryTab';
import TasksTab from './TasksTab';
import QuizTab from './QuizTab';

interface LessonPaneProps {
  courseMode?: CourseMode;
  courseTitle?: string;
  lesson: Lesson;
  totalLessons: number;
  activeTab: LessonTabId;
  onTabChange: (tab: LessonTabId) => void;
  checkResults: CheckResult[];
  isCompleted: boolean;
  quizBest?: QuizScoreEntry;
  onOpenCurriculum: () => void;
  onRunChecks: () => void;
  onToggleComplete: () => void;
  onResetCode: () => void;
  onApplySolution: () => void;
  onTrySnippet?: (snippetOrHtml: string | { name?: string; html?: string; css?: string }, css?: string) => void;
  onInsertCode?: (lang: string, code: string) => void;
  onAskAi: (prompt: string) => void;
  onQuizFinish: (lessonId: string, score: number, total: number) => void;
  prevLesson?: Lesson | null;
  nextLesson?: Lesson | null;
  onSelectLesson: (id: string) => void;
  onCollapse?: () => void;
  restoreControls?: React.ReactNode;
  masteredCardIds?: string[];
  onMasterCard?: (lessonId: string, cardId: string) => void;
  onCompleteAllCards?: (lessonId: string) => void;
  inheritedFromPrev?: boolean;
  onPullPrevStep?: () => void;
  onExportProjectHtml?: () => void;
  onExportProjectFolder?: () => void;
}

export default function LessonPane({
  courseMode = 'html-css',
  courseTitle = '',
  lesson,
  totalLessons,
  activeTab,
  onTabChange,
  checkResults,
  isCompleted,
  quizBest,
  onOpenCurriculum,
  onRunChecks,
  onToggleComplete,
  onResetCode,
  onApplySolution,
  onTrySnippet,
  onInsertCode,
  onAskAi,
  onQuizFinish,
  prevLesson,
  nextLesson,
  onSelectLesson,
  onCollapse,
  restoreControls = null,
  masteredCardIds = [],
  onMasterCard,
  onCompleteAllCards,
  inheritedFromPrev = false,
  onPullPrevStep,
  onExportProjectHtml,
  onExportProjectFolder,
}: LessonPaneProps) {
  const passedCount = checkResults.filter((c) => c.passed).length;
  const totalChecks = lesson.checks?.length || 0;
  const allPassed = totalChecks > 0 && passedCount === totalChecks;
  const availableHints =
    lesson.hints && lesson.hints.length > 0
      ? lesson.hints
      : (lesson.checks || []).map((c) => c.hint || '').filter(Boolean);
  const totalCards = lesson.cards?.length || 0;
  const masteredCardsCount = (lesson.cards || []).filter((c) =>
    masteredCardIds.includes(c.id)
  ).length;
  const allCardsDone = totalCards > 0 && masteredCardsCount >= totalCards;
  const hasCardsTab = totalCards > 0;
  const hasTasksTab =
    !lesson.theoryOnly &&
    (courseMode !== 'theory' || totalChecks > 0 || Boolean(lesson.taskIntro?.trim()));
  const hasQuizTab = (lesson.quiz?.length || 0) > 0;

  return (
    <section className="lesson-pane" aria-label="Материалы урока">
      <div className="pane-tabs">
        <div className="pane-tabs-group">
          <button
            type="button"
            className={`pane-tab ${activeTab === 'theory' ? 'active' : ''}`}
            onClick={() => onTabChange('theory')}
          >
            <BookOpen size={14} />
            <span>Теория</span>
          </button>
          {hasCardsTab && (
            <button
              type="button"
              className={`pane-tab ${activeTab === 'cards' ? 'active' : ''}`}
              onClick={() => onTabChange('cards')}
            >
              <Layers size={14} />
              <span>Карточки</span>
              <span className={`tab-badge ${allCardsDone ? 'ok' : ''}`}>
                {masteredCardsCount}/{totalCards}
              </span>
            </button>
          )}
          {hasTasksTab && (
            <button
              type="button"
              className={`pane-tab ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => onTabChange('tasks')}
            >
              <CheckSquare size={14} />
              <span>Задания</span>
              {totalChecks > 0 && (
                <span className={`tab-badge ${allPassed ? 'ok' : ''}`}>
                  {passedCount}/{totalChecks}
                </span>
              )}
            </button>
          )}
          {hasQuizTab && (
            <button
              type="button"
              className={`pane-tab ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => onTabChange('quiz')}
            >
              <HelpCircle size={14} />
              <span>Тест</span>
              {quizBest && (
                <span className={`tab-badge ${quizBest.best === quizBest.total ? 'ok' : ''}`}>
                  {quizBest.best}/{quizBest.total}
                </span>
              )}
            </button>
          )}
        </div>

        <div className="pane-tabs-right">
          {restoreControls}
          <button
            type="button"
            className="btn-curriculum-sm"
            onClick={onOpenCurriculum}
            title="Открыть список всех уроков курса (Ctrl+B)"
          >
            <List size={13} />
            <span>Уроки</span>
          </button>
          {onCollapse && (
            <button
              type="button"
              className="icon-btn-sm"
              onClick={onCollapse}
              title="Скрыть панель урока"
              aria-label="Скрыть панель урока"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="lesson-scroll">
        <div className="lesson-content-measure">
          <header className="lesson-head">
            <div className="lesson-eyebrow">
              <span className={`eyebrow-track ${lesson.track.toLowerCase()}`}>
                {lesson.track === 'PROJECT' ? 'Проект' : lesson.track}
              </span>
              <span className="eyebrow-dot">·</span>
              <span>
                Урок {lesson.num} из {totalLessons}
              </span>
              <span className="eyebrow-dot">·</span>
              <span>{lesson.duration}</span>
              <span className="eyebrow-dot">·</span>
              <span>+{lesson.xp} XP</span>
              {isCompleted && (
                <span className="eyebrow-done">
                  <CheckCircle2 size={12} /> Пройден
                </span>
              )}
            </div>
            <h1 className="lesson-title">{lesson.title}</h1>
            <p className="lesson-summary">
              <InlineMd text={lesson.summary} />
            </p>
            {lesson.projectId && (
              <div className={`project-branch-banner ${lesson.isProjectFinal ? 'final' : ''}`}>
                <div className="project-branch-info">
                  <GitBranch size={14} />
                  <div>
                    <strong>
                      {lesson.projectTitle || 'Сквозной проект'} · Шаг {lesson.projectStep || 1}
                      {lesson.projectTotalSteps ? ` из ${lesson.projectTotalSteps}` : ''}
                    </strong>
                    <span>
                      {lesson.continuesFrom
                        ? inheritedFromPrev
                          ? 'Ваш код автоматически продолжен с предыдущего шага этой ветки.'
                          : 'Продолжение этой ветки проекта. Вы можете в любой момент подтянуть код из прошлого шага.'
                        : 'Старт новой независимой ветки проекта — следующие шаги будут продолжать этот код.'}
                    </span>
                  </div>
                </div>
                <div className="project-branch-actions">
                  {lesson.continuesFrom && onPullPrevStep && (
                    <button
                      type="button"
                      className="btn-ghost-xs"
                      onClick={onPullPrevStep}
                      title="Загрузить ваш текущий код из предыдущего шага этого проекта"
                    >
                      <RefreshCw size={12} /> Из шага {(lesson.projectStep || 2) - 1}
                    </button>
                  )}
                  {lesson.isProjectFinal && onExportProjectHtml && (
                    <button
                      type="button"
                      className="btn-primary sm"
                      onClick={onExportProjectHtml}
                      title="Скачать готовый проект одним HTML-файлом"
                    >
                      <Download size={12} /> Скачать .html
                    </button>
                  )}
                  {lesson.isProjectFinal && platform.isElectron && onExportProjectFolder && (
                    <button
                      type="button"
                      className="btn-secondary sm"
                      onClick={onExportProjectFolder}
                      title="Сохранить проект в папку (index.html + style.css + script.js)"
                    >
                      <FolderDown size={12} /> В папку
                    </button>
                  )}
                </div>
              </div>
            )}
          </header>

          {activeTab === 'theory' && (
            <TheoryTab
              lesson={lesson}
              courseMode={courseMode}
              courseTitle={courseTitle}
              isCompleted={isCompleted}
              hasCardsTab={hasCardsTab}
              hasTasksTab={hasTasksTab}
              hasQuizTab={hasQuizTab}
              totalChecks={totalChecks}
              totalCards={totalCards}
              masteredCardsCount={masteredCardsCount}
              onTabChange={onTabChange}
              onToggleComplete={onToggleComplete}
              onTrySnippet={onTrySnippet}
              onInsertCode={onInsertCode}
              onAskAi={onAskAi}
            />
          )}

          {activeTab === 'cards' && hasCardsTab && (
            <LessonCardsTab
              lesson={lesson}
              masteredIds={masteredCardIds}
              isLessonCompleted={isCompleted}
              onMasterCard={onMasterCard}
              onCompleteAllCards={onCompleteAllCards}
              onTrySnippet={onTrySnippet}
              hasQuiz={hasQuizTab}
              onGoToQuiz={() => onTabChange('quiz')}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksTab
              lesson={lesson}
              checkResults={checkResults}
              isCompleted={isCompleted}
              allPassed={allPassed}
              availableHints={availableHints}
              onRunChecks={onRunChecks}
              onToggleComplete={onToggleComplete}
              onResetCode={onResetCode}
              onApplySolution={onApplySolution}
              onAskAi={onAskAi}
            />
          )}

          {activeTab === 'quiz' && <QuizTab lesson={lesson} onQuizFinish={onQuizFinish} />}
        </div>
      </div>

      <div className="lesson-nav-bar">
        <button
          type="button"
          className="nav-step-btn"
          disabled={!prevLesson}
          onClick={() => prevLesson && onSelectLesson(prevLesson.id)}
        >
          <ChevronLeft size={15} />
          <span>{prevLesson ? `Урок ${prevLesson.num}` : 'Начало'}</span>
        </button>
        <span className="lesson-nav-counter">
          {lesson.num} / {totalLessons}
        </span>
        <button
          type="button"
          className={`nav-step-btn next ${allPassed ? 'ready' : ''}`}
          disabled={!nextLesson}
          onClick={() => nextLesson && onSelectLesson(nextLesson.id)}
        >
          <span>{nextLesson ? `Урок ${nextLesson.num}` : 'Готово'}</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </section>
  );
}

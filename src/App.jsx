import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createBlankCourse, CODE_LANGUAGES, getCourseDomain } from './data/courses';
import { runChecks } from './services/validator';
import {
  exportProjectHtml,
  exportProjectFolder,
  exportProgressBackup,
  exportCustomCoursesBundle,
  exportCodeFile,
} from './services/exportService';
import { useAppStore } from './store/useAppStore';
import { recordActivityDate, FLASHCARD_XP, SELECTOR_XP } from './services/progressStats';

import Topbar from './app/Topbar';
import Statusbar from './app/Statusbar';
import LearnStudio from './app/LearnStudio';
import { useDesktopShortcuts } from './app/useDesktopShortcuts';

import HomeView from './features/home/HomeView';
import OnboardingModal from './features/home/OnboardingModal';
import LanguageLessonView from './features/language/LanguageLessonView';
import DictionaryView from './features/language/DictionaryView';
import LanguagePracticeView from './features/language/LanguagePracticeView';
import AiDialogueView from './features/language/AiDialogueView';

import CourseSidebar from './features/lesson-workspace/CourseSidebar';
import AiTutorPanel from './features/lesson-workspace/AiTutorPanel';
import CoursesHubView from './features/courses-hub/CoursesHubView';
import CourseBuilderModal from './features/course-builder/CourseBuilderModal';
import PracticeView from './features/practice/PracticeView';
import PlaygroundView from './features/playground/PlaygroundView';
import ReferenceView from './features/reference/ReferenceView';
import ProgressView from './features/progress/ProgressView';
import SettingsModal from './features/settings/SettingsModal';

export default function App() {
  const store = useAppStore();
  const {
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
    completedCount,
    totalInCourse,
  } = store;

  const [view, setView] = useState('home');
  const [lessonTab, setLessonTab] = useState('theory');
  const [editorTab, setEditorTab] = useState('html');
  const [compactTab, setCompactTab] = useState('lesson');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [pendingAiPrompt, setPendingAiPrompt] = useState(null);
  const [playgroundDraft, setPlaygroundDraft] = useState(null);
  const [updaterState, setUpdaterState] = useState(null);

  useEffect(() => {
    if (!window.desktopAPI?.updaterGetState) return;
    window.desktopAPI
      .updaterGetState()
      .then((st) => st && setUpdaterState(st))
      .catch(() => {});
  }, []);

  const [vw, setVw] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1280));
  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isCompact = vw < 880;
  const canDockSidebars = vw >= 1460;
  const sidePreview = uiSettings.previewSide === 'right' && !isCompact && vw >= 1180;

  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [js, setJs] = useState('');
  const [code, setCode] = useState('');
  const [checkResults, setCheckResults] = useState([]);
  const [lessonInteracted, setLessonInteracted] = useState(false);
  const [inheritedFromPrev, setInheritedFromPrev] = useState(false);
  const [externalContext, setExternalContext] = useState({
    mode: '',
    lesson: null,
    html: '',
    css: '',
    js: '',
    code: '',
    checkResults: [],
  });

  useEffect(() => {
    if (!ready || !currentLesson) return;
    const saved = progress.lessonCode?.[currentLesson.id];
    const prevSaved = currentLesson.continuesFrom
      ? progress.lessonCode?.[currentLesson.continuesFrom]
      : null;

    if (saved) {
      setHtml(saved.html ?? currentLesson.starterHtml ?? '');
      setCss(saved.css ?? currentLesson.starterCss ?? '');
      setJs(saved.js ?? currentLesson.starterJs ?? '');
      setCode(saved.code ?? currentLesson.starterCode ?? '');
      setInheritedFromPrev(false);
    } else if (prevSaved) {
      setHtml(prevSaved.html ?? currentLesson.starterHtml ?? '');
      setCss(prevSaved.css ?? currentLesson.starterCss ?? '');
      setJs(prevSaved.js ?? currentLesson.starterJs ?? '');
      setCode(prevSaved.code ?? currentLesson.starterCode ?? '');
      setInheritedFromPrev(true);
    } else {
      setHtml(currentLesson.starterHtml ?? '');
      setCss(currentLesson.starterCss ?? '');
      setJs(currentLesson.starterJs ?? '');
      setCode(currentLesson.starterCode ?? '');
      setInheritedFromPrev(false);
    }

    setCheckResults([]);
    setLessonInteracted(false);
    setLessonTab('theory');
    if (currentLesson.defaultTab && ['html', 'css', 'js', 'code'].includes(currentLesson.defaultTab)) {
      setEditorTab(currentLesson.defaultTab);
    } else if (courseMode === 'web-js') {
      setEditorTab('js');
    } else if (
      currentLesson.track === 'CSS' &&
      (currentLesson.starterCss || '').trim().length > 0 &&
      (currentLesson.starterHtml || '').length > 60
    ) {
      setEditorTab('css');
    } else {
      setEditorTab('html');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, currentLesson?.id, activeCourse?.id]);

  useEffect(() => {
    if (!ready || !currentLesson || courseMode === 'language' || currentLesson.theoryOnly) return;
    if (!lessonInteracted && !progress.lessonCode?.[currentLesson.id]) return;
    const t = setTimeout(() => {
      setProgress((prev) => {
        const cur = prev.lessonCode?.[currentLesson.id];
        if (
          cur &&
          cur.html === html &&
          cur.css === css &&
          (cur.js || '') === js &&
          (cur.code || '') === code
        ) {
          return prev;
        }
        return {
          ...prev,
          lessonCode: {
            ...prev.lessonCode,
            [currentLesson.id]: { html, css, js, code },
          },
        };
      });
    }, 600);
    return () => clearTimeout(t);
  }, [html, css, js, code, lessonInteracted, currentLesson, courseMode, ready, setProgress]);

  const handleRunChecks = useCallback(
    async (silent = false) => {
      if (!silent) setLessonInteracted(true);
      if (!currentLesson || !currentLesson.checks?.length) {
        if (!silent) {
          showToast('В этом уроке нет автопроверок — отметьте его пройденным вручную.', 'info');
        }
        return;
      }
      const res = await runChecks(currentLesson.checks, html, css, js, code);
      setCheckResults(res);
      const allPassed = res.length > 0 && res.every((r) => r.passed);
      if (allPassed) {
        setProgress((prev) => {
          if (prev.completedLessons.includes(currentLesson.id)) return prev;
          const xpGain = currentLesson.xp || 60;
          showToast(`Урок ${currentLesson.num} пройден! +${xpGain} XP`, 'ok');
          return {
            ...prev,
            completedLessons: [...prev.completedLessons, currentLesson.id],
            activeDates: recordActivityDate(prev.activeDates),
          };
        });
      } else if (!silent) {
        const left = res.filter((r) => !r.passed).length;
        showToast(`Осталось выполнить проверок: ${left}`, 'info');
        setLessonTab('tasks');
        if (isCompact) setCompactTab('lesson');
      }
    },
    [currentLesson, html, css, js, code, showToast, isCompact, setProgress]
  );

  const handleToggleComplete = useCallback(() => {
    if (!currentLesson) return;
    setProgress((prev) => {
      const done = prev.completedLessons.includes(currentLesson.id);
      if (done) {
        showToast('Отметка о прохождении снята', 'info');
        return {
          ...prev,
          completedLessons: prev.completedLessons.filter((id) => id !== currentLesson.id),
        };
      }
      const xpGain = currentLesson.xp || 50;
      showToast(`Урок ${currentLesson.num} отмечен пройденным! +${xpGain} XP`, 'ok');
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, currentLesson.id],
        activeDates: recordActivityDate(prev.activeDates),
      };
    });
  }, [currentLesson, showToast, setProgress]);

  useEffect(() => {
    if (
      !ready ||
      view !== 'learn' ||
      courseMode === 'language' ||
      lessonTab !== 'tasks' ||
      uiSettings.autoCheck !== true ||
      !lessonInteracted
    ) {
      return;
    }
    if (!currentLesson?.checks?.length) return;
    const t = setTimeout(() => handleRunChecks(true), 900);
    return () => clearTimeout(t);
  }, [
    html,
    css,
    js,
    code,
    ready,
    view,
    courseMode,
    lessonTab,
    currentLesson,
    uiSettings.autoCheck,
    lessonInteracted,
    handleRunChecks,
  ]);

  const handleExportHtml = useCallback(
    async (h, c, filename = 'page.html', j = '') => {
      const msg = await exportProjectHtml({ html: h, css: c, js: j, filename });
      if (msg) showToast(msg);
    },
    [showToast]
  );

  const handleExportFolder = useCallback(
    async (h, c, name, j = '') => {
      const msg = await exportProjectFolder({ html: h, css: c, js: j, name });
      if (msg) showToast(msg);
    },
    [showToast]
  );

  const menuActionsRef = useRef({});
  menuActionsRef.current.toggleTheme = store.toggleQuickTheme;
  menuActionsRef.current.exportCurrent = () => {
    if (!currentLesson || courseMode === 'language') return;
    if (courseMode === 'code') {
      const langMeta = CODE_LANGUAGES.find((l) => l.id === activeCourse?.codeLang);
      const ext = langMeta?.ext || 'txt';
      const msg = exportCodeFile({ code, filename: `lesson-${currentLesson.num}.${ext}` });
      if (msg) showToast(msg);
      return;
    }
    handleExportHtml(html, css, `lesson-${currentLesson.num}.html`, js);
  };

  useDesktopShortcuts({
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
  });

  const handleSwitchDomain = (domain, targetView = null) => {
    store.switchDomain(domain);
    if (targetView) {
      setView(targetView);
      return;
    }
    const codeOnly = new Set(['practice', 'playground', 'reference']);
    const langOnly = new Set(['dictionary', 'lang-practice', 'dialogue']);
    if (domain === 'language' && codeOnly.has(view)) {
      setView(view === 'practice' ? 'lang-practice' : 'dictionary');
    } else if (domain === 'code' && langOnly.has(view)) {
      setView(view === 'lang-practice' ? 'practice' : 'learn');
    }
  };

  const handleOpenCourse = (courseId, lessonId) => {
    store.selectCourse(courseId, lessonId);
    setView('learn');
    setCompactTab('lesson');
  };

  const handleSelectLesson = (id) => {
    store.selectLesson(id);
    setView('learn');
    setCompactTab('lesson');
    if (!canDockSidebars) setSidebarOpen(false);
  };

  const handleResetCode = () => {
    if (!currentLesson) return;
    setHtml(currentLesson.starterHtml || '');
    setCss(currentLesson.starterCss || '');
    setJs(currentLesson.starterJs || '');
    setCode(currentLesson.starterCode || '');
    setCheckResults([]);
    setInheritedFromPrev(false);
    setLessonInteracted(true);
    showToast(
      currentLesson.projectId
        ? 'Загружена чистая контрольная точка этого шага.'
        : 'Код урока сброшен к стартовому шаблону.',
      'info'
    );
  };

  const handleApplySolution = () => {
    if (!currentLesson) return;
    setHtml(currentLesson.solutionHtml || '');
    setCss(currentLesson.solutionCss || '');
    setJs(currentLesson.solutionJs || '');
    setCode(currentLesson.solutionCode || '');
    setInheritedFromPrev(false);
    setLessonInteracted(true);
    showToast('Эталонное решение загружено в редактор.', 'info');
  };

  const handlePullPrevStep = () => {
    if (!currentLesson?.continuesFrom) return;
    const prevSaved = progress.lessonCode?.[currentLesson.continuesFrom];
    if (prevSaved) {
      setHtml(prevSaved.html ?? '');
      setCss(prevSaved.css ?? '');
      setJs(prevSaved.js ?? '');
      setCode(prevSaved.code ?? '');
      setInheritedFromPrev(true);
      setLessonInteracted(true);
      setCheckResults([]);
      showToast(
        `Код из шага ${(currentLesson.projectStep || 2) - 1} подтянут в текущий урок.`,
        'ok'
      );
      return;
    }
    const prevLessonObj = (activeCourse?.lessons || []).find(
      (l) => l.id === currentLesson.continuesFrom
    );
    if (prevLessonObj) {
      setHtml(prevLessonObj.solutionHtml || currentLesson.starterHtml || '');
      setCss(prevLessonObj.solutionCss || currentLesson.starterCss || '');
      setJs(prevLessonObj.solutionJs || currentLesson.starterJs || '');
      setInheritedFromPrev(false);
      setLessonInteracted(true);
      setCheckResults([]);
      showToast('Загружена базовая контрольная точка предыдущего шага.', 'info');
    }
  };

  const handleMasterLessonCard = useCallback(
    (lessonId, cardId) => {
      setProgress((prev) => {
        const map = prev.completedLessonCards || {};
        const cur = Array.isArray(map[lessonId]) ? map[lessonId] : [];
        if (cur.includes(cardId)) return prev;
        return {
          ...prev,
          completedLessonCards: {
            ...map,
            [lessonId]: [...cur, cardId],
          },
          activeDates: recordActivityDate(prev.activeDates),
        };
      });
    },
    [setProgress]
  );

  const handleCompleteLessonCards = useCallback(
    (lessonId) => {
      if (!currentLesson || currentLesson.id !== lessonId) return;
      if (!currentLesson.theoryOnly && (currentLesson.checks?.length || 0) > 0) return;
      setProgress((prev) => {
        if (prev.completedLessons.includes(lessonId)) return prev;
        const xpGain = currentLesson.xp || 50;
        showToast(`Урок ${currentLesson.num} пройден через карточки! +${xpGain} XP`, 'ok');
        return {
          ...prev,
          completedLessons: [...prev.completedLessons, lessonId],
          activeDates: recordActivityDate(prev.activeDates),
        };
      });
    },
    [currentLesson, setProgress, showToast]
  );

  const handleTrySnippet = (snippetOrHtml, snippetCss) => {
    const draft =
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
    store.switchDomain('code');
    setPlaygroundDraft(draft);
    setView('playground');
    showToast('Пример открыт в песочнице.', 'info');
  };

  const handleInsertCode = (lang, inserted) => {
    if (view === 'learn' && courseMode !== 'language') {
      if (courseMode === 'code') {
        setCode(inserted);
      } else if (lang === 'css') {
        setCss(inserted);
        setEditorTab('css');
      } else if ((lang === 'js' || lang === 'javascript') && courseMode === 'web-js') {
        setJs(inserted);
        setEditorTab('js');
      } else {
        setHtml(inserted);
        setEditorTab('html');
      }
      if (isCompact) setCompactTab('code');
      showToast('Код вставлен в редактор.');
    } else {
      store.switchDomain('code');
      setPlaygroundDraft((prev) => ({
        name: prev?.name || 'Фрагмент из ИИ',
        html: lang === 'html' ? inserted : prev?.html || externalContext.html || '',
        css: lang === 'css' ? inserted : prev?.css || externalContext.css || '',
        stamp: Date.now(),
      }));
      setView('playground');
      showToast('Код открыт в песочнице.');
    }
  };

  const handleAskAi = (promptText) => {
    setAiOpen(true);
    setPendingAiPrompt({ text: promptText, id: Date.now() });
  };

  const handleQuizFinish = (arg1, arg2, arg3) => {
    const isThreeArgs = typeof arg1 === 'string';
    const targetId = isThreeArgs ? arg1 : currentLesson.id;
    const score = Number(isThreeArgs ? arg2 : arg1) || 0;
    const total = Number(isThreeArgs ? arg3 : arg2) || 0;
    setProgress((prev) => {
      const old = prev.quizScores?.[targetId];
      const best = Math.max(old?.best || 0, score);
      const gain = !old ? score * 10 : Math.max(0, score - old.best) * 10;
      if (gain > 0) showToast(`Тест: ${score}/${total} (+${gain} XP)`);
      return {
        ...prev,
        activeDates: recordActivityDate(prev.activeDates),
        quizScores: {
          ...prev.quizScores,
          [targetId]: { best, total },
        },
      };
    });
  };

  const aiContext = useMemo(() => {
    if (view === 'learn') {
      return {
        mode: `Урок курса (${courseMode})`,
        courseTitle: activeCourse?.title,
        codeLang: activeCourse?.codeLang,
        lesson: currentLesson,
        html: courseMode === 'html-css' || courseMode === 'web-js' ? html : '',
        css: courseMode === 'html-css' || courseMode === 'web-js' ? css : '',
        js: courseMode === 'web-js' ? js : '',
        code: courseMode === 'code' ? code : '',
        checkResults,
      };
    }
    return {
      mode:
        externalContext.mode ||
        (view === 'practice'
          ? 'Тренажёр'
          : view === 'playground'
          ? 'Песочница'
          : view === 'dictionary'
          ? 'Словарь английского'
          : view === 'lang-practice'
          ? 'Практика языка'
          : view === 'dialogue'
          ? 'ИИ-диалог'
          : view === 'home'
          ? 'Главная'
          : 'Обучение'),
      courseTitle: activeCourse?.title,
      lesson: externalContext.lesson || null,
      html: externalContext.html || '',
      css: externalContext.css || '',
      js: externalContext.js || '',
      code: externalContext.code || '',
      checkResults: Array.isArray(externalContext.checkResults)
        ? externalContext.checkResults
        : [],
    };
  }, [view, courseMode, activeCourse, currentLesson, html, css, js, code, checkResults, externalContext]);

  const brandLabel = uiSettings.brandName?.trim() || 'VibeBox';
  const showOnboarding = ready && !progress.profile?.onboardingDone;

  if (!ready || !currentLesson) {
    return (
      <div className="splash-screen">
        <span>Загрузка {brandLabel}…</span>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Topbar
        view={view}
        activeDomain={activeDomain}
        brandLabel={brandLabel}
        activeCourse={activeCourse}
        sidebarOpen={sidebarOpen}
        aiOpen={aiOpen}
        isCloudAi={isCloudAi}
        themeMode={activePreset.mode}
        lemmasDue={stats.lemmasDue}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
        onGoHome={() => setView('home')}
        onSelectDomain={(dom) => handleSwitchDomain(dom)}
        onSelectView={setView}
        onEditCourse={() => setEditingCourse(activeCourse)}
        onToggleAi={() => setAiOpen((s) => !s)}
        onToggleTheme={store.toggleQuickTheme}
        onOpenSettings={() => setSettingsTab('appearance')}
      />



      <div className="main-frame">
        {view === 'learn' && sidebarOpen && canDockSidebars && (
          <CourseSidebar
            course={activeCourse}
            currentLessonId={currentLesson.id}
            completedLessons={progress.completedLessons}
            xp={stats.xp}
            streakDays={stats.streakDays}
            onSelectLesson={handleSelectLesson}
            onOpenCatalog={() => setView('courses')}
            onEditCourse={!activeCourse.builtIn ? () => setEditingCourse(activeCourse) : null}
            onClose={() => setSidebarOpen(false)}
          />
        )}

        <main className="view-host">
          {view === 'home' && (
            <HomeView
              brandName={brandLabel}
              profile={progress.profile}
              activeDomain={activeDomain}
              activeCourse={activeCourse}
              currentLesson={currentLesson}
              courses={allCourses}
              stats={stats}
              lemmaSummary={lemmaSummary}
              onContinueLesson={() => setView('learn')}
              onSelectDomain={(dom, targetView) => handleSwitchDomain(dom, targetView)}
              onNavigate={setView}
              onCreateCourse={() =>
                setEditingCourse(createBlankCourse(activeDomain === 'language' ? 'language' : 'code'))
              }
            />
          )}

          {view === 'courses' && (
            <CoursesHubView
              courses={allCourses}
              activeCourseId={activeCourse.id}
              completedLessons={progress.completedLessons}
              aiSettings={aiSettings}
              serverHealth={serverHealth}
              onOpenCourse={(id) => handleOpenCourse(id)}
              onCreateCourse={() =>
                setEditingCourse(createBlankCourse(activeDomain === 'language' ? 'language' : 'code'))
              }
              onEditCourse={(id) => {
                const found = allCourses.find((c) => c.id === id);
                if (found) setEditingCourse(found);
              }}
              onDuplicateCourse={(id) => {
                const copy = store.duplicateCourse(id);
                if (copy) setEditingCourse(copy);
              }}
              onDeleteCourse={store.deleteCourse}
              onImportCourse={(course, openNow) => {
                store.importCourse(course, openNow);
                if (openNow) setView('learn');
              }}
              onOpenSettings={(tab = 'appearance') => setSettingsTab(tab)}
            />
          )}

          {view === 'learn' &&
            (courseMode === 'language' ? (
              <LanguageLessonView
                course={activeCourse}
                lesson={currentLesson}
                totalLessons={totalInCourse}
                prevLesson={prevLesson}
                nextLesson={nextLesson}
                isCompleted={progress.completedLessons.includes(currentLesson.id)}
                quizBest={progress.quizScores?.[currentLesson.id]}
                lemmaSrs={progress.lemmaSrs || {}}
                onOpenCurriculum={() => setSidebarOpen(true)}
                onSelectLesson={handleSelectLesson}
                onCompleteLesson={store.completeLanguageLesson}
                onAddLemmaToSrs={store.addLemmaToSrs}
                onQuizFinish={handleQuizFinish}
                onAskAi={handleAskAi}
              />
            ) : (
              <LearnStudio
                activeCourse={activeCourse}
                courseMode={courseMode}
                currentLesson={currentLesson}
                totalInCourse={totalInCourse}
                prevLesson={prevLesson}
                nextLesson={nextLesson}
                lessonTab={lessonTab}
                editorTab={editorTab}
                compactTab={compactTab}
                isCompact={isCompact}
                sidePreview={sidePreview}
                uiSettings={uiSettings}
                activePreset={activePreset}
                editorPrefs={editorPrefs}
                progress={progress}
                html={html}
                css={css}
                js={js}
                code={code}
                checkResults={checkResults}
                onLessonTabChange={setLessonTab}
                onEditorTabChange={setEditorTab}
                onHtmlChange={(v) => {
                  setLessonInteracted(true);
                  setHtml(v);
                }}
                onCssChange={(v) => {
                  setLessonInteracted(true);
                  setCss(v);
                }}
                onJsChange={(v) => {
                  setLessonInteracted(true);
                  setJs(v);
                }}
                onCodeChange={(v) => {
                  setLessonInteracted(true);
                  setCode(v);
                }}
                onOpenCurriculum={() => setSidebarOpen(true)}
                onRunChecks={handleRunChecks}
                onToggleComplete={handleToggleComplete}
                onResetCode={handleResetCode}
                onApplySolution={handleApplySolution}
                onTrySnippet={handleTrySnippet}
                onInsertCode={handleInsertCode}
                onAskAi={handleAskAi}
                onQuizFinish={handleQuizFinish}
                onSelectLesson={handleSelectLesson}
                onExportHtml={handleExportHtml}
                onExportFolder={handleExportFolder}
                masteredCardIds={progress.completedLessonCards?.[currentLesson.id] || []}
                onMasterCard={handleMasterLessonCard}
                onCompleteAllCards={handleCompleteLessonCards}
                inheritedFromPrev={inheritedFromPrev}
                onPullPrevStep={handlePullPrevStep}
              />
            ))}

          {view === 'dictionary' && (
            <DictionaryView
              lemmaSrs={progress.lemmaSrs || {}}
              onReviewLemma={store.reviewLemma}
              onAddToSrs={store.addLemmaToSrs}
              onAddBatchToSrs={store.addBatchLemmasToSrs}
              onLemmasChanged={refreshLemmaSummary}
            />
          )}

          {view === 'lang-practice' && (
            <LanguagePracticeView onReviewLemma={store.reviewLemma} />
          )}

          {view === 'dialogue' && (
            <AiDialogueView
              aiSettings={aiSettings}
              serverHealth={serverHealth}
              onOpenSettings={() => setSettingsTab('gemini')}
            />
          )}

          {view === 'practice' && (
            <PracticeView
              theme={activePreset.mode}
              editorPrefs={editorPrefs}
              aiSettings={aiSettings}
              serverHealth={serverHealth}
              completedDrills={stats.completedDrillIds}
              completedSelectors={stats.completedSelectorIds}
              completedFlashcards={stats.completedFlashcardIds}
              drillCode={progress.drillCode || {}}
              onSaveDrillCode={(drillId, buf) => {
                setProgress((prev) => {
                  const cur = prev.drillCode?.[drillId];
                  if (cur && cur.html === buf.html && cur.css === buf.css) return prev;
                  return {
                    ...prev,
                    drillCode: {
                      ...(prev.drillCode || {}),
                      [drillId]: buf,
                    },
                  };
                });
              }}
              onCompleteDrill={(id, xp) => {
                setProgress((prev) => {
                  if ((prev.completedDrills || []).includes(id)) return prev;
                  showToast(`Задача решена! +${xp} XP`);
                  return {
                    ...prev,
                    completedDrills: [...(prev.completedDrills || []), id],
                    activeDates: recordActivityDate(prev.activeDates),
                  };
                });
              }}
              onCompleteSelector={(id) => {
                setProgress((prev) => {
                  if ((prev.completedSelectors || []).includes(id)) return prev;
                  showToast(`Селектор верный! +${SELECTOR_XP} XP`);
                  return {
                    ...prev,
                    completedSelectors: [...(prev.completedSelectors || []), id],
                    activeDates: recordActivityDate(prev.activeDates),
                  };
                });
              }}
              onCompleteFlashcard={(id) => {
                setProgress((prev) => {
                  if ((prev.completedFlashcards || []).includes(id)) return prev;
                  showToast(`Карточка изучена! +${FLASHCARD_XP} XP`);
                  return {
                    ...prev,
                    completedFlashcards: [...(prev.completedFlashcards || []), id],
                    activeDates: recordActivityDate(prev.activeDates),
                  };
                });
              }}
              onOpenSettings={() => setSettingsTab('gemini')}
              onOpenInPlayground={handleTrySnippet}
              onSyncContext={setExternalContext}
            />
          )}

          {view === 'playground' && (
            <PlaygroundView
              theme={activePreset.mode}
              editorPrefs={editorPrefs}
              initialDraft={playgroundDraft}
              savedProjects={progress.savedProjects || []}
              onSaveProject={(proj) => {
                setProgress((prev) => {
                  const list = prev.savedProjects || [];
                  const existing = list.find(
                    (p) => (proj.id && p.id === proj.id) || p.name === proj.name
                  );
                  const saved = {
                    ...proj,
                    id: proj.id || existing?.id || `proj-${Date.now().toString(36)}`,
                    updatedAt: new Date().toISOString(),
                  };
                  return {
                    ...prev,
                    savedProjects: [saved, ...list.filter((p) => p.id !== saved.id)],
                  };
                });
                showToast(`Проект «${proj.name}» сохранён`);
              }}
              onDeleteProject={(id) => {
                setProgress((prev) => ({
                  ...prev,
                  savedProjects: (prev.savedProjects || []).filter((p) => p.id !== id),
                }));
              }}
              onExportHtml={(name, h, c) =>
                handleExportHtml(h, c, `${(name || 'project').replace(/\.html$/i, '')}.html`)
              }
              onExportFolder={(name, h, c) => handleExportFolder(h, c, name || 'project')}
              onSyncContext={setExternalContext}
              onAskAi={handleAskAi}
            />
          )}

          {view === 'reference' && <ReferenceView onOpenInPlayground={handleTrySnippet} />}

          {view === 'progress' && (
            <ProgressView
              courses={allCourses}
              progress={progress}
              stats={stats}
              lemmaSummary={lemmaSummary}
              onOpenLesson={handleOpenCourse}
              onImportProgress={(imported) => store.restoreProgress(imported)}
              onResetProgress={store.resetProgress}
            />
          )}
        </main>

        {aiOpen && canDockSidebars && (
          <AiTutorPanel
            aiSettings={aiSettings}
            serverHealth={serverHealth}
            context={aiContext}
            pendingPrompt={pendingAiPrompt}
            onConsumePendingPrompt={() => setPendingAiPrompt(null)}
            onInsertCode={handleInsertCode}
            onOpenSettings={() => setSettingsTab('gemini')}
            onClose={() => setAiOpen(false)}
          />
        )}
      </div>

      {view === 'learn' && sidebarOpen && !canDockSidebars && (
        <div className="drawer-backdrop left" onMouseDown={() => setSidebarOpen(false)}>
          <div className="drawer-slot" onMouseDown={(e) => e.stopPropagation()}>
            <CourseSidebar
              course={activeCourse}
              currentLessonId={currentLesson.id}
              completedLessons={progress.completedLessons}
              xp={stats.xp}
              streakDays={stats.streakDays}
              onSelectLesson={handleSelectLesson}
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
              isDrawer
            />
          </div>
        </div>
      )}

      {aiOpen && !canDockSidebars && (
        <div className="drawer-backdrop right" onMouseDown={() => setAiOpen(false)}>
          <div className="drawer-slot" onMouseDown={(e) => e.stopPropagation()}>
            <AiTutorPanel
              aiSettings={aiSettings}
              serverHealth={serverHealth}
              context={aiContext}
              pendingPrompt={pendingAiPrompt}
              onConsumePendingPrompt={() => setPendingAiPrompt(null)}
              onInsertCode={handleInsertCode}
              onOpenSettings={() => setSettingsTab('gemini')}
              onClose={() => setAiOpen(false)}
              isDrawer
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
          onChangeUi={store.changeUi}
          onSaveAi={store.saveAi}
          onExportBackup={() => {
            exportProgressBackup(progress);
            showToast('Резервная копия скачана.');
          }}
          onImportBackup={(imported) =>
            store.restoreProgress(imported, 'Данные восстановлены из резервной копии!')
          }
          onExportCoursesOnly={() => {
            exportCustomCoursesBundle(progress.customCourses);
            showToast('Курсы экспортированы в JSON.');
          }}
          onVersionChanged={setUpdaterState}
          onClose={() => setSettingsTab(null)}
        />
      )}

      {editingCourse && (
        <CourseBuilderModal
          initialCourse={editingCourse}
          aiSettings={aiSettings}
          serverHealth={serverHealth}
          onSave={(savedCourse) => {
            store.saveCourse(savedCourse);
            setEditingCourse(null);
            if (getCourseDomain(savedCourse) === 'language') {
              setView('learn');
            }
          }}
          onClose={() => setEditingCourse(null)}
        />
      )}

      {showOnboarding && (
        <OnboardingModal
          brandName={brandLabel}
          onComplete={(profileData) => {
            store.updateProfile(profileData);
            showToast(`Добро пожаловать в ${brandLabel}!`);
          }}
          onSkip={() => store.updateProfile({ onboardingDone: true })}
        />
      )}

      <Statusbar
        courseBadge={activeCourse.badge}
        completedCount={completedCount}
        totalInCourse={totalInCourse}
        xp={stats.xp}
        isCloudAi={isCloudAi}
        model={aiSettings.model}
        appVersion={updaterState?.activeVersion || '2.3.1'}
        isPatched={Boolean(updaterState?.isPatched)}
        onOpenCourses={() => setView('courses')}
        onOpenGeminiSettings={() => setSettingsTab('gemini')}
        onOpenUpdates={() => setSettingsTab('updates')}
      />

      {toast && (
        <div className={`toast ${toast.type}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  );
}

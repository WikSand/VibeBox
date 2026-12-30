import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  HelpCircle,
  Volume2,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  List,
  X,
  Bookmark,
  Sparkles,
  Award,
  Plus,
} from 'lucide-react';
import { InlineMd, MarkdownBlock } from '../../shared/RichText';
import { speakText } from '../../services/tts';
import { isSrsMastered } from '../../services/srs';
import WorkspaceCanvas from '../../shared/WorkspaceCanvas';
import { Dumbbell } from 'lucide-react';

function normalizeAnswer(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/[.,!?;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function LanguageLessonView({
  course,
  lesson,
  totalLessons,
  prevLesson,
  nextLesson,
  isCompleted,
  quizBest,
  lemmaSrs = {},
  onOpenCurriculum,
  onSelectLesson,
  onCompleteLesson,
  onAddLemmaToSrs,
  onQuizFinish,
  onAskAi,
}) {
  const [leftTab, setLeftTab] = useState('theory');
  const [slowSpeech, setSlowSpeech] = useState(false);

  const exercises = lesson.exercises || [];
  const [exIdx, setExIdx] = useState(0);
  const [solvedMap, setSolvedMap] = useState({});
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [pickedWords, setPickedWords] = useState([]);
  const [fillInput, setFillInput] = useState('');
  const [exFeedback, setExFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const [answers, setAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setLeftTab('theory');
    setExIdx(0);
    setSolvedMap({});
    setSelectedChoice(null);
    setPickedWords([]);
    setFillInput('');
    setExFeedback(null);
    setShowHint(false);
    setAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id]);

  const targetLang = course?.targetLang || 'en-US';
  const speak = (text, forceSlow = false) => {
    speakText(text, { lang: targetLang, rate: forceSlow || slowSpeech ? 0.72 : 0.98 });
  };

  const currentEx = exercises[exIdx] || null;
  const solvedCount = Object.values(solvedMap).filter(Boolean).length;
  const allExercisesDone = exercises.length > 0 && solvedCount === exercises.length;

  const resetCurrentEx = () => {
    setSelectedChoice(null);
    setPickedWords([]);
    setFillInput('');
    setExFeedback(null);
    setShowHint(false);
  };

  const goToEx = (nextIndex) => {
    setExIdx(nextIndex);
    resetCurrentEx();
  };

  const markSolved = (id) => {
    setSolvedMap((prev) => {
      const next = { ...prev, [id]: true };
      const count = Object.values(next).filter(Boolean).length;
      if (exercises.length > 0 && count === exercises.length) {
        onCompleteLesson?.(lesson);
      }
      return next;
    });
  };

  const handleCheckExercise = () => {
    if (!currentEx) return;
    if (currentEx.type === 'choice') {
      if (selectedChoice === null) return;
      if (selectedChoice === currentEx.answer) {
        setExFeedback({ ok: true, msg: 'Верно! Отличный выбор.' });
        markSolved(currentEx.id);
      } else {
        setExFeedback({ ok: false, msg: 'Пока неверно — попробуйте ещё раз или откройте подсказку.' });
      }
    } else if (currentEx.type === 'build') {
      const built = pickedWords.map((p) => p.word).join(' ');
      if (normalizeAnswer(built) === normalizeAnswer(currentEx.target)) {
        setExFeedback({ ok: true, msg: 'Фраза собрана идеально!' });
        speak(currentEx.target);
        markSolved(currentEx.id);
      } else {
        setExFeedback({ ok: false, msg: 'Порядок слов не совпадает. Попробуйте переставить слова.' });
      }
    } else if (currentEx.type === 'fill') {
      if (!fillInput.trim()) return;
      if (normalizeAnswer(fillInput) === normalizeAnswer(currentEx.answer)) {
        setExFeedback({ ok: true, msg: 'Точно в цель!' });
        markSolved(currentEx.id);
      } else {
        setExFeedback({ ok: false, msg: 'Не совсем то слово — проверьте форму или откройте подсказку.' });
      }
    }
  };

  const handleSubmitQuiz = () => {
    if (!lesson.quiz?.length) return;
    let score = 0;
    lesson.quiz.forEach((q, idx) => {
      if (answers[idx] === q.answer) score++;
    });
    setQuizSubmitted(true);
    onQuizFinish?.(lesson.id, score, lesson.quiz.length);
  };

  const lemmas = lesson.lemmas || [];

  const theoryPaneNode = (
          <section className="lesson-pane">
            <div className="pane-tabs">
              <div className="pane-tabs-group">
                <button
                  type="button"
                  className={`pane-tab ${leftTab === 'theory' ? 'active' : ''}`}
                  onClick={() => setLeftTab('theory')}
                >
                  <BookOpen size={14} />
                  <span>Теория и леммы ({lemmas.length})</span>
                </button>
                {(lesson.quiz?.length || 0) > 0 && (
                  <button
                    type="button"
                    className={`pane-tab ${leftTab === 'quiz' ? 'active' : ''}`}
                    onClick={() => setLeftTab('quiz')}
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
                <button
                  type="button"
                  className="btn-curriculum-sm"
                  onClick={onOpenCurriculum}
                  title="Список уроков курса (Ctrl+B)"
                >
                  <List size={13} />
                  <span>Уроки</span>
                </button>
              </div>
            </div>

            <div className="lesson-scroll">
              <div className="lesson-content-measure">
                <header className="lesson-head">
                  <div className="lesson-eyebrow">
                    <span className="eyebrow-track css">{lesson.level || lesson.track}</span>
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
                </header>

                {leftTab === 'theory' && (
                  <div className="theory-body">
                    {lesson.theoryMd && (
                      <div className="theory-md-body">
                        <MarkdownBlock text={lesson.theoryMd} />
                      </div>
                    )}

                    {lesson.theory?.map((sec, idx) => (
                      <article key={idx} className="theory-section">
                        <h2>{sec.heading}</h2>
                        {sec.paragraphs?.map((p, pi) => (
                          <p key={pi}>
                            <InlineMd text={p} />
                          </p>
                        ))}
                        {sec.bullets && (
                          <ul className="theory-list">
                            {sec.bullets.map((b, bi) => (
                              <li key={bi}>
                                <InlineMd text={b} />
                              </li>
                            ))}
                          </ul>
                        )}
                        {sec.table && (
                          <div className="theory-table-wrap">
                            <table className="theory-table">
                              <thead>
                                <tr>
                                  {sec.table.headers.map((h, hi) => (
                                    <th key={hi}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {sec.table.rows.map((row, ri) => (
                                  <tr key={ri}>
                                    {row.map((cell, ci) => (
                                      <td key={ci}>
                                        <InlineMd text={cell} />
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                        {sec.callout && (
                          <div className={`callout ${sec.callout.type || 'info'}`}>
                            <div className="callout-body">
                              <strong>{sec.callout.title}</strong>
                              <p>
                                <InlineMd text={sec.callout.text} />
                              </p>
                            </div>
                          </div>
                        )}
                      </article>
                    ))}

                    {lemmas.length > 0 && (
                      <section className="lang-lemmas-section">
                        <div className="field-label-row" style={{ marginBottom: 10 }}>
                          <h2 style={{ margin: 0, fontSize: 16 }}>
                            Леммы урока ({lemmas.length})
                          </h2>
                          <button
                            type="button"
                            className={`btn-ghost-xs ${slowSpeech ? 'active' : ''}`}
                            onClick={() => setSlowSpeech((s) => !s)}
                            title="Переключить скорость озвучки"
                          >
                            <Volume2 size={12} /> {slowSpeech ? 'Медленно 0.7×' : 'Обычно 1.0×'}
                          </button>
                        </div>

                        <div className="lemma-mini-grid">
                          {lemmas.map((w) => {
                            const srs = lemmaSrs[w.id];
                            const mastered = isSrsMastered(srs);
                            const inSrs = Boolean(srs);
                            return (
                              <div key={w.id} className={`lemma-mini-card ${mastered ? 'done' : ''}`}>
                                <div className="lemma-mini-top">
                                  <div className="lemma-mini-word">
                                    <strong>{w.lemma}</strong>
                                    {w.ipa && <span className="lemma-ipa">{w.ipa}</span>}
                                    <span className="lemma-pos">{w.pos}</span>
                                  </div>
                                  <div className="lemma-mini-actions">
                                    <button
                                      type="button"
                                      className="icon-btn-sm"
                                      onClick={() => speak(w.lemma)}
                                      title="Озвучить слово"
                                    >
                                      <Volume2 size={13} />
                                    </button>
                                    {!inSrs ? (
                                      <button
                                        type="button"
                                        className="icon-btn-sm"
                                        onClick={() => onAddLemmaToSrs?.(w)}
                                        title="Добавить в интервальное повторение (SRS)"
                                      >
                                        <Plus size={13} />
                                      </button>
                                    ) : (
                                      <span
                                        className="lemma-srs-tag"
                                        title={mastered ? 'Изучено' : 'В повторении SRS'}
                                      >
                                        <CheckCircle2 size={12} />
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="lemma-tr">{w.translation}</div>
                                {w.example && (
                                  <button
                                    type="button"
                                    className="lemma-ex-btn"
                                    onClick={() => speak(w.example)}
                                    title="Нажмите, чтобы прослушать пример"
                                  >
                                    <Volume2 size={11} />
                                    <span>{w.example}</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {lesson.keyTakeaways?.length > 0 && (
                      <div className="takeaways-card">
                        <h3>
                          <Bookmark size={14} /> Главное из урока
                        </h3>
                        <ul>
                          {lesson.keyTakeaways.map((k, i) => (
                            <li key={i}>
                              <InlineMd text={k} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="theory-cta-row">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() =>
                          onAskAi?.(
                            `Объясни грамматику урока «${lesson.title}» простыми словами и дай 3 живых примера на английском с переводом.`
                          )
                        }
                      >
                        <Sparkles size={14} /> Спросить ИИ-наставника
                      </button>
                    </div>
                  </div>
                )}

                {leftTab === 'quiz' && (
                  <div className="quiz-body">
                    {lesson.quiz?.map((q, qi) => {
                      const chosen = answers[qi];
                      return (
                        <div key={qi} className="quiz-card">
                          <div className="quiz-q">
                            <span>{qi + 1}.</span> <InlineMd text={q.q} />
                          </div>
                          <div className="quiz-options">
                            {q.options.map((opt, oi) => {
                              let cls = 'quiz-opt';
                              if (quizSubmitted) {
                                if (oi === q.answer) cls += ' correct';
                                else if (oi === chosen) cls += ' wrong';
                              } else if (oi === chosen) {
                                cls += ' selected';
                              }
                              return (
                                <button
                                  key={oi}
                                  type="button"
                                  className={cls}
                                  disabled={quizSubmitted}
                                  onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                                >
                                  <span className="opt-letter">{String.fromCharCode(65 + oi)}</span>
                                  <span>
                                    <InlineMd text={opt} />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {quizSubmitted && (
                            <div className={`quiz-exp ${chosen === q.answer ? 'ok' : 'bad'}`}>
                              <strong>{chosen === q.answer ? 'Верно. ' : 'Неверно. '}</strong>
                              <InlineMd text={q.explanation} />
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="quiz-footer">
                      {!quizSubmitted ? (
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={Object.keys(answers).length < (lesson.quiz?.length || 0)}
                          onClick={handleSubmitQuiz}
                        >
                          Проверить ответы
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => {
                            setAnswers({});
                            setQuizSubmitted(false);
                          }}
                        >
                          <RotateCcw size={14} /> Пройти заново
                        </button>
                      )}
                    </div>
                  </div>
                )}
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
                className={`nav-step-btn next ${isCompleted || allExercisesDone ? 'ready' : ''}`}
                disabled={!nextLesson}
                onClick={() => nextLesson && onSelectLesson(nextLesson.id)}
              >
                <span>{nextLesson ? `Урок ${nextLesson.num}` : 'Готово'}</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </section>
  );

  const practicePaneNode = (
        <section className="workbench-col lang-practice-col" style={{ flex: 1 }}>
          <div className="pane-toolbar">
            <div className="pane-toolbar-left">
              <span className="pane-label">
                Интерактивная практика ({solvedCount}/{exercises.length})
              </span>
            </div>
          </div>

          <div className="lang-ex-scroll">
            {allExercisesDone && (
              <div className="success-banner" style={{ marginBottom: 16 }}>
                <Award size={20} />
                <div>
                  <strong>Урок выполнен на 100% (+{lesson.xp} XP)</strong>
                  <span>
                    Все леммы урока добавлены в ваш словарь повторения. Можно переходить к следующему
                    уроку!
                  </span>
                </div>
              </div>
            )}

            {exercises.length === 0 ? (
              <div className="lang-empty-ex">
                <p>В этом уроке пока нет интерактивных упражнений.</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onCompleteLesson?.(lesson)}
                >
                  <CheckCircle2 size={14} />{' '}
                  {isCompleted ? 'Урок пройден' : 'Отметить урок пройденным'}
                </button>
              </div>
            ) : (
              <div className="lang-ex-card">
                <div className="lang-ex-steps">
                  {exercises.map((ex, i) => (
                    <button
                      key={ex.id}
                      type="button"
                      className={`sel-lv-btn ${i === exIdx ? 'active' : ''} ${
                        solvedMap[ex.id] ? 'done' : ''
                      }`}
                      onClick={() => goToEx(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                {currentEx && (
                  <div className="lang-ex-body">
                    <div className="lang-ex-head">
                      <span className="track-pill css">
                        {currentEx.type === 'choice'
                          ? 'Выбор перевода'
                          : currentEx.type === 'build'
                          ? 'Сборка фразы'
                          : 'Заполнение пропуска'}
                      </span>
                      {currentEx.audio && (
                        <button
                          type="button"
                          className="btn-ghost-xs"
                          onClick={() => speak(currentEx.audio)}
                        >
                          <Volume2 size={13} /> Прослушать
                        </button>
                      )}
                    </div>

                    <h3>{currentEx.prompt}</h3>

                    {currentEx.type === 'choice' && (
                      <div className="flash-options-grid">
                        {(currentEx.options || []).map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            className={`flash-opt-btn ${
                              selectedChoice === oi
                                ? exFeedback
                                  ? exFeedback.ok
                                    ? 'correct'
                                    : 'wrong'
                                  : 'selected'
                                : ''
                            }`}
                            onClick={() => {
                              setSelectedChoice(oi);
                              setExFeedback(null);
                            }}
                          >
                            <span className="flash-opt-key">{oi + 1}</span>
                            <span className="flash-opt-text">{opt}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {currentEx.type === 'build' && (
                      <div className="word-builder">
                        <div className="word-dropzone">
                          {pickedWords.length === 0 ? (
                            <span className="field-hint">
                              Нажимайте на слова ниже, чтобы собрать предложение…
                            </span>
                          ) : (
                            pickedWords.map((item) => (
                              <button
                                key={item.uid}
                                type="button"
                                className="word-chip picked"
                                onClick={() => {
                                  setPickedWords((prev) => prev.filter((p) => p.uid !== item.uid));
                                  setExFeedback(null);
                                }}
                              >
                                {item.word}
                              </button>
                            ))
                          )}
                        </div>
                        <div className="word-bank">
                          {(currentEx.words || []).map((word, wi) => {
                            const uid = `${currentEx.id}-${wi}`;
                            const used = pickedWords.some((p) => p.uid === uid);
                            return (
                              <button
                                key={uid}
                                type="button"
                                className={`word-chip ${used ? 'used' : ''}`}
                                disabled={used}
                                onClick={() => {
                                  setPickedWords((prev) => [...prev, { uid, word }]);
                                  setExFeedback(null);
                                }}
                              >
                                {word}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {currentEx.type === 'fill' && (
                      <div className="fill-box">
                        <div className="fill-sentence">{currentEx.sentence}</div>
                        <input
                          type="text"
                          value={fillInput}
                          onChange={(e) => {
                            setFillInput(e.target.value);
                            setExFeedback(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCheckExercise();
                            }
                          }}
                          placeholder="Введите пропущенное слово…"
                          spellCheck={false}
                        />
                      </div>
                    )}

                    {showHint && currentEx.hint && (
                      <div className="sel-hint">
                        <Lightbulb size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                        <InlineMd text={currentEx.hint} />
                      </div>
                    )}

                    {exFeedback && (
                      <div className={`status-box ${exFeedback.ok ? 'ok' : 'err'}`}>
                        {exFeedback.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                        <span>{exFeedback.msg}</span>
                      </div>
                    )}

                    <div className="lang-ex-actions">
                      <button type="button" className="btn-primary" onClick={handleCheckExercise}>
                        Проверить
                      </button>
                      {currentEx.hint && (
                        <button
                          type="button"
                          className="btn-ghost-xs"
                          onClick={() => setShowHint((h) => !h)}
                        >
                          <Lightbulb size={13} /> {showHint ? 'Скрыть подсказку' : 'Подсказка'}
                        </button>
                      )}
                      <button type="button" className="btn-ghost-xs" onClick={resetCurrentEx}>
                        <RotateCcw size={13} /> Сбросить
                      </button>
                      {exIdx < exercises.length - 1 && (
                        <button
                          type="button"
                          className="btn-secondary sm"
                          style={{ marginLeft: 'auto' }}
                          onClick={() => goToEx(exIdx + 1)}
                        >
                          Дальше <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
  );

  return (
    <WorkspaceCanvas
      storageKey="lang-lesson"
      defaultLayout="split"
      panes={[
        {
          id: 'theory',
          title: 'Теория и леммы',
          icon: BookOpen,
          accent: course?.accent || '#5865f2',
          content: theoryPaneNode,
        },
        {
          id: 'practice',
          title: `Практика (${solvedCount}/${exercises.length})`,
          icon: Dumbbell,
          accent: '#10b981',
          content: practicePaneNode,
        },
      ]}
    />
  );
}

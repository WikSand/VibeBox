import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckSquare,
  HelpCircle,
  ExternalLink,
  Play,
  Lightbulb,
  RotateCcw,
  Eye,
  CheckCircle2,
  XCircle,
  Circle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Copy,
  Check,
  Award,
  AlertTriangle,
  Info,
  Accessibility,
  List,
  Bookmark,
  Star,
  X,
  Layers,
  GitBranch,
  Download,
  FolderDown,
  RefreshCw,
} from 'lucide-react';
import { InlineMd, MarkdownBlock } from '../../shared/RichText';
import TheoryWidget from '../../shared/TheoryWidgets';
import { openSafeExternalUrl } from '../../services/safeUrl';

function isCompactCodeToken(str = '') {
  const s = String(str).trim();
  if (!s) return false;
  if (!s.includes(' ') && s.length <= 34) return true;
  if (/^<\/?[a-z!][^<>]*>$/i.test(s) && s.length <= 26) return true;
  return false;
}

function CodePill({ text }) {
  return (
    <code className={`tbl-code${isCompactCodeToken(text) ? ' nowrap' : ''}`}>
      {text}
    </code>
  );
}

function looksLikeCode(str = '') {
  const s = String(str).trim();
  if (!s || s.includes('`')) return false;
  if (/^[.#@:*][\w-]/.test(s)) return true;
  if (/^[a-z-]+\s*:\s*[^А-Яа-яЁё]+$/.test(s)) return true;
  if (/^[a-z0-9_(),.:/#%[\]="\s-]+$/i.test(s) && /[.:#()=\[\]@*_-]/.test(s) && s.length <= 48) {
    return true;
  }
  if (/^[a-z0-9_-]+$/i.test(s) && s.length <= 28) return true;
  return false;
}

function splitTopLevelSlash(str = '') {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(' || ch === '[') depth += 1;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (depth === 0 && str.slice(i, i + 3) === ' / ') {
      parts.push(str.slice(start, i));
      start = i + 3;
      i += 2;
    }
  }
  parts.push(str.slice(start));
  return parts;
}

function renderHtmlTokensInCell(text) {
  const trimmed = text.trim();
  // Single standalone tag: <meta charset="UTF-8">, <strong>, </p>
  if (/^<\/?[a-z!][^<>]*>$/i.test(trimmed)) {
    return <CodePill text={trimmed} />;
  }
  // Single paired HTML element with nothing outside: <title>Магазин книг</title>
  const pairedFull = /^<([a-z][a-z0-9]*)(?:\s[^<>]*)?>[\s\S]*<\/\1>$/i.exec(trimmed);
  if (pairedFull && !/<\/[^>]+>\s+[^<]/.test(trimmed)) {
    return <CodePill text={trimmed} />;
  }

  // Tokenize multiple tags or mixed text + tags (e.g. "<del> / <ins>", "<dt> (термин) и <dd> (описание)")
  const tokenRx = /<([a-z][a-z0-9]*)(?:\s[^<>]*)?>[^<>]*<\/\1>|<\/?[a-z!][^<>]*>/gi;
  const parts = [];
  let last = 0;
  let match;
  let k = 0;
  let onlyTagsAndSeps = true;

  while ((match = tokenRx.exec(trimmed)) !== null) {
    if (match.index > last) {
      const gap = trimmed.slice(last, match.index);
      if (!/^[\s/+,]+$/.test(gap)) onlyTagsAndSeps = false;
      parts.push({ type: 'text', value: gap, key: k++ });
    }
    parts.push({ type: 'tag', value: match[0], key: k++ });
    last = match.index + match[0].length;
  }
  if (last < trimmed.length) {
    const tail = trimmed.slice(last);
    if (!/^[\s/+,]+$/.test(tail)) onlyTagsAndSeps = false;
    parts.push({ type: 'text', value: tail, key: k++ });
  }

  if (!parts.some((p) => p.type === 'tag')) {
    return <InlineMd text={text} />;
  }

  if (onlyTagsAndSeps) {
    return (
      <span className="tbl-code-group">
        {parts.map((p) =>
          p.type === 'tag' ? (
            <CodePill key={p.key} text={p.value} />
          ) : p.value.trim() ? (
            <span key={p.key} className="tbl-code-sep">
              {p.value.trim()}
            </span>
          ) : null
        )}
      </span>
    );
  }

  return (
    <span className="tbl-mixed">
      {parts.map((p) =>
        p.type === 'tag' ? (
          <CodePill key={p.key} text={p.value} />
        ) : (
          <InlineMd key={p.key} text={p.value} />
        )
      )}
    </span>
  );
}

function TableCell({ value, isFirst }) {
  const text = String(value ?? '');
  const trimmed = text.trim();

  if (!trimmed) return null;

  // Respect explicit markdown backticks first
  if (trimmed.includes('`')) {
    return isFirst ? (
      <span className="tbl-key">
        <InlineMd text={text} />
      </span>
    ) : (
      <InlineMd text={text} />
    );
  }

  // Handle HTML tags (single, paired, compound "<del> / <ins>", or mixed with prose)
  if (/<\/?[a-z!]/i.test(trimmed)) {
    return renderHtmlTokensInCell(trimmed);
  }

  // Handle code tokens (CSS properties, selectors, attributes)
  if (looksLikeCode(trimmed)) {
    const slashParts = splitTopLevelSlash(trimmed);
    if (slashParts.length > 1) {
      return (
        <span className="tbl-code-group">
          {slashParts.map((part, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="tbl-code-sep">/</span>}
              <CodePill text={part.trim()} />
            </React.Fragment>
          ))}
        </span>
      );
    }
    return <CodePill text={trimmed} />;
  }

  if (isFirst) {
    return (
      <span className="tbl-key">
        <InlineMd text={text} />
      </span>
    );
  }
  return <InlineMd text={text} />;
}

function ConceptDossierCard({ concept, onTrySnippet }) {
  const [copiedSyntax, setCopiedSyntax] = useState(false);
  const [copiedUsage, setCopiedUsage] = useState(false);

  const copyText = (txt, setFlag) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setFlag(true);
    setTimeout(() => setFlag(false), 1400);
  };

  const tagKey = String(concept.tag || '').toLowerCase();

  return (
    <div className="concept-card">
      <div className="concept-head">
        <div className="concept-head-main">
          <code className={`concept-name ${tagKey}`}>{concept.name}</code>
          {concept.subtitle && <span className="concept-sub">{concept.subtitle}</span>}
        </div>
        {concept.tag && <span className={`concept-tag ${tagKey}`}>{concept.tag}</span>}
      </div>

      <div className="concept-grid">
        {concept.what && (
          <div className="concept-row">
            <div className="concept-label">Что это и для чего</div>
            <div className="concept-val">
              <InlineMd text={concept.what} />
            </div>
          </div>
        )}

        {concept.syntax && (
          <div className="concept-row">
            <div className="concept-label">Синтаксис</div>
            <div className="concept-val">
              <div className="concept-code-wrap">
                <pre>
                  <code>{concept.syntax}</code>
                </pre>
                <button
                  type="button"
                  className="icon-btn-sm concept-copy-btn"
                  onClick={() => copyText(concept.syntax, setCopiedSyntax)}
                  title="Скопировать синтаксис"
                >
                  {copiedSyntax ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          </div>
        )}

        {Array.isArray(concept.where) && concept.where.length > 0 && (
          <div className="concept-row">
            <div className="concept-label">Где и в каких случаях</div>
            <div className="concept-val">
              <ul className="concept-list">
                {concept.where.map((item, i) => (
                  <li key={i}>
                    <InlineMd text={item} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {concept.usage && (
          <div className="concept-row">
            <div className="concept-label">Как применять</div>
            <div className="concept-val">
              <div className="concept-code-wrap usage">
                <div className="concept-code-bar">
                  <span className={`lang-tag ${(concept.usage.lang || '').toLowerCase()}`}>
                    {(concept.usage.lang || 'code').toUpperCase()}
                  </span>
                  <div className="theory-code-btns">
                    {(concept.usage.tryHtml || concept.usage.tryCss) && onTrySnippet && (
                      <button
                        type="button"
                        className="btn-try"
                        onClick={() =>
                          onTrySnippet(concept.usage.tryHtml || '', concept.usage.tryCss || '')
                        }
                      >
                        <Play size={10} />
                        <span>Попробовать</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-copy-xs"
                      onClick={() => copyText(concept.usage.code, setCopiedUsage)}
                    >
                      {copiedUsage ? <Check size={11} /> : <Copy size={11} />}
                      <span>{copiedUsage ? 'Готово' : 'Копия'}</span>
                    </button>
                  </div>
                </div>
                <pre>
                  <code>{concept.usage.code}</code>
                </pre>
              </div>
              {concept.usage.note && (
                <p className="concept-note">
                  <InlineMd text={concept.usage.note} />
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {concept.caution && (
        <div className="concept-caution">
          <AlertTriangle size={13} />
          <span>
            <strong>Важно:</strong> <InlineMd text={concept.caution} />
          </span>
        </div>
      )}
    </div>
  );
}

function SnippetCard({ code, onTrySnippet }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code.snippet).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="theory-code">
      <div className="theory-code-head">
        <span className="theory-code-title">
          <strong className={`lang-tag ${code.lang}`}>{code.lang?.toUpperCase()}</strong>
          <span>{code.title}</span>
        </span>
        <div className="theory-code-btns">
          {(code.tryHtml || code.tryCss) && (
            <button
              type="button"
              className="btn-try"
              onClick={() => onTrySnippet(code.tryHtml, code.tryCss)}
            >
              <Play size={11} />
              <span>В редактор</span>
            </button>
          )}
          <button
            type="button"
            className="btn-copy-xs"
            onClick={handleCopy}
            title="Скопировать код"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Готово' : 'Копия'}</span>
          </button>
        </div>
      </div>
      <pre>
        <code>{code.snippet}</code>
      </pre>
    </div>
  );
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
}) {
  const [revealedHints, setRevealedHints] = useState(0);
  const [confirmSol, setConfirmSol] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Quiz state
  const [answers, setAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setRevealedHints(0);
    setConfirmSol(false);
    setConfirmReset(false);
    setAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id]);

  const passedCount = checkResults.filter((c) => c.passed).length;
  const totalChecks = lesson.checks?.length || 0;
  const allPassed = totalChecks > 0 && passedCount === totalChecks;
  const availableHints =
    lesson.hints && lesson.hints.length > 0
      ? lesson.hints
      : (lesson.checks || []).map((c) => c.hint).filter(Boolean);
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

  const openExternal = (url) => openSafeExternalUrl(url);

  const handleSubmitQuiz = () => {
    if (!lesson.quiz?.length) return;
    let score = 0;
    lesson.quiz.forEach((q, idx) => {
      if (answers[idx] === q.answer) score++;
    });
    setQuizSubmitted(true);
    onQuizFinish(lesson.id, score, lesson.quiz.length);
  };

  const calloutIcon = (type) => {
    if (type === 'warn') return <AlertTriangle size={15} />;
    if (type === 'a11y') return <Accessibility size={15} />;
    if (type === 'tip') return <Lightbulb size={15} />;
    return <Info size={15} />;
  };

  return (
    <section className="lesson-pane" aria-label="Материалы урока">
      {/* Lesson Pane Tabs */}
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

      {/* Scrollable Body */}
      <div className="lesson-scroll">
        <div className="lesson-content-measure">
          {/* Calm Editorial Header */}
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
                  {lesson.isProjectFinal && window.desktopAPI?.isElectron && onExportProjectFolder && (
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

          {/* === TAB 1: THEORY === */}
          {activeTab === 'theory' && (
            <div className="theory-body">
              {lesson.widget && <TheoryWidget type={lesson.widget} />}

              {lesson.theoryMd && (
                <div className="theory-md-body">
                  <MarkdownBlock
                    text={lesson.theoryMd}
                    onInsertCode={courseMode !== 'theory' ? onInsertCode : undefined}
                  />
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
                                  <TableCell value={cell} isFirst={ci === 0} />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {Array.isArray(sec.concepts) && sec.concepts.length > 0 && (
                    <div className="concepts-stack">
                      {sec.concepts.map((concept, ci) => (
                        <ConceptDossierCard
                          key={ci}
                          concept={concept}
                          onTrySnippet={onTrySnippet}
                        />
                      ))}
                    </div>
                  )}
                  {sec.code && <SnippetCard code={sec.code} onTrySnippet={onTrySnippet} />}
                  {sec.callout && (
                    <div className={`callout ${sec.callout.type || 'info'}`}>
                      <div className="callout-icon">{calloutIcon(sec.callout.type)}</div>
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

              {lesson.sources?.length > 0 && (
                <div className="sources-box">
                  <div className="sources-label">Источники документации</div>
                  <div className="sources-links">
                    {lesson.sources.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`source-chip ${s.provider.toLowerCase()}`}
                        onClick={() => openExternal(s.url)}
                      >
                        <strong>{s.provider}</strong>
                        <span>{s.title}</span>
                        <ExternalLink size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="theory-cta-row">
                {hasCardsTab && !hasTasksTab ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onTabChange('cards')}
                  >
                    <Layers size={15} />
                    <span>
                      Практика на карточках ({masteredCardsCount}/{totalCards})
                    </span>
                  </button>
                ) : hasTasksTab ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onTabChange('tasks')}
                  >
                    <CheckSquare size={15} />
                    <span>
                      {totalChecks > 0
                        ? `Перейти к заданиям (${totalChecks})`
                        : 'Перейти к заданию'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={onToggleComplete}
                  >
                    <CheckCircle2 size={15} />
                    <span>{isCompleted ? 'Отмечен пройденным' : 'Отметить пройденным'}</span>
                  </button>
                )}
                {hasCardsTab && hasTasksTab && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onTabChange('cards')}
                  >
                    <Layers size={14} />
                    <span>Карточки ({masteredCardsCount}/{totalCards})</span>
                  </button>
                )}
                {!hasTasksTab && hasQuizTab && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onTabChange('quiz')}
                  >
                    <HelpCircle size={14} />
                    <span>Пройти тест</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    onAskAi(
                      `Объясни тему «${lesson.title}» из курса «${courseTitle}» простыми словами с понятным примером.`
                    )
                  }
                >
                  <Sparkles size={14} />
                  <span>Спросить ИИ</span>
                </button>
              </div>
            </div>
          )}

          {/* === TAB: CARDS (Block 1 Practice) === */}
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

          {/* === TAB 2: TASKS === */}
          {activeTab === 'tasks' && (
            <div className="tasks-body">
              <div className="task-brief">
                <h3>Практическое задание</h3>
                <p>
                  <InlineMd text={lesson.taskIntro} />
                </p>
              </div>

              {allPassed && (
                <div className="success-banner">
                  <Award size={19} />
                  <div>
                    <strong>
                      {lesson.isProjectFinal
                        ? `Проект «${lesson.projectTitle || lesson.title}» готов на 100%!`
                        : 'Урок выполнен на 100%'}
                    </strong>
                    <span>
                      {lesson.isProjectFinal
                        ? `Все проверки пройдены (+${lesson.xp} XP). Скачайте готовый проект себе на ПК кнопкой выше или переходите к следующей ветке.`
                        : `Все проверки пройдены (+${lesson.xp} XP). Закрепите тему мини-тестом или переходите к следующему уроку.`}
                    </span>
                  </div>
                </div>
              )}

              <div className="checks-list">
                {(lesson.checks || []).map((check) => {
                  const res = checkResults.find((r) => r.id === check.id);
                  const state = res ? (res.passed ? 'pass' : 'fail') : 'idle';
                  return (
                    <div key={check.id} className={`check-row ${state}`}>
                      <span className="check-icon">
                        {state === 'pass' ? (
                          <CheckCircle2 size={16} />
                        ) : state === 'fail' ? (
                          <XCircle size={16} />
                        ) : (
                          <Circle size={16} />
                        )}
                      </span>
                      <div className="check-text">
                        <div>{check.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="task-actions">
                {totalChecks > 0 ? (
                  <button type="button" className="btn-primary" onClick={onRunChecks}>
                    <Play size={14} />
                    <span>Проверить код</span>
                  </button>
                ) : (
                  <button type="button" className="btn-primary" onClick={onToggleComplete}>
                    <CheckCircle2 size={14} />
                    <span>{isCompleted ? 'Урок пройден' : 'Отметить выполненным'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    onAskAi('Проверь мой код, найди ошибки и подскажи, как улучшить решение.')
                  }
                >
                  <Sparkles size={14} />
                  <span>Проверить с ИИ</span>
                </button>
              </div>

              {availableHints.length > 0 && (
                <div className="hints-box">
                  <div className="hints-head">
                    <span>
                      <Lightbulb size={14} /> Подсказки ({revealedHints}/{availableHints.length})
                    </span>
                    {revealedHints < availableHints.length && (
                      <button
                        type="button"
                        className="btn-ghost-xs"
                        onClick={() => setRevealedHints((h) => h + 1)}
                      >
                        Показать #{revealedHints + 1}
                      </button>
                    )}
                  </div>
                  {revealedHints > 0 && (
                    <ol className="hints-list">
                      {availableHints.slice(0, revealedHints).map((h, i) => (
                        <li key={i}>
                          <InlineMd text={h} />
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}

              {lesson.bonusChallenge && (
                <div className="bonus-box">
                  <strong>
                    <Star size={12} /> Бонус-челлендж
                  </strong>
                  <p>
                    <InlineMd text={lesson.bonusChallenge} />
                  </p>
                </div>
              )}

              <div className="task-util-row">
                {!confirmReset ? (
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => setConfirmReset(true)}
                  >
                    <RotateCcw size={12} />
                    <span>Сбросить код</span>
                  </button>
                ) : (
                  <div className="confirm-inline">
                    <span>Сбросить к шаблону?</span>
                    <button
                      type="button"
                      className="btn-danger-xs"
                      onClick={() => {
                        onResetCode();
                        setConfirmReset(false);
                      }}
                    >
                      Да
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
                {!confirmSol ? (
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => setConfirmSol(true)}
                  >
                    <Eye size={12} />
                    <span>Показать решение</span>
                  </button>
                ) : (
                  <div className="confirm-inline">
                    <span>Заменить ваш код?</span>
                    <button
                      type="button"
                      className="btn-danger-xs"
                      onClick={() => {
                        onApplySolution();
                        setConfirmSol(false);
                      }}
                    >
                      Да
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-xs"
                      onClick={() => setConfirmSol(false)}
                    >
                      Отмена
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === TAB 3: QUIZ === */}
          {activeTab === 'quiz' && (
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
                    <RotateCcw size={14} />
                    <span>Пройти заново</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Next / Prev Lesson Bar */}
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

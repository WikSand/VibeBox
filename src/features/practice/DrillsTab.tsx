import { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  Code2,
  Eye,
  Lightbulb,
  PanelLeft,
  Play,
  RotateCcw,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { CODE_DRILLS } from '@/content/drills';
import { runChecks } from '@/services/validator';
import { InlineMd } from '@/shared/RichText';
import CodeEditor from '@/shared/CodeEditor';
import PreviewPane from '@/shared/PreviewPane';
import WorkspaceCanvas from '@/shared/workspace/WorkspaceCanvas';
import type {
  AiContext,
  CheckResult,
  CodeDrill,
  DrillCodeBuffer,
  EditorPreferences,
  ThemeMode,
} from '@/types';

const DRILLS = CODE_DRILLS as unknown as CodeDrill[];

interface DrillsTabProps {
  theme: ThemeMode;
  isCompact?: boolean;
  editorPrefs?: Partial<EditorPreferences>;
  completedDrills?: string[];
  drillCode?: Record<string, DrillCodeBuffer>;
  onSaveDrillCode?: (drillId: string, buf: DrillCodeBuffer) => void;
  onCompleteDrill: (id: string, xp: number) => void;
  onOpenInPlayground?: (snippet: { name: string; html: string; css: string }) => void;
  onSyncContext?: (ctx: Partial<AiContext>) => void;
}

export default function DrillsTab({
  theme,
  isCompact = false,
  editorPrefs = {},
  completedDrills = [],
  drillCode = {},
  onSaveDrillCode,
  onCompleteDrill,
  onOpenInPlayground,
  onSyncContext,
}: DrillsTabProps) {
  const [activeId, setActiveId] = useState(DRILLS[0].id);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'TODO' | 'DONE'>('ALL');
  const [diffFilter, setDiffFilter] = useState('ALL');
  const [showList, setShowList] = useState(true);
  const [briefCollapsed, setBriefCollapsed] = useState(false);
  const [previewMode, setPreviewMode] = useState<'mine' | 'target'>('mine');

  const doneSet = useMemo(() => new Set(completedDrills), [completedDrills]);

  const filteredDrills = useMemo(
    () =>
      DRILLS.filter((d) => {
        if (statusFilter === 'TODO' && doneSet.has(d.id)) return false;
        if (statusFilter === 'DONE' && !doneSet.has(d.id)) return false;
        if (diffFilter !== 'ALL' && d.difficulty !== diffFilter) return false;
        return true;
      }),
    [statusFilter, diffFilter, doneSet]
  );

  const drill = DRILLS.find((d) => d.id === activeId) || DRILLS[0];
  const currentIdx = DRILLS.findIndex((d) => d.id === drill.id);
  const nextDrill =
    DRILLS.slice(currentIdx + 1).find((d) => !doneSet.has(d.id)) || DRILLS[currentIdx + 1] || null;

  const savedForDrill = drillCode?.[drill.id];
  const [html, setHtml] = useState(savedForDrill?.html ?? drill.starterHtml);
  const [css, setCss] = useState(savedForDrill?.css ?? drill.starterCss);
  const [tab, setTab] = useState<'html' | 'css'>(drill.topic === 'HTML Forms' ? 'html' : 'css');
  const [results, setResults] = useState<CheckResult[]>([]);
  const [revealedHints, setRevealedHints] = useState(0);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'solution' | null>(null);

  const drillHints = useMemo(
    () => (drill.checks || []).map((c) => c.hint || '').filter(Boolean),
    [drill]
  );

  const checkSeqRef = useRef(0);
  const dirtyRef = useRef(false);
  const latestBufRef = useRef({ drillId: drill.id, html, css });

  latestBufRef.current = { drillId: drill.id, html, css };

  useEffect(() => {
    const saved = drillCode?.[drill.id];
    setHtml(saved?.html ?? drill.starterHtml);
    setCss(saved?.css ?? drill.starterCss);
    dirtyRef.current = false;
    checkSeqRef.current += 1;
    setTab(drill.topic === 'HTML Forms' ? 'html' : 'css');
    setResults([]);
    setRevealedHints(0);
    setConfirmAction(null);
    setPreviewMode('mine');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drill.id]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (dirtyRef.current) {
        dirtyRef.current = false;
        onSaveDrillCode?.(drill.id, { html, css });
      }
    }, 500);
    return () => {
      clearTimeout(t);
      if (dirtyRef.current) {
        dirtyRef.current = false;
        const snap = latestBufRef.current;
        onSaveDrillCode?.(snap.drillId, { html: snap.html, css: snap.css });
      }
    };
  }, [drill.id, html, css, onSaveDrillCode]);

  useEffect(() => {
    onSyncContext?.({
      mode: 'Тренажёр (мини-задача)',
      lesson: {
        id: drill.id,
        moduleId: 'drills',
        num: 0,
        track: 'CSS',
        title: drill.title,
        taskIntro: drill.description,
        summary: drill.description,
      },
      html,
      css,
      checkResults: results,
    });
  }, [drill.id, drill.title, drill.description, html, css, results, onSyncContext]);

  const handleCheck = async () => {
    const seq = ++checkSeqRef.current;
    const targetDrill = drill;
    const res = await runChecks(targetDrill.checks, html, css);
    if (seq !== checkSeqRef.current) return;
    setResults(res);
    if (res.length > 0 && res.every((r) => r.passed)) {
      onCompleteDrill(targetDrill.id, targetDrill.xp || 40);
    }
  };

  const allPassed = results.length > 0 && results.every((r) => r.passed);
  const passedCount = results.filter((r) => r.passed).length;

  return (
    <div className="drill-layout">
      {showList && (
        <aside className="drill-list">
          <div className="drill-list-head" style={{ justifyContent: 'space-between' }}>
            <span>
              Задачи ({doneSet.size}/{DRILLS.length})
            </span>
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => setShowList(false)}
              title="Скрыть список задач"
              aria-label="Скрыть список задач"
            >
              <X size={13} />
            </button>
          </div>

          <div className="drill-filters">
            <div className="drill-filter-row">
              {(
                [
                  { id: 'ALL', label: 'Все' },
                  { id: 'TODO', label: 'Новые' },
                  { id: 'DONE', label: 'Решённые' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`drill-chip ${statusFilter === f.id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="drill-filter-row">
              {['ALL', 'Лёгкий', 'Средний', 'Продвинутый'].map((df) => (
                <button
                  key={df}
                  type="button"
                  className={`drill-chip sm ${diffFilter === df ? 'active' : ''}`}
                  onClick={() => setDiffFilter(df)}
                >
                  {df === 'ALL' ? 'Любая' : df}
                </button>
              ))}
            </div>
          </div>

          <div className="drill-list-scroll">
            {filteredDrills.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`drill-card-btn ${d.id === drill.id ? 'active' : ''}`}
                onClick={() => setActiveId(d.id)}
              >
                <div className="drill-card-top">
                  <span className="drill-topic">{d.topic}</span>
                  {doneSet.has(d.id) && <CheckCircle2 size={14} className="ok-icon" />}
                </div>
                <strong>{d.title}</strong>
                <div className="drill-card-meta">
                  <span>{d.difficulty}</span>
                  <span className="xp-text">+{d.xp} XP</span>
                </div>
              </button>
            ))}
            {filteredDrills.length === 0 && (
              <div className="empty-hint">Нет задач по выбранному фильтру.</div>
            )}
          </div>
        </aside>
      )}

      <div className="drill-workspace">
        <div className="drill-mobile-pick">
          <select
            value={drill.id}
            onChange={(e) => setActiveId(e.target.value)}
            aria-label="Выбрать задачу"
          >
            {DRILLS.map((d, i) => (
              <option key={d.id} value={d.id}>
                {doneSet.has(d.id) ? '✓ ' : ''}
                {i + 1}. {d.title} ({d.topic} · +{d.xp} XP)
              </option>
            ))}
          </select>
        </div>

        <div className={`drill-brief ${briefCollapsed ? 'collapsed' : ''}`}>
          <div className="drill-brief-text">
            <div className="lesson-eyebrow">
              {!showList && (
                <button
                  type="button"
                  className="panel-restore-btn"
                  onClick={() => setShowList(true)}
                  title="Показать список задач"
                >
                  <PanelLeft size={12} /> <span>Задачи</span>
                </button>
              )}
              <span className="eyebrow-track css">{drill.topic}</span>
              <span className="eyebrow-dot">·</span>
              <span>{drill.difficulty}</span>
              <span className="eyebrow-dot">·</span>
              <span>+{drill.xp} XP</span>
              {doneSet.has(drill.id) && (
                <span className="eyebrow-done">
                  <CheckCircle2 size={11} /> Решено
                </span>
              )}
            </div>
            <h2>{drill.title}</h2>
            {!briefCollapsed && (
              <p>
                <InlineMd text={drill.description} />
              </p>
            )}
          </div>

          <div className="drill-brief-actions">
            <button type="button" className="btn-primary sm" onClick={handleCheck}>
              <Play size={13} />
              <span>Проверить</span>
            </button>

            {allPassed && nextDrill && (
              <button
                type="button"
                className="btn-secondary sm"
                onClick={() => setActiveId(nextDrill.id)}
              >
                <span>Следующая</span>
                <ChevronRight size={13} />
              </button>
            )}

            {drillHints.length > 0 && revealedHints < drillHints.length && (
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setRevealedHints((h) => h + 1)}
              >
                <Lightbulb size={13} /> Подсказка ({revealedHints}/{drillHints.length})
              </button>
            )}

            {confirmAction === 'reset' ? (
              <div className="confirm-inline">
                <button
                  type="button"
                  className="btn-danger-xs"
                  onClick={() => {
                    dirtyRef.current = true;
                    setHtml(drill.starterHtml);
                    setCss(drill.starterCss);
                    setResults([]);
                    setConfirmAction(null);
                  }}
                >
                  Сбросить
                </button>
                <button
                  type="button"
                  className="btn-ghost-xs"
                  onClick={() => setConfirmAction(null)}
                >
                  Отмена
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setConfirmAction('reset')}
              >
                <RotateCcw size={13} /> Сброс
              </button>
            )}

            {confirmAction === 'solution' ? (
              <div className="confirm-inline">
                <button
                  type="button"
                  className="btn-danger-xs"
                  onClick={() => {
                    setHtml(drill.solutionHtml || '');
                    setCss(drill.solutionCss || '');
                    setConfirmAction(null);
                  }}
                >
                  Показать код
                </button>
                <button
                  type="button"
                  className="btn-ghost-xs"
                  onClick={() => setConfirmAction(null)}
                >
                  Отмена
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setConfirmAction('solution')}
              >
                <Eye size={13} /> Решение
              </button>
            )}

            {onOpenInPlayground && (
              <button
                type="button"
                className="icon-btn-sm"
                onClick={() => onOpenInPlayground({ name: drill.title, html, css })}
                title="Открыть в Песочнице"
              >
                <ArrowUpRight size={13} />
              </button>
            )}

            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => setBriefCollapsed((c) => !c)}
              title={briefCollapsed ? 'Развернуть условие' : 'Свернуть условие'}
            >
              {briefCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>
          </div>
        </div>

        {!briefCollapsed && (
          <div className={`drill-checks-strip ${allPassed ? 'ok' : ''}`}>
            {(drill.checks || []).map((chk) => {
              const res = results.find((r) => r.id === chk.id);
              const st = res ? (res.passed ? 'pass' : 'fail') : 'idle';
              return (
                <span key={chk.id} className={`dcheck ${st}`}>
                  {st === 'pass' ? (
                    <CheckCircle2 size={13} />
                  ) : st === 'fail' ? (
                    <XCircle size={13} />
                  ) : (
                    <Circle size={12} />
                  )}
                  {chk.label}
                </span>
              );
            })}
            {results.length > 0 && (
              <span className="drill-check-summary">
                {passedCount}/{drill.checks.length}
              </span>
            )}
          </div>
        )}

        {revealedHints > 0 && (
          <div className="drill-hint-bar">
            <Lightbulb size={13} className="accent-orange" />
            <span>
              <InlineMd text={drillHints[revealedHints - 1]} />
            </span>
            <button
              type="button"
              className="icon-btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => setRevealedHints(0)}
              title="Скрыть подсказку"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <WorkspaceCanvas
          storageKey="drills-workspace"
          defaultLayout="split"
          isCompact={isCompact}
          panes={[
            {
              id: 'editor',
              title: 'Редактор',
              icon: Code2,
              accent: '#f97316',
              content: (
                <div className="editor-pane" style={{ flex: 1 }}>
                  <div className="pane-toolbar">
                    <div className="file-tabs">
                      <button
                        type="button"
                        className={`file-tab html ${tab === 'html' ? 'active' : ''}`}
                        onClick={() => setTab('html')}
                      >
                        <span className="dot" /> index.html
                      </button>
                      <button
                        type="button"
                        className={`file-tab css ${tab === 'css' ? 'active' : ''}`}
                        onClick={() => setTab('css')}
                      >
                        <span className="dot" /> style.css
                      </button>
                    </div>
                  </div>
                  <div className="editor-body">
                    <CodeEditor
                      docKey={`${drill.id}:${tab}`}
                      value={tab === 'html' ? html : css}
                      onChange={(val) => {
                        dirtyRef.current = true;
                        if (tab === 'html') setHtml(val);
                        else setCss(val);
                      }}
                      language={tab}
                      theme={theme}
                      {...editorPrefs}
                      onRun={handleCheck}
                    />
                  </div>
                </div>
              ),
            },
            {
              id: 'preview',
              title: previewMode === 'target' ? 'Образец (цель)' : 'Результат',
              icon: Eye,
              accent: '#38bdf8',
              content: (
                <PreviewPane
                  html={previewMode === 'target' ? drill.solutionHtml || '' : html}
                  css={previewMode === 'target' ? drill.solutionCss || '' : css}
                  title={previewMode === 'target' ? 'Образец (цель)' : 'Мой результат'}
                  headerExtra={
                    <div className="pane-toolbar-left">
                      <div className="preview-mode-switch" role="tablist">
                        <button
                          type="button"
                          className={previewMode === 'mine' ? 'active' : ''}
                          onClick={() => setPreviewMode('mine')}
                        >
                          Мой результат
                        </button>
                        <button
                          type="button"
                          className={previewMode === 'target' ? 'active' : ''}
                          onClick={() => setPreviewMode('target')}
                          title="Посмотреть визуальный образец (без кода)"
                        >
                          <Target size={11} /> Образец
                        </button>
                      </div>
                    </div>
                  }
                  compact
                />
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

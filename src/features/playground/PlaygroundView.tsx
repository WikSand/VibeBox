import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Code2,
  Columns,
  Download,
  Eye,
  FolderDown,
  FolderOpen,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PLAYGROUND_TEMPLATES } from '@/content/templates';
import { platform } from '@/platform';
import CodeEditor from '@/shared/CodeEditor';
import PreviewPane from '@/shared/PreviewPane';
import WorkspaceCanvas, { type WorkspacePaneDef } from '@/shared/workspace/WorkspaceCanvas';
import type { AiContext, EditorPreferences, SavedPlaygroundProject, ThemeMode } from '@/types';
import type { PlaygroundDraft } from '@/stores';

interface PlaygroundViewProps {
  theme: ThemeMode;
  isCompact?: boolean;
  editorPrefs?: Partial<EditorPreferences>;
  initialDraft: PlaygroundDraft | null;
  savedProjects: SavedPlaygroundProject[];
  onSaveProject: (proj: { name: string; html: string; css: string }) => void;
  onDeleteProject: (id: string) => void;
  onExportHtml: (name: string, html: string, css: string) => void;
  onExportFolder: (name: string, html: string, css: string) => void;
  onSyncContext?: (ctx: Partial<AiContext>) => void;
  onAskAi: (prompt: string) => void;
}

export default function PlaygroundView({
  theme,
  isCompact = false,
  editorPrefs = {},
  initialDraft,
  savedProjects,
  onSaveProject,
  onDeleteProject,
  onExportHtml,
  onExportFolder,
  onSyncContext,
  onAskAi,
}: PlaygroundViewProps) {
  const [projectName, setProjectName] = useState(initialDraft?.name || 'Карточка профиля');
  const [html, setHtml] = useState(initialDraft?.html ?? PLAYGROUND_TEMPLATES[0].html);
  const [css, setCss] = useState(initialDraft?.css ?? PLAYGROUND_TEMPLATES[0].css);
  const [activeTab, setActiveTab] = useState<'html' | 'css'>('html');
  const [splitMode, setSplitMode] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const docVersion = initialDraft?.stamp || 0;

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  useEffect(() => {
    if (initialDraft?.stamp) {
      setProjectName(initialDraft.name || 'Новый фрагмент');
      setHtml(initialDraft.html ?? '');
      setCss(initialDraft.css ?? '');
    }
  }, [initialDraft]);

  useEffect(() => {
    onSyncContext?.({
      mode: 'Песочница (свободная практика)',
      lesson: {
        id: 'playground',
        moduleId: 'playground',
        num: 0,
        track: 'HTML',
        title: `Проект: ${projectName}`,
        taskIntro: 'Свободная вёрстка HTML и CSS',
      },
      html,
      css,
      checkResults: [],
    });
  }, [projectName, html, css, onSyncContext]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2000);
  };

  const handleSave = () => {
    const clean = projectName.trim() || 'Мой проект';
    onSaveProject({ name: clean, html, css });
    showToast(`Проект «${clean}» сохранён!`);
  };

  const editorContent = (
    <div className="editor-pane" style={{ flex: 1 }}>
      {!splitMode ? (
        <>
          <div className="pane-toolbar">
            <div className="file-tabs">
              <button
                type="button"
                className={`file-tab html ${activeTab === 'html' ? 'active' : ''}`}
                onClick={() => setActiveTab('html')}
              >
                <span className="dot" /> index.html
              </button>
              <button
                type="button"
                className={`file-tab css ${activeTab === 'css' ? 'active' : ''}`}
                onClick={() => setActiveTab('css')}
              >
                <span className="dot" /> style.css
              </button>
            </div>
          </div>
          <div className="editor-body">
            <CodeEditor
              docKey={`pg:${docVersion}:${activeTab}`}
              value={activeTab === 'html' ? html : css}
              onChange={activeTab === 'html' ? setHtml : setCss}
              language={activeTab}
              theme={theme}
              {...editorPrefs}
            />
          </div>
        </>
      ) : (
        <div className="dual-editors">
          <div className="dual-col">
            <div className="pane-toolbar">
              <span className="file-tab html active">
                <span className="dot" /> index.html
              </span>
            </div>
            <div className="editor-body">
              <CodeEditor
                value={html}
                onChange={setHtml}
                language="html"
                theme={theme}
                {...editorPrefs}
              />
            </div>
          </div>
          <div className="dual-col">
            <div className="pane-toolbar">
              <span className="file-tab css active">
                <span className="dot" /> style.css
              </span>
            </div>
            <div className="editor-body">
              <CodeEditor
                value={css}
                onChange={setCss}
                language="css"
                theme={theme}
                {...editorPrefs}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const previewContent = (
    <PreviewPane
      html={html}
      css={css}
      title={projectName}
      onExport={() => onExportHtml(projectName, html, css)}
    />
  );

  const panes = useMemo<WorkspacePaneDef[]>(
    () => [
      { id: 'editor', title: 'Редактор', icon: Code2, accent: '#f97316', content: editorContent },
      { id: 'preview', title: 'Превью', icon: Eye, accent: '#38bdf8', content: previewContent },
    ],
    [editorContent, previewContent]
  );

  return (
    <div className="view-shell">
      <div className="subnav-bar pg-bar">
        <div className="pg-left">
          <input
            type="text"
            className="pg-name-input"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Название проекта…"
          />
          <select
            className="pg-tpl-select"
            value=""
            onChange={(e) => {
              const tpl = PLAYGROUND_TEMPLATES.find((t) => t.id === e.target.value);
              if (tpl) {
                setProjectName(tpl.name);
                setHtml(tpl.html);
                setCss(tpl.css);
              }
            }}
          >
            <option value="">Загрузить шаблон…</option>
            {PLAYGROUND_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button type="button" className="btn-primary sm" onClick={handleSave}>
            <Save size={13} /> <span className="hide-sm">Сохранить</span>
          </button>
          {savedProjects.length > 0 && (
            <button
              type="button"
              className={`icon-btn-sm ${showSaved ? 'active' : ''}`}
              onClick={() => setShowSaved((s) => !s)}
              title="Мои сохранённые проекты"
            >
              <FolderOpen size={14} /> <span>{savedProjects.length}</span>
            </button>
          )}
          {toast && <span className="pg-toast">{toast}</span>}
        </div>
        <div className="pg-right">
          <button
            type="button"
            className={`icon-btn-sm ${splitMode ? 'active' : ''}`}
            onClick={() => setSplitMode((s) => !s)}
            title="Показать HTML и CSS рядом"
          >
            <Columns size={14} />
          </button>
          <button
            type="button"
            className="icon-btn-sm"
            onClick={() =>
              onAskAi(
                'Сделай code review моего проекта в песочнице и предложи 3 улучшения дизайна или семантики.'
              )
            }
            title="Ревью кода с ИИ"
          >
            <Sparkles size={14} /> <span className="hide-md">Ревью ИИ</span>
          </button>
          <button
            type="button"
            className="icon-btn-sm"
            onClick={() => onExportHtml(projectName, html, css)}
            title="Скачать .html файл"
          >
            <Download size={14} />
          </button>
          {platform.isElectron && (
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => onExportFolder(projectName, html, css)}
              title="Сохранить отдельные index.html и style.css в папку"
            >
              <FolderDown size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="pg-body">
        {showSaved && savedProjects.length > 0 && (
          <aside className="pg-saved-bar">
            <div className="drill-list-head" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <FolderOpen size={13} /> Мои проекты ({savedProjects.length})
              </span>
              <button
                type="button"
                className="icon-btn-sm"
                onClick={() => setShowSaved(false)}
                title="Закрыть панель проектов"
              >
                <X size={13} />
              </button>
            </div>
            {savedProjects.map((p) => (
              <div key={p.id} className="saved-proj-row">
                <button
                  type="button"
                  className="saved-proj-load"
                  onClick={() => {
                    setProjectName(p.name);
                    setHtml(p.html);
                    setCss(p.css);
                  }}
                >
                  <strong>{p.name}</strong>
                  <span>
                    {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString('ru-RU') : ''}
                  </span>
                </button>
                <button
                  type="button"
                  className="icon-btn-sm"
                  onClick={() => onDeleteProject(p.id)}
                  title="Удалить проект"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </aside>
        )}

        <WorkspaceCanvas
          storageKey="playground"
          panes={panes}
          defaultLayout="split"
          isCompact={isCompact}
        />
      </div>
    </div>
  );
}

import type React from 'react';
import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Download,
  Globe,
  Grid3X3,
  Monitor,
  RotateCw,
  Shield,
  Smartphone,
  Tablet,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { buildPreviewDocument } from '@/services/previewBuilder';

function isBodyEmpty(html = ''): boolean {
  const withoutComments = String(html).replace(/<!--[\s\S]*?-->/g, '');
  const bodyMatch = withoutComments.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const inner = bodyMatch ? bodyMatch[1] : withoutComments;
  return inner.trim().length === 0;
}

interface ConsoleEntry {
  level: string;
  text: string;
}

interface PreviewPaneProps {
  html: string;
  css: string;
  js?: string;
  showConsole?: boolean;
  title?: string;
  onExport?: () => void;
  onClose?: () => void;
  headerExtra?: React.ReactNode;
  compact?: boolean;
}

export default function PreviewPane({
  html,
  css,
  js = '',
  showConsole = false,
  title = 'Превью',
  onExport,
  onClose,
  headerExtra = null,
  compact = false,
}: PreviewPaneProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showOutlines, setShowOutlines] = useState(false);
  const [allowExternal, setAllowExternal] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [consoleOpen, setConsoleOpen] = useState(showConsole);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [debounced, setDebounced] = useState(() => ({ html, css, js, runId: 1 }));
  const runIdRef = useRef(1);
  const isFirstMountRef = useRef(true);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  runIdRef.current = debounced.runId;

  useEffect(() => {
    setConsoleOpen(showConsole);
  }, [showConsole]);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    const t = setTimeout(() => {
      setLogs([]);
      setDebounced((prev) => {
        const nextRunId = prev.runId + 1;
        runIdRef.current = nextRunId;
        return { html, css, js, runId: nextRunId };
      });
    }, 220);
    return () => clearTimeout(t);
  }, [html, css, js, reloadKey]);

  useEffect(() => {
    if (!showConsole) return;
    const onMessage = (ev: MessageEvent) => {
      if (iframeRef.current && ev.source !== iframeRef.current.contentWindow) return;
      const d = ev.data as { __mlConsole?: boolean; runId?: string | number; level?: string; text?: unknown };
      if (!d || !d.__mlConsole) return;
      if (String(d.runId) !== String(runIdRef.current)) return;
      setLogs((prev) => [
        ...prev.slice(-80),
        { level: d.level || 'log', text: String(d.text ?? '') },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [showConsole]);

  const srcDoc = useMemo(
    () =>
      buildPreviewDocument(debounced.html, debounced.css, {
        showOutlines,
        js: showConsole ? debounced.js : '',
        captureConsole: showConsole,
        runId: String(debounced.runId),
        allowExternal,
      }),
    [debounced.html, debounced.css, debounced.js, debounced.runId, showOutlines, showConsole, allowExternal]
  );

  const empty = useMemo(
    () => isBodyEmpty(debounced.html) && !(showConsole && (debounced.js || '').trim()),
    [debounced.html, debounced.js, showConsole]
  );

  const widthStyle =
    viewport === 'mobile'
      ? { width: '375px', maxWidth: '100%' }
      : viewport === 'tablet'
      ? { width: '768px', maxWidth: '100%' }
      : { width: '100%' };

  const errCount = logs.filter((l) => l.level === 'error').length;

  return (
    <div className="preview-pane">
      <div className="pane-toolbar">
        <div className="pane-toolbar-left">
          {headerExtra ? headerExtra : <span className="pane-label">{title}</span>}
          {viewport !== 'desktop' && (
            <span className="vp-badge">{viewport === 'mobile' ? '375px' : '768px'}</span>
          )}
        </div>
        <div className="pane-toolbar-right">
          {!compact && (
            <div className="vp-group" role="group" aria-label="Размер экрана">
              <button
                type="button"
                className={`icon-btn-sm ${viewport === 'desktop' ? 'active' : ''}`}
                onClick={() => setViewport('desktop')}
                title="Десктоп (100%)"
              >
                <Monitor size={13} />
              </button>
              <button
                type="button"
                className={`icon-btn-sm ${viewport === 'tablet' ? 'active' : ''}`}
                onClick={() => setViewport('tablet')}
                title="Планшет (768px)"
              >
                <Tablet size={13} />
              </button>
              <button
                type="button"
                className={`icon-btn-sm ${viewport === 'mobile' ? 'active' : ''}`}
                onClick={() => setViewport('mobile')}
                title="Смартфон (375px)"
              >
                <Smartphone size={13} />
              </button>
            </div>
          )}
          {showConsole && (
            <button
              type="button"
              className={`icon-btn-sm ${consoleOpen ? 'active' : ''}`}
              onClick={() => setConsoleOpen((s) => !s)}
              title="Показать / скрыть консоль JS"
            >
              <Terminal size={13} />
              {logs.length > 0 && (
                <span className={`console-count ${errCount > 0 ? 'err' : ''}`}>{logs.length}</span>
              )}
            </button>
          )}
          <button
            type="button"
            className={`icon-btn-sm ${allowExternal ? 'active-orange' : ''}`}
            onClick={() => setAllowExternal((s) => !s)}
            title={
              allowExternal
                ? 'Внешние ресурсы в превью разрешены (нажмите, чтобы снова заблокировать сеть)'
                : 'Превью изолировано от сети (CSP). Нажмите, чтобы разрешить внешние картинки/URL'
            }
          >
            {allowExternal ? <Globe size={13} /> : <Shield size={13} />}
          </button>
          <button
            type="button"
            className={`icon-btn-sm ${showOutlines ? 'active-orange' : ''}`}
            onClick={() => setShowOutlines((s) => !s)}
            title="Показать сетку блоков (Box Model)"
          >
            <Grid3X3 size={13} />
          </button>
          <button
            type="button"
            className="icon-btn-sm"
            onClick={() => setReloadKey((k) => k + 1)}
            title="Перезапустить превью"
          >
            <RotateCw size={13} />
          </button>
          {onExport && (
            <button
              type="button"
              className="icon-btn-sm"
              onClick={onExport}
              title="Скачать .html файл"
            >
              <Download size={13} />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              className="icon-btn-sm"
              onClick={onClose}
              title="Скрыть окно превью"
              aria-label="Скрыть превью"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <div className={`preview-stage ${viewport !== 'desktop' ? 'centered' : ''}`}>
        <iframe
          ref={iframeRef}
          key={reloadKey}
          title={title}
          className={`preview-iframe ${viewport !== 'desktop' ? 'framed' : ''}`}
          style={widthStyle}
          sandbox="allow-scripts allow-forms"
          srcDoc={srcDoc}
        />
        {empty && (
          <div className="preview-empty-overlay" aria-hidden="true">
            <span>Здесь появится результат вашего кода</span>
          </div>
        )}
      </div>

      {showConsole && consoleOpen && (
        <div className="console-drawer">
          <div className="console-head">
            <span>Консоль JavaScript</span>
            <button
              type="button"
              className="icon-btn-sm"
              onClick={() => setLogs([])}
              title="Очистить консоль"
            >
              <Trash2 size={12} />
            </button>
          </div>
          <div className="console-body">
            {logs.length === 0 ? (
              <div className="console-empty">Пока пусто — используйте console.log(...)</div>
            ) : (
              logs.map((entry, idx) => (
                <div key={idx} className={`console-line ${entry.level}`}>
                  <span className="console-prefix">
                    {entry.level === 'error' ? '×' : entry.level === 'warn' ? '!' : '›'}
                  </span>
                  <span>{entry.text}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

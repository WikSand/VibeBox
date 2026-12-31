import type React from 'react';
import { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileArchive,
  FolderCog,
  FolderOpen,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { openSafeExternalUrl } from '@/services/safeUrl';
import { platform } from '@/platform';
import type { UpdaterProgressInfo, UpdaterState } from '@/types';

function cleanIpcError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err || fallback || 'Неизвестная ошибка');
  return raw.replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/i, '').trim();
}

function formatBytes(bytes = 0): string {
  if (!bytes) return '0 Б';
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function renderProgressLabel(progress: UpdaterProgressInfo | null): string {
  if (!progress) return '';
  if (typeof progress.detail === 'string' && progress.detail) return progress.detail;
  if (progress.stage === 'extracting') return 'Распаковка архива…';
  if (progress.stage === 'installing') return 'Установка зависимостей (npm install)…';
  if (progress.stage === 'building') return 'Сборка интерфейса (Vite)…';
  if (progress.stage === 'verifying') return 'Проверка контрольной суммы…';
  if (progress.stage === 'applying') return 'Применение обновления…';
  if (progress.stage === 'launching') return 'Запуск установщика…';
  if (progress.stage === 'done') return 'Готово! Перезагрузка…';
  return `Загрузка: ${formatBytes(Number(progress.received) || 0)}${
    progress.total ? ` / ${formatBytes(Number(progress.total))}` : ''
  }`;
}

interface RemoteUpdateInfo {
  hasUpdate?: boolean;
  currentVersion?: string;
  latestVersion?: string;
  checkedAt?: string;
  releaseUrl?: string;
  notes?: string;
  patchUrl?: string;
  patchSha256?: string;
  installerUrl?: string;
  installerSha256?: string;
}

export default function UpdatesTab({
  onVersionChanged,
}: {
  onVersionChanged?: (state: UpdaterState) => void;
}) {
  const isElectron = platform.isElectron;

  const [state, setState] = useState<UpdaterState | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState<UpdaterProgressInfo | null>(null);
  const [remoteInfo, setRemoteInfo] = useState<RemoteUpdateInfo | null>(null);
  const [needsReload, setNeedsReload] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    if (!isElectron) return;
    let alive = true;
    platform
      .updaterGetState()
      .then((s) => {
        if (!alive || !s) return;
        setState(s);
        setSourceUrl(s.sourceUrl || '');
      })
      .catch(() => {});

    const off = platform.onUpdaterProgress((info) => {
      setProgress(info);
    });
    return () => {
      alive = false;
      off?.();
    };
  }, [isElectron]);

  const syncState = (nextState?: UpdaterState | null) => {
    if (!nextState) return;
    setState(nextState);
    onVersionChanged?.(nextState);
  };

  const finishAndAutoReload = (res: Record<string, any>, message: string) => {
    syncState(res.state as UpdaterState);
    setNeedsReload(true);
    setStatus({ type: 'ok', msg: message });
    setTimeout(() => {
      platform.updaterReloadApp().catch(() => {});
    }, res.electronChanged ? 2200 : 1000);
  };

  const handleSelectProjectDir = async () => {
    setStatus(null);
    try {
      const res = await platform.updaterSelectProjectDir();
      if (res?.canceled) return;
      const st = res.state as UpdaterState;
      syncState(st);
      setStatus({ type: 'ok', msg: `Папка проекта сохранена: ${st?.projectDir || ''}` });
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Не удалось выбрать папку проекта.') });
    }
  };

  const handleApplyZip = async () => {
    setBusy(true);
    setProgress(null);
    setStatus(null);
    try {
      const res = (await platform.updaterApplyLocalFile()) as Record<string, any>;
      if (res?.canceled) return;
      const ver = res.manifest?.version || res.state?.activeVersion;
      const extra = res.electronChanged
        ? ' Также обновились файлы Electron — чтобы применить и их, позже можно один раз пересобрать .exe.'
        : '';
      finishAndAutoReload(
        res,
        `Обновление до v${ver} установлено! Перезагружаю интерфейс…${extra}`
      );
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Не удалось установить обновление из .zip.') });
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const handleApplyFolder = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const res = (await platform.updaterApplyLocalFolder()) as Record<string, any>;
      if (res?.canceled) return;
      const ver = res.manifest?.version || res.state?.activeVersion;
      finishAndAutoReload(res, `Обновление из dist/ установлено (v${ver}). Перезагружаю интерфейс…`);
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Не удалось обновить из папки dist/.') });
    } finally {
      setBusy(false);
    }
  };

  const handleRollback = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const res = (await platform.updaterRollback()) as Record<string, any>;
      finishAndAutoReload(
        res,
        res.restored === 'previous'
          ? 'Восстановлен предыдущий патч. Перезагружаю интерфейс…'
          : 'Восстановлена встроенная версия приложения. Перезагружаю интерфейс…'
      );
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Ошибка отката.') });
    } finally {
      setBusy(false);
    }
  };

  const handleResetBundled = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const res = (await platform.updaterResetToBundled()) as Record<string, any>;
      finishAndAutoReload(res, 'Все патчи сброшены к встроенной версии. Перезагружаю интерфейс…');
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Ошибка сброса.') });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    try {
      const cfg = await platform.updaterSaveConfig({ sourceUrl });
      setSourceUrl(cfg.sourceUrl || '');
      setState((prev) => (prev ? { ...prev, sourceUrl: cfg.sourceUrl } : prev));
      setStatus({ type: 'ok', msg: 'Источник обновлений сохранён.' });
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Некорректный URL.') });
    }
  };

  const handleCheckRemote = async () => {
    setChecking(true);
    setStatus(null);
    setRemoteInfo(null);
    try {
      const info = (await platform.updaterCheckRemote({ sourceUrl })) as RemoteUpdateInfo;
      setRemoteInfo(info);
      setState((prev) => (prev ? { ...prev, lastCheckedAt: info.checkedAt, sourceUrl } : prev));
      if (!info.hasUpdate) {
        setStatus({
          type: 'ok',
          msg: `Установлена актуальная версия (${info.currentVersion}). Новых релизов нет.`,
        });
      }
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Не удалось проверить обновления.') });
    } finally {
      setChecking(false);
    }
  };

  const handleInstallRemote = async (type: 'installer' | 'patch') => {
    if (!remoteInfo) return;
    const url = type === 'installer' ? remoteInfo.installerUrl : remoteInfo.patchUrl;
    const sha256 = type === 'installer' ? remoteInfo.installerSha256 : remoteInfo.patchSha256;
    if (!url) return;

    setBusy(true);
    setProgress({ stage: 'downloading', pct: 5, received: 0, total: 0 });
    setStatus(null);
    try {
      const res = (await platform.updaterInstallRemote({
        type,
        url,
        sha256,
        version: remoteInfo.latestVersion,
      })) as Record<string, any>;
      if (res?.canceled) return;
      if (res?.mode === 'installer') {
        setStatus({
          type: 'ok',
          msg: 'Установщик скачан и запущен. Приложение закроется автоматически — ваши данные сохранятся.',
        });
      } else {
        finishAndAutoReload(
          res,
          `Обновление v${remoteInfo.latestVersion} установлено! Перезагружаю интерфейс…`
        );
      }
    } catch (err) {
      setStatus({ type: 'err', msg: cleanIpcError(err, 'Ошибка установки обновления.') });
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  if (!isElectron) {
    return (
      <div className="stack-15">
        <div className="data-card">
          <div>
            <strong>Версия приложения: v{__APP_VERSION__} (веб-режим)</strong>
            <p>
              Сборка интерфейса соответствует версии <code>v{__APP_VERSION__}</code>. Прогресс,
              курсы и настройки хранятся локально в браузере.
            </p>
          </div>
        </div>
        <div className="info-banner">
          <ShieldCheck size={16} />
          <div>
            <strong>Обновление работает в ПК-версии (Electron).</strong> В браузерном режиме
            достаточно обновить папку проекта через <code>update-project.bat</code> — зависимости{' '}
            <code>node_modules</code> и ваши данные сохранятся без переустановки.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="stack-15">
      <div className="data-card">
        <div>
          <strong>
            Версия приложения: v{state?.activeVersion || '—'}
            {state?.isPatched ? ' (установлен патч)' : ' (встроенная сборка)'}
          </strong>
          <p>
            Базовый .exe: <code>v{state?.bundledVersion || '—'}</code>
            {state?.appliedAt ? ` · Обновлено: ${formatDate(String(state.appliedAt))}` : ''}
            {' · '}Прогресс, курсы и ключ Gemini хранятся отдельно и не стираются.
          </p>
        </div>

        {(needsReload || state?.isPatched) && (
          <div className="backup-actions">
            {needsReload && (
              <button
                type="button"
                className="btn-primary sm"
                onClick={() => platform.updaterReloadApp()}
              >
                <RefreshCw size={13} /> Перезагрузить сейчас
              </button>
            )}
            {state?.isPatched && (
              <>
                <button
                  type="button"
                  className="btn-secondary sm"
                  disabled={busy}
                  onClick={handleRollback}
                >
                  <RotateCcw size={13} />{' '}
                  {state.hasRollback ? 'Откатить на прошлую' : 'Откатить к базовой'}
                </button>
                {Boolean(state.hasRollback) && (
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    disabled={busy}
                    onClick={handleResetBundled}
                  >
                    Сбросить все патчи
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="data-card">
        <div>
          <strong>Обновление из .zip (в один клик, без переустановки .exe)</strong>
          <p>
            Принимает любой архив — и готовый патч (<code>markuplab-patch.zip</code>), и архив
            исходников (<code>markuplab-ai-v*.zip</code>). Если это исходники, приложение само
            соберёт <code>dist/</code> в фоне через локальный Node.js (не трогая{' '}
            <code>node_modules</code> и <code>.env</code>) и перезагрузит окно.
          </p>
        </div>

        <div className="backup-actions">
          <button
            type="button"
            className="btn-primary sm"
            disabled={busy || checking}
            onClick={handleApplyZip}
          >
            {busy ? <Loader2 size={13} className="spin" /> : <FileArchive size={13} />}
            <span>{busy ? 'Обновление…' : 'Обновить из .zip'}</span>
          </button>
          <button
            type="button"
            className="btn-secondary sm"
            disabled={busy || checking}
            onClick={handleApplyFolder}
          >
            <FolderOpen size={13} /> Из папки dist/
          </button>
          <button
            type="button"
            className="btn-ghost-xs"
            disabled={busy || checking}
            onClick={handleSelectProjectDir}
            title="Указать папку исходников, где уже установлены node_modules"
          >
            <FolderCog size={13} /> Папка проекта
          </button>
        </div>

        <div className="field-hint">
          Папка для сборки исходников:{' '}
          <code>{state?.projectDir || 'не выбрана (спросит при первом обновлении)'}</code>
          {state?.projectDir
            ? state.hasNodeModules
              ? ' · node_modules найдены (сборка ~4 сек)'
              : ' · node_modules будут установлены автоматически'
            : ''}
        </div>

        {busy && progress && (
          <div className="update-progress">
            <div className="field-label-row">
              <span className="field-hint">{renderProgressLabel(progress)}</span>
              <span className="val-badge">{progress.pct ?? 0}%</span>
            </div>
            <div className="prog-bar">
              <div className="prog-fill" style={{ width: `${progress.pct ?? 0}%` }} />
            </div>
          </div>
        )}
      </div>

      <form className="data-card" onSubmit={handleSaveSource}>
        <div>
          <strong>Обновление по сети (по запросу)</strong>
          <p>
            Фоновых проверок нет — запрос уходит только по нажатию кнопки. Укажите GitHub
            репозиторий (<code>owner/repo</code>) или прямой HTTPS URL к файлу{' '}
            <code>update.json</code>.
          </p>
        </div>

        <div className="input-with-btns">
          <input
            type="text"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="owner/markuplab-ai или https://example.com/update.json"
            spellCheck={false}
          />
          <button type="submit" className="btn-secondary sm" disabled={checking || busy}>
            Сохранить
          </button>
          <button
            type="button"
            className="btn-primary sm"
            disabled={checking || busy || !sourceUrl.trim()}
            onClick={handleCheckRemote}
          >
            {checking ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
            <span>{checking ? 'Проверка…' : 'Проверить'}</span>
          </button>
        </div>

        {Boolean(state?.lastCheckedAt) && (
          <div className="field-hint">
            Последняя проверка: {formatDate(String(state?.lastCheckedAt))}
          </div>
        )}

        {remoteInfo?.hasUpdate && (
          <div className="update-release-box">
            <div className="field-label-row">
              <strong>
                <Sparkles size={13} className="accent-sky" /> Доступна версия v
                {remoteInfo.latestVersion}
              </strong>
              {remoteInfo.releaseUrl && (
                <button
                  type="button"
                  className="link-inline"
                  onClick={() => openSafeExternalUrl(remoteInfo.releaseUrl!)}
                >
                  Страница релиза <ExternalLink size={11} />
                </button>
              )}
            </div>
            {remoteInfo.notes && <p className="update-notes">{remoteInfo.notes.slice(0, 400)}</p>}
            <div className="backup-actions">
              {remoteInfo.patchUrl && (
                <button
                  type="button"
                  className="btn-primary sm"
                  disabled={busy}
                  onClick={() => handleInstallRemote('patch')}
                >
                  <Download size={13} /> Быстрый патч (.zip)
                </button>
              )}
              {remoteInfo.installerUrl && (
                <button
                  type="button"
                  className="btn-secondary sm"
                  disabled={busy}
                  onClick={() => handleInstallRemote('installer')}
                >
                  <Download size={13} /> Полный установщик (.exe)
                </button>
              )}
            </div>
          </div>
        )}
      </form>

      {status && (
        <div className={`status-box ${status.type}`}>
          {status.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>{status.msg}</span>
        </div>
      )}
    </div>
  );
}

import type React from 'react';
import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  PRESET_GEMINI_MODELS,
  callGeminiCloud,
  checkServerHealth,
  fetchAvailableGeminiModels,
  getSessionNetworkCount,
} from '@/services/ai';
import { openSafeExternalUrl } from '@/services/safeUrl';
import { platform } from '@/platform';
import type { AiSettings, GeminiModelInfo, ServerHealth, TutorStyle } from '@/types';

interface GeminiTabProps {
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  onUpdateServerHealth?: (h: ServerHealth) => void;
  onSaveAi: (next: AiSettings) => Promise<{
    ok: boolean;
    encrypted?: boolean;
  }>;
  onClose: () => void;
}

export default function GeminiTab({
  aiSettings,
  serverHealth,
  onUpdateServerHealth,
  onSaveAi,
  onClose,
}: GeminiTabProps) {
  const initialModel = aiSettings.model || 'gemini-3.8-flash';
  const isInitialPreset = PRESET_GEMINI_MODELS.some((m) => m.id === initialModel);
  const [cloudEnabled, setCloudEnabled] = useState(Boolean(aiSettings.cloudEnabled));
  const [apiKey, setApiKey] = useState(aiSettings.apiKey || '');
  const [clearApiKey, setClearApiKey] = useState(false);
  const [model, setModel] = useState(
    isInitialPreset ? initialModel : PRESET_GEMINI_MODELS[0]?.id || 'gemini-3.8-flash'
  );
  const [customModel, setCustomModel] = useState(isInitialPreset ? '' : initialModel);
  const [baseUrl, setBaseUrl] = useState(
    aiSettings.baseUrl || 'https://generativelanguage.googleapis.com'
  );
  const [tutorStyle, setTutorStyle] = useState<TutorStyle>(aiSettings.tutorStyle || 'friendly');
  const [showKey, setShowKey] = useState(false);

  const [fetchedModels, setFetchedModels] = useState<GeminiModelInfo[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [checkingProxy, setCheckingProxy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [netCount, setNetCount] = useState(() => getSessionNetworkCount());
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(aiSettings.baseUrl && aiSettings.baseUrl !== 'https://generativelanguage.googleapis.com')
  );

  const activeModel = customModel.trim() || model;
  const isElectron = platform.isElectron;
  const hasStoredKey = Boolean(aiSettings.hasStoredKey) && !clearApiKey;
  const hasAnyKey = Boolean(apiKey.trim() || hasStoredKey || serverHealth?.hasEnvKey);

  const handleFetchModels = async () => {
    setLoadingModels(true);
    setStatus(null);
    try {
      const list = await fetchAvailableGeminiModels({
        ...aiSettings,
        cloudEnabled: true,
        apiKey: apiKey.trim(),
        baseUrl,
      });
      setFetchedModels(list);
      setNetCount(getSessionNetworkCount());
      setStatus({ type: 'ok', msg: `Загружено ${list.length} моделей Gemini.` });
    } catch (err) {
      setNetCount(getSessionNetworkCount());
      setStatus({ type: 'err', msg: err instanceof Error ? err.message : 'Ошибка загрузки.' });
    } finally {
      setLoadingModels(false);
    }
  };

  const handleCheckProxy = async () => {
    setCheckingProxy(true);
    setStatus(null);
    try {
      const h = await checkServerHealth();
      onUpdateServerHealth?.(h);
      setStatus({
        type: 'ok',
        msg:
          h.runtime === 'node-proxy'
            ? h.hasEnvKey
              ? 'Локальный прокси доступен, найден GEMINI_API_KEY в .env.'
              : 'Локальный прокси доступен (ключ в .env не задан).'
            : 'Приложение открыто автономно без Node-сервера.',
      });
    } finally {
      setCheckingProxy(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setStatus(null);
    try {
      const res = await callGeminiCloud({
        settings: {
          ...aiSettings,
          cloudEnabled: true,
          apiKey: apiKey.trim(),
          baseUrl,
          model: activeModel,
        },
        messages: [{ role: 'user', content: 'Ответь одним словом: Готов!' }],
        systemInstruction: 'Ты помощник по проверке связи.',
      });
      setNetCount(getSessionNetworkCount());
      setStatus({
        type: 'ok',
        msg: `Связь работает! ${res.model} ответила за ${res.latencyMs ?? 0} мс: «${(
          res.text || ''
        )
          .trim()
          .slice(0, 60)}»`,
      });
    } catch (err) {
      setNetCount(getSessionNetworkCount());
      setStatus({ type: 'err', msg: err instanceof Error ? err.message : 'Ошибка проверки.' });
    } finally {
      setTesting(false);
    }
  };

  const handleSaveGemini = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    try {
      const res = await onSaveAi({
        ...aiSettings,
        cloudEnabled,
        apiKey: apiKey.trim(),
        clearApiKey,
        model: activeModel,
        baseUrl: baseUrl.trim() || 'https://generativelanguage.googleapis.com',
        tutorStyle,
      });
      if (isElectron) {
        setApiKey('');
        setClearApiKey(false);
      }
      setStatus({
        type: 'ok',
        msg: !cloudEnabled
          ? 'Сохранено. Автономный режим активен — сетевые запросы полностью отключены.'
          : res?.encrypted
          ? 'Сохранено (ключ зашифрован Electron safeStorage и не передаётся в интерфейс).'
          : 'Настройки сохранены. Запросы уходят только по вашему нажатию.',
      });
    } catch (err) {
      setStatus({ type: 'err', msg: err instanceof Error ? err.message : 'Ошибка сохранения.' });
    }
  };

  const allModelOptions =
    fetchedModels.length > 0
      ? fetchedModels.map((m) => ({ id: m.id, label: m.displayName || m.id, badge: 'API' }))
      : PRESET_GEMINI_MODELS;
  const selectModelValue = allModelOptions.some((m) => m.id === model)
    ? model
    : allModelOptions[0]?.id || 'gemini-3.8-flash';

  return (
    <form onSubmit={handleSaveGemini} className="stack-15">
      <div className="info-banner">
        <ShieldCheck size={16} />
        <div>
          <strong>Локальный режим по умолчанию.</strong> Шрифты, курсы, конструктор, превью (CSP)
          и автопроверки работают без интернета и не шлют фоновых запросов.
          <div className="field-hint mt-6">
            Среда:{' '}
            {isElectron
              ? 'Electron (file://, встроенный файрвол + safeStorage)'
              : platform.isFileProtocol
              ? 'Локальный HTML-файл (file://)'
              : serverHealth?.runtime === 'node-proxy'
              ? 'Локальный сервер (127.0.0.1)'
              : 'Локальный браузер'}{' '}
            · Внешних ИИ-запросов за сессию: <strong>{netCount}</strong>
          </div>
          {serverHealth?.hasEnvKey && !apiKey && (
            <div className="env-ok">Обнаружен GEMINI_API_KEY в локальном .env</div>
          )}
        </div>
      </div>

      <label className="toggle-row">
        <div>
          <strong>Разрешить запросы к Google Gemini API</strong>
          <span>
            {cloudEnabled
              ? 'Включено: запросы уходят только по вашему явному нажатию (чат, тест, генерация).'
              : 'Выключено: все внешние запросы полностью заблокированы, работает офлайн-наставник.'}
          </span>
        </div>
        <input
          type="checkbox"
          checked={cloudEnabled}
          onChange={(e) => setCloudEnabled(e.target.checked)}
        />
      </label>

      {cloudEnabled && (
        <>
          {!isElectron && !platform.isFileProtocol && (
            <div className="field-label-row">
              <span className="field-hint">
                Если ключ лежит в локальном файле <code>.env</code>:
              </span>
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={handleCheckProxy}
                disabled={checkingProxy}
              >
                <RefreshCw size={12} className={checkingProxy ? 'spin' : ''} />
                <span>Проверить .env</span>
              </button>
            </div>
          )}

          <div className="field-group">
            <div className="field-label-row">
              <label htmlFor="gemini-key">API-ключ Google Gemini</label>
              <button
                type="button"
                className="link-inline"
                onClick={() => openSafeExternalUrl('https://aistudio.google.com/apikey')}
              >
                AI Studio <ExternalLink size={11} />
              </button>
            </div>
            <div className="input-with-btns">
              <input
                id="gemini-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (e.target.value) setClearApiKey(false);
                }}
                placeholder={
                  isElectron && hasStoredKey
                    ? `Ключ сохранён (${aiSettings.keyPreview || 'зашифрован'}) — введите новый для замены`
                    : 'AIzaSy...'
                }
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="icon-btn-sm"
                onClick={() => setShowKey((s) => !s)}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              {(apiKey || (isElectron && hasStoredKey)) && (
                <button
                  type="button"
                  className="icon-btn-sm"
                  onClick={() => {
                    setApiKey('');
                    if (isElectron && hasStoredKey) setClearApiKey(true);
                  }}
                  title="Удалить ключ"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            {isElectron && clearApiKey && (
              <div className="field-hint mt-6">
                Ключ будет удалён после нажатия «Сохранить».
              </div>
            )}
          </div>

          <div className="field-group">
            <div className="field-label-row">
              <label htmlFor="gemini-model">Модель Gemini</label>
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={handleFetchModels}
                disabled={loadingModels || !hasAnyKey}
              >
                <RefreshCw size={12} className={loadingModels ? 'spin' : ''} />
                <span>Загрузить модели</span>
              </button>
            </div>
            <select
              id="gemini-model"
              value={selectModelValue}
              onChange={(e) => {
                setModel(e.target.value);
                setCustomModel('');
              }}
            >
              {allModelOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.id}) {m.badge ? `— ${m.badge}` : ''}
                </option>
              ))}
            </select>
            <input
              type="text"
              className="mt-6"
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              placeholder="Или введите ID модели вручную"
              spellCheck={false}
            />
          </div>

          <div className="field-group">
            <label>Стиль наставника</label>
            <div className="style-grid">
              {(
                [
                  { id: 'friendly', name: 'Дружелюбный', desc: 'Простые аналогии' },
                  { id: 'socratic', name: 'Подсказки', desc: 'Вопросы без спойлеров' },
                  { id: 'senior', name: 'Senior-ревью', desc: 'Строгий разбор кода' },
                ] as Array<{ id: TutorStyle; name: string; desc: string }>
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`style-card ${tutorStyle === st.id ? 'active' : ''}`}
                  onClick={() => setTutorStyle(st.id)}
                >
                  <strong>{st.name}</strong>
                  <span>{st.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <button
              type="button"
              className="link-inline muted"
              onClick={() => setShowAdvanced((s) => !s)}
            >
              {showAdvanced
                ? '▾ Скрыть Endpoint URL'
                : '▸ Расширенные (локальный прокси / Endpoint)'}
            </button>
            {showAdvanced && (
              <input
                type="url"
                className="mt-6"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://generativelanguage.googleapis.com"
                spellCheck={false}
              />
            )}
          </div>
        </>
      )}

      {status && (
        <div className={`status-box ${status.type}`}>
          {status.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>{status.msg}</span>
        </div>
      )}

      <div className="modal-footer">
        {cloudEnabled ? (
          <button
            type="button"
            className="btn-secondary"
            onClick={handleTest}
            disabled={testing || !hasAnyKey}
          >
            <Zap size={14} className={testing ? 'spin' : ''} />
            <span>{testing ? 'Проверка…' : 'Проверить связь'}</span>
          </button>
        ) : (
          <span className="field-hint">Офлайн-наставник активен</span>
        )}
        <div className="modal-footer-right">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Закрыть
          </button>
          <button type="submit" className="btn-primary">
            Сохранить
          </button>
        </div>
      </div>
    </form>
  );
}

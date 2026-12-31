import { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Play,
  Power,
  RefreshCw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { KOKORO_VOICES, checkKokoroHealth, speakText, stopSpeech } from '@/services/tts';
import { platform } from '@/platform';
import type { TtsEngine, TtsServerStatus, UiSettings } from '@/types';

const STATE_LABEL: Record<string, string> = {
  running: 'Запущен автоматически',
  external: 'Подключён к внешнему серверу',
  bootstrapping: 'Первичная настройка Python / kokoro-onnx…',
  starting: 'Загрузка модели Kokoro…',
  stopped: 'Остановлен',
  error: 'Ошибка запуска',
};

export default function VoiceTab({
  ui,
  onChangeUi,
  onClose,
}: {
  ui: UiSettings;
  onChangeUi: (patch: Partial<UiSettings>) => void;
  onClose: () => void;
}) {
  const isElectron = platform.isElectron;
  const canManageServer = platform.ttsCanManageServer();

  const [testing, setTesting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [starting, setStarting] = useState(false);
  const [serverInfo, setServerInfo] = useState<TtsServerStatus | null>(null);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const engine: TtsEngine = ui.ttsEngine || 'kokoro';
  const voice = ui.ttsVoice || 'am_adam';
  const endpoint = ui.ttsEndpoint || 'http://127.0.0.1:8880/v1/audio/speech';
  const speed = Number(ui.ttsSpeed) || 1.0;

  const [voiceDraft, setVoiceDraft] = useState(voice);
  const [endpointDraft, setEndpointDraft] = useState(endpoint);

  useEffect(() => {
    setVoiceDraft(voice);
  }, [voice]);

  useEffect(() => {
    setEndpointDraft(endpoint);
  }, [endpoint]);

  const isPresetVoice = KOKORO_VOICES.some((v) => v.id === voice);

  useEffect(() => {
    if (!canManageServer) return;
    let alive = true;
    platform
      .ttsGetStatus()
      .then((info) => {
        if (alive && info) setServerInfo(info);
      })
      .catch(() => {});
    const off = platform.onTtsStatus((info) => {
      if (alive && info) setServerInfo(info);
    });
    return () => {
      alive = false;
      off?.();
    };
  }, [canManageServer]);

  const handleStartServer = async () => {
    if (!canManageServer) return;
    setStarting(true);
    setStatus(null);
    try {
      const res = (await platform.ttsStartServer({ endpoint, voice })) as {
        ok?: boolean;
        error?: string;
        status?: TtsServerStatus;
      };
      if (res?.status) setServerInfo(res.status);
      if (res?.ok) {
        setStatus({
          type: 'ok',
          msg: `Сервер Kokoro TTS запущен (голос ${voice}).`,
        });
      } else {
        setStatus({
          type: 'err',
          msg: res?.error || 'Не удалось запустить сервер Kokoro TTS.',
        });
      }
    } catch (err) {
      setStatus({ type: 'err', msg: err instanceof Error ? err.message : 'Ошибка запуска.' });
    } finally {
      setStarting(false);
    }
  };

  const handleStopServer = async () => {
    if (!canManageServer) return;
    setStatus(null);
    try {
      const res = (await platform.ttsStopServer()) as { status?: TtsServerStatus };
      if (res?.status) setServerInfo(res.status);
      setStatus({ type: 'ok', msg: 'Локальный сервер Kokoro TTS остановлен.' });
    } catch (err) {
      setStatus({ type: 'err', msg: err instanceof Error ? err.message : 'Ошибка остановки.' });
    }
  };

  const handleCheck = async () => {
    setChecking(true);
    setStatus(null);
    try {
      const res = await checkKokoroHealth(endpoint);
      if (res?.serverStatus) setServerInfo(res.serverStatus);
      if (res?.ok) {
        setStatus({
          type: 'ok',
          msg: `Kokoro TTS подключён (${res.engine || 'kokoro'}) на ${
            res.origin || endpoint
          }. Голос: ${voice}.`,
        });
      } else {
        setStatus({
          type: 'err',
          msg:
            res?.error ||
            'Сервер Kokoro TTS не отвечает. Нажмите «Запустить сервер» или пересоберите .exe.',
        });
      }
    } catch (err) {
      setStatus({ type: 'err', msg: err instanceof Error ? err.message : 'Ошибка проверки.' });
    } finally {
      setChecking(false);
    }
  };

  const handleTestVoice = async () => {
    setTesting(true);
    setStatus(null);
    const started = Date.now();
    try {
      await speakText('Hello! I am Adam, powered by local Kokoro text to speech.', {
        lang: 'en-US',
        rate: 1.0,
        forceEngine: engine,
        forceVoice: voice,
        forceEndpoint: endpoint,
        noFallback: engine === 'kokoro',
      });
      const ms = Date.now() - started;
      setStatus({
        type: 'ok',
        msg:
          engine === 'kokoro'
            ? `Kokoro TTS (${voice}) успешно озвучил фразу (${(ms / 1000).toFixed(2)} с).`
            : 'Системный голос Windows успешно воспроизвёл тестовую фразу.',
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Ошибка';
      setStatus({
        type: 'err',
        msg: `Kokoro TTS недоступен (${errMsg}). ${
          canManageServer
            ? 'Нажмите «Запустить сервер» выше — приложение поднимет Kokoro само.'
            : 'Пересоберите .exe один раз (build-windows.bat), чтобы заработал встроенный автозапуск Kokoro.'
        }`,
      });
    } finally {
      setTesting(false);
    }
  };

  const serverBusy =
    starting || serverInfo?.state === 'bootstrapping' || serverInfo?.state === 'starting';
  const serverRunning = serverInfo?.state === 'running' || serverInfo?.state === 'external';

  return (
    <div className="stack-15">
      <div className="info-banner">
        <ShieldCheck size={16} />
        <div>
          <strong>Локальный нейросетевой голос Kokoro TTS (Adam · am_adam).</strong> Автоматически
          запускается в фоне при открытии VibeBox на <code>127.0.0.1:8880</code> и аккуратно
          выключается при закрытии приложения.
        </div>
      </div>

      <div className="field-group">
        <label>Движок озвучки</label>
        <div className="seg-control">
          <button
            type="button"
            className={engine === 'kokoro' ? 'active' : ''}
            onClick={() => onChangeUi({ ttsEngine: 'kokoro' })}
          >
            Kokoro TTS (локальный ИИ)
          </button>
          <button
            type="button"
            className={engine === 'system' ? 'active' : ''}
            onClick={() => onChangeUi({ ttsEngine: 'system' })}
          >
            Системный голос Windows
          </button>
        </div>
      </div>

      {engine === 'kokoro' && (
        <>
          {isElectron && (
            <div className="data-card">
              <div className="field-label-row">
                <div>
                  <strong>
                    Встроенный сервис Kokoro:{' '}
                    {canManageServer
                      ? STATE_LABEL[serverInfo?.state || ''] || 'Остановлен'
                      : 'требуется обновить .exe (build-windows.bat)'}
                  </strong>
                  <p>
                    {serverInfo?.detail ||
                      'Устанавливает локальный Python 3.12 (.kokoro-python), .kokoro-venv и модели прямо в папку проекта.'}
                  </p>
                  {serverInfo?.baseDir && (
                    <span className="field-hint">
                      Папка установки: <code>{serverInfo.baseDir}</code>
                    </span>
                  )}
                </div>
              </div>

              {canManageServer && (
                <div className="backup-actions">
                  {!serverRunning ? (
                    <button
                      type="button"
                      className="btn-primary sm"
                      disabled={serverBusy}
                      onClick={handleStartServer}
                    >
                      {serverBusy ? <Loader2 size={13} className="spin" /> : <Power size={13} />}
                      <span>{serverBusy ? 'Запускаю…' : 'Запустить сервер'}</span>
                    </button>
                  ) : (
                    serverInfo?.managed && (
                      <button
                        type="button"
                        className="btn-secondary sm"
                        onClick={handleStopServer}
                      >
                        <Square size={12} /> Остановить
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          <div className="form-row-2">
            <div className="field-group">
              <label htmlFor="kokoro-voice-select">Голос Kokoro</label>
              <select
                id="kokoro-voice-select"
                value={isPresetVoice ? voice : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    onChangeUi({ ttsVoice: e.target.value });
                  }
                }}
              >
                {KOKORO_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} ({v.id})
                  </option>
                ))}
                {!isPresetVoice && <option value="__custom__">Свой голос ({voice})</option>}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="kokoro-voice-id">ID голоса (например am_adam)</label>
              <input
                id="kokoro-voice-id"
                type="text"
                value={voiceDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setVoiceDraft(val);
                  if (val.trim()) onChangeUi({ ttsVoice: val.trim() });
                }}
                onBlur={() => {
                  const clean = voiceDraft.trim() || 'am_adam';
                  setVoiceDraft(clean);
                  onChangeUi({ ttsVoice: clean });
                }}
                placeholder="am_adam"
                spellCheck={false}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="kokoro-endpoint">Локальный Endpoint Kokoro (OpenAI-совместимый)</label>
            <input
              id="kokoro-endpoint"
              type="url"
              value={endpointDraft}
              onChange={(e) => {
                const val = e.target.value;
                setEndpointDraft(val);
                if (val.trim()) onChangeUi({ ttsEndpoint: val.trim() });
              }}
              onBlur={() => {
                const clean =
                  endpointDraft.trim() || 'http://127.0.0.1:8880/v1/audio/speech';
                setEndpointDraft(clean);
                onChangeUi({ ttsEndpoint: clean });
              }}
              placeholder="http://127.0.0.1:8880/v1/audio/speech"
              spellCheck={false}
            />
            <span className="field-hint">
              Разрешён только локальный адрес <code>127.0.0.1</code> / <code>localhost</code>.
              Совместим также с внешним Kokoro-FastAPI.
            </span>
          </div>

          <div className="toggle-list">
            <label className="toggle-row">
              <div>
                <strong>Автозапуск Kokoro TTS при открытии приложения</strong>
                <span>
                  Автоматически поднимать локальный сервер в фоне при старте VibeBox и закрывать
                  при выходе
                </span>
              </div>
              <input
                type="checkbox"
                checked={ui.ttsAutoStart !== false}
                onChange={(e) => onChangeUi({ ttsAutoStart: e.target.checked })}
              />
            </label>

            <label className="toggle-row">
              <div>
                <strong>Резервный системный голос</strong>
                <span>
                  Пока Kokoro запускается (или если выключен), использовать встроенный голос Windows
                </span>
              </div>
              <input
                type="checkbox"
                checked={ui.ttsFallbackSystem !== false}
                onChange={(e) => onChangeUi({ ttsFallbackSystem: e.target.checked })}
              />
            </label>
          </div>
        </>
      )}

      <div className="field-group">
        <div className="field-label-row">
          <label>Базовая скорость речи</label>
          <span className="val-badge">{speed.toFixed(2)}×</span>
        </div>
        <input
          type="range"
          min="0.7"
          max="1.3"
          step="0.05"
          value={speed}
          onChange={(e) => onChangeUi({ ttsSpeed: Number(e.target.value) })}
        />
      </div>

      {status && (
        <div className={`status-box ${status.type}`}>
          {status.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>{status.msg}</span>
        </div>
      )}

      <div className="modal-footer">
        <div className="backup-actions">
          {engine === 'kokoro' && (
            <button
              type="button"
              className="btn-secondary sm"
              disabled={checking || testing}
              onClick={handleCheck}
            >
              {checking ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
              <span>Проверить сервер</span>
            </button>
          )}
          <button
            type="button"
            className="btn-primary sm"
            disabled={testing}
            onClick={handleTestVoice}
          >
            {testing ? <Loader2 size={13} className="spin" /> : <Play size={13} />}
            <span>Тест голоса ({engine === 'kokoro' ? voice : 'Windows'})</span>
          </button>
        </div>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            stopSpeech();
            onClose();
          }}
        >
          Готово
        </button>
      </div>
    </div>
  );
}

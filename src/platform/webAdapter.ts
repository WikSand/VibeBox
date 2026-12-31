import type {
  AiSettings,
  ExportProjectPayload,
  GeminiChatMessage,
  GeminiChatResult,
  GeminiModelInfo,
  ServerHealth,
  UserProgress,
} from '@/types';
import type { PlatformAdapter, TtsHealthResult } from './types';
import { safeLocalGet, safeLocalSet, triggerBrowserDownload } from './electronAdapter';

const PROGRESS_KEY = 'markuplab_progress_v1';
const AI_STORAGE_KEY = 'markuplab_ai_settings_v1';

export function createWebAdapter(): PlatformAdapter {
  const isFileProtocol = () =>
    typeof window !== 'undefined' && window.location?.protocol === 'file:';

  const isHttpApp = () =>
    typeof window !== 'undefined' &&
    (window.location?.protocol === 'http:' || window.location?.protocol === 'https:');

  return {
    isElectron: false,
    get isFileProtocol() {
      return isFileProtocol();
    },

    getRuntimeInfo(): ServerHealth {
      if (isFileProtocol()) {
        return { ok: true, runtime: 'file-local', hasEnvKey: false, checked: true };
      }
      return { ok: true, runtime: 'local-browser', hasEnvKey: false, checked: false };
    },

    async checkServerHealth(): Promise<ServerHealth> {
      if (isFileProtocol()) {
        return { ok: true, runtime: 'file-local', hasEnvKey: false, checked: true };
      }
      try {
        const r = await fetch('/api/health');
        if (r.ok) {
          const data = (await r.json()) as ServerHealth;
          return { ...data, checked: true };
        }
      } catch {
        // static mode
      }
      return { ok: false, runtime: 'browser-direct', hasEnvKey: false, checked: true };
    },

    storageGet: safeLocalGet,
    storageSet: safeLocalSet,

    async loadProgress(): Promise<Partial<UserProgress> | null> {
      try {
        const raw = safeLocalGet(PROGRESS_KEY);
        return raw ? (JSON.parse(raw) as Partial<UserProgress>) : null;
      } catch {
        return null;
      }
    },

    async saveProgress(data: UserProgress): Promise<void> {
      safeLocalSet(PROGRESS_KEY, JSON.stringify(data));
    },

    async loadAiSettings(): Promise<Partial<AiSettings> | null> {
      try {
        const raw = safeLocalGet(AI_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<AiSettings>;
        return {
          ...parsed,
          hasStoredKey: Boolean(parsed?.apiKey?.trim()),
          cloudEnabled: Boolean(parsed?.cloudEnabled),
        };
      } catch {
        return null;
      }
    },

    async saveAiSettings(clean: AiSettings) {
      const browserStored = {
        cloudEnabled: clean.cloudEnabled,
        apiKey: clean.apiKey,
        model: clean.model,
        baseUrl: clean.baseUrl,
        tutorStyle: clean.tutorStyle,
        includeContext: clean.includeContext,
      };
      safeLocalSet(AI_STORAGE_KEY, JSON.stringify(browserStored));
      return {
        ok: true,
        mode: 'browser' as const,
        encrypted: false,
        hasStoredKey: Boolean(clean.apiKey),
        keyPreview: '',
        sanitizedSettings: {
          ...clean,
          clearApiKey: false,
          hasStoredKey: Boolean(clean.apiKey),
        },
      };
    },

    async fetchGeminiModels({ apiKey = '', baseUrl }): Promise<GeminiModelInfo[]> {
      if (!isFileProtocol()) {
        try {
          const resp = await fetch('/api/gemini/models', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-ml-allow-network': '1',
              ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
            },
            body: JSON.stringify({ baseUrl }),
          });
          if (resp.status !== 404) {
            const data = (await resp.json().catch(() => ({}))) as {
              models?: GeminiModelInfo[];
              error?: string;
            };
            if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
            return data.models || [];
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          if (!/Failed to fetch|NetworkError/i.test(msg)) {
            throw err;
          }
        }
      }

      if (!apiKey) throw new Error('Введите API ключ Google Gemini.');
      const resp = await fetch(`${baseUrl}/v1beta/models`, {
        method: 'GET',
        headers: { 'x-goog-api-key': apiKey },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        models?: Array<{
          name?: string;
          displayName?: string;
          description?: string;
          supportedGenerationMethods?: string[];
        }>;
        error?: { message?: string };
      };
      if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
      return (data.models || [])
        .filter(
          (m) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes('generateContent')
        )
        .map((m) => ({
          id: String(m.name || '').replace(/^models\//, ''),
          displayName: m.displayName || m.name || '',
          description: m.description || '',
        }));
    },

    async chatGemini({
      apiKey = '',
      baseUrl,
      model,
      systemInstruction,
      messages,
      generationConfig,
    }: {
      apiKey?: string;
      baseUrl: string;
      model: string;
      systemInstruction?: string;
      messages: GeminiChatMessage[];
      generationConfig?: Record<string, unknown>;
    }): Promise<GeminiChatResult> {
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      if (!isFileProtocol()) {
        try {
          const resp = await fetch('/api/gemini/chat', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-ml-allow-network': '1',
              ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
            },
            body: JSON.stringify({ model, baseUrl, systemInstruction, contents, generationConfig }),
          });
          if (resp.status !== 404) {
            const data = (await resp.json().catch(() => ({}))) as GeminiChatResult & { error?: string };
            if (!resp.ok) throw new Error(data.error || `Ошибка HTTP ${resp.status}`);
            return data;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          if (!/Failed to fetch|NetworkError/i.test(msg)) {
            throw err;
          }
        }
      }

      if (!apiKey) throw new Error('Не указан ключ Google Gemini API.');
      const endpoint = `${baseUrl}/v1beta/models/${encodeURIComponent(
        model.replace(/^models\//, '')
      )}:generateContent`;
      const payload: Record<string, unknown> = { contents };
      if (systemInstruction) {
        payload.systemInstruction = { parts: [{ text: systemInstruction }] };
      }
      if (generationConfig) payload.generationConfig = generationConfig;

      const started = Date.now();
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(payload),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: unknown;
        error?: { message?: string };
      };
      if (!resp.ok) {
        throw new Error(data?.error?.message || `Ошибка Gemini API (HTTP ${resp.status})`);
      }
      const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      return {
        text,
        model,
        latencyMs: Date.now() - started,
        usage: data.usageMetadata || null,
      };
    },

    openExternal(url: string): boolean {
      window.open(url, '_blank', 'noopener,noreferrer');
      return true;
    },

    async exportProject(_payload: ExportProjectPayload) {
      return null;
    },

    downloadTextFile: triggerBrowserDownload,

    async ttsHealth(endpoint: string): Promise<TtsHealthResult> {
      if (isHttpApp()) {
        try {
          const r = await fetch('/api/tts/health', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint }),
          });
          if (r.status !== 404) {
            return (await r.json()) as TtsHealthResult;
          }
        } catch {
          // fall through
        }
      }

      try {
        const u = new URL(endpoint);
        const r = await fetch(`${u.origin}/health`, { method: 'GET' });
        if (r.ok) {
          const data = (await r.json().catch(() => ({}))) as { engine?: string };
          return { ok: true, engine: data.engine || 'kokoro', origin: u.origin };
        }
        const r2 = await fetch(`${u.origin}/v1/audio/voices`, { method: 'GET' });
        if (r2.ok) {
          return { ok: true, engine: 'kokoro-fastapi', origin: u.origin };
        }
        return { ok: false, error: `Сервер ответил статусом HTTP ${r.status}` };
      } catch {
        return {
          ok: false,
          error: 'Локальный сервер Kokoro не запущен (запустите start-kokoro-tts.bat).',
        };
      }
    },

    async ttsSpeak({ text, voice, speed, endpoint, signal }): Promise<Blob> {
      if (isHttpApp()) {
        let proxyResp: Response | null = null;
        try {
          proxyResp = await fetch('/api/tts/speak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voice, speed, endpoint }),
            signal,
          });
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') throw err;
          proxyResp = null;
        }
        if (proxyResp && proxyResp.status !== 404) {
          if (!proxyResp.ok) {
            const errData = (await proxyResp.json().catch(() => ({}))) as { error?: string };
            throw new Error(errData.error || `Kokoro proxy HTTP ${proxyResp.status}`);
          }
          return await proxyResp.blob();
        }
      }

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'kokoro',
          input: text,
          voice,
          speed,
          response_format: 'wav',
        }),
        signal,
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => '');
        throw new Error(txt || `Kokoro HTTP ${resp.status}`);
      }
      return await resp.blob();
    },

    ttsCanManageServer: () => false,
    ttsGetStatus: async () => null,
    ttsStartServer: async () => ({ ok: false, error: 'Доступно только в ПК-приложении Electron.' }),
    ttsStopServer: async () => ({ ok: false }),
    onTtsStatus: () => () => {},

    updaterGetState: async () => null,
    updaterSaveConfig: async () => ({}),
    updaterSelectProjectDir: async () => ({ canceled: true }),
    updaterApplyLocalFile: async () => ({ canceled: true }),
    updaterApplyLocalFolder: async () => ({ canceled: true }),
    updaterCheckRemote: async () => ({ hasUpdate: false }),
    updaterInstallRemote: async () => ({}),
    updaterRollback: async () => ({}),
    updaterResetToBundled: async () => ({}),
    updaterReloadApp: async () => ({ ok: false }),
    onUpdaterProgress: () => () => {},

    onDesktopAction: () => () => {},
  };
}

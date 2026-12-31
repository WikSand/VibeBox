import type {
  AiSettings,
  ExportProjectPayload,
  GeminiChatMessage,
  GeminiChatResult,
  GeminiModelInfo,
  ServerHealth,
  TtsServerStatus,
  UpdaterProgressInfo,
  UpdaterState,
  UserProgress,
} from '@/types';
import type { PlatformAdapter, TtsHealthResult } from './types';

const PROGRESS_KEY = 'markuplab_progress_v1';
const AI_STORAGE_KEY = 'markuplab_ai_settings_v1';

export function safeLocalGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

export function safeLocalSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // ignore quota error
  }
}

export function triggerBrowserDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function base64ToBlob(b64: string, mime = 'audio/wav'): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function createElectronAdapter(): PlatformAdapter {
  const api = () => window.desktopAPI;

  return {
    isElectron: true,
    isFileProtocol: typeof window !== 'undefined' && window.location?.protocol === 'file:',

    getRuntimeInfo(): ServerHealth {
      return { ok: true, runtime: 'electron', hasEnvKey: false, checked: true };
    },

    async checkServerHealth(): Promise<ServerHealth> {
      return { ok: true, runtime: 'electron', hasEnvKey: false, checked: true };
    },

    storageGet: safeLocalGet,
    storageSet: safeLocalSet,

    async loadProgress(): Promise<Partial<UserProgress> | null> {
      try {
        const fromDesktop = await api()?.loadProgress();
        if (fromDesktop) return fromDesktop;
      } catch {
        // fallback to localStorage mirror
      }
      try {
        const raw = safeLocalGet(PROGRESS_KEY);
        return raw ? (JSON.parse(raw) as Partial<UserProgress>) : null;
      } catch {
        return null;
      }
    },

    async saveProgress(data: UserProgress): Promise<void> {
      try {
        safeLocalSet(PROGRESS_KEY, JSON.stringify(data));
      } catch {
        // ignore
      }
      try {
        await api()?.saveProgress(data);
      } catch {
        // ignore
      }
    },

    async loadAiSettings(): Promise<Partial<AiSettings> | null> {
      try {
        const s = (await api()?.loadSettings()) as Partial<AiSettings> | undefined;
        if (s) {
          return {
            ...s,
            apiKey: '',
            hasStoredKey: Boolean(s.hasStoredKey),
            keyPreview: s.keyPreview || '',
            cloudEnabled: Boolean(s.cloudEnabled),
          };
        }
      } catch {
        // fallback below
      }
      try {
        const raw = safeLocalGet(AI_STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Partial<AiSettings>) : null;
      } catch {
        return null;
      }
    },

    async saveAiSettings(clean: AiSettings) {
      const desktop = api();
      if (!desktop) throw new Error('Desktop API недоступен.');
      const res = await desktop.saveSettings(clean as unknown as Record<string, unknown>);
      return {
        ok: true,
        mode: 'electron' as const,
        encrypted: Boolean(res?.encrypted),
        hasStoredKey: Boolean(res?.hasStoredKey),
        keyPreview: res?.keyPreview || '',
        sanitizedSettings: {
          ...clean,
          apiKey: '',
          clearApiKey: false,
          hasStoredKey: Boolean(res?.hasStoredKey),
          keyPreview: res?.keyPreview || '',
        },
      };
    },

    async fetchGeminiModels({ apiKey, baseUrl }): Promise<GeminiModelInfo[]> {
      const desktop = api();
      if (!desktop) throw new Error('Desktop API недоступен.');
      const data = await desktop.geminiModels({ apiKey, baseUrl });
      return data.models || [];
    },

    async chatGemini({
      apiKey,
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
      const desktop = api();
      if (!desktop) throw new Error('Desktop API недоступен.');
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      return desktop.geminiChat({
        apiKey,
        baseUrl,
        model,
        systemInstruction,
        contents,
        generationConfig,
      });
    },

    openExternal(url: string): boolean {
      const desktop = api();
      if (desktop?.openExternal) {
        Promise.resolve(desktop.openExternal(url)).catch(() => {});
        return true;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
      return true;
    },

    async exportProject(payload: ExportProjectPayload) {
      const desktop = api();
      if (!desktop?.exportProject) return null;
      return desktop.exportProject(payload);
    },

    downloadTextFile: triggerBrowserDownload,

    async ttsHealth(endpoint: string): Promise<TtsHealthResult> {
      const desktop = api();
      if (!desktop?.ttsHealth) return { ok: false, error: 'TTS IPC недоступен.' };
      return desktop.ttsHealth({ endpoint });
    },

    async ttsSpeak({ text, voice, speed, endpoint, signal }): Promise<Blob> {
      const desktop = api();
      if (!desktop?.ttsSpeak) throw new Error('TTS IPC недоступен.');
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      const res = await new Promise<Awaited<ReturnType<typeof desktop.ttsSpeak>>>((resolve, reject) => {
        const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
        signal?.addEventListener('abort', onAbort, { once: true });
        desktop.ttsSpeak({ text, voice, speed, endpoint }).then(
          (data) => {
            signal?.removeEventListener('abort', onAbort);
            resolve(data);
          },
          (err) => {
            signal?.removeEventListener('abort', onAbort);
            reject(err);
          }
        );
      });
      if (!res?.ok || !res?.audioBase64) {
        throw new Error(res?.error || 'Сервер Kokoro TTS не вернул аудио.');
      }
      return base64ToBlob(res.audioBase64, res.mimeType || 'audio/wav');
    },

    ttsCanManageServer(): boolean {
      return Boolean(api()?.ttsStartServer);
    },

    async ttsGetStatus(): Promise<TtsServerStatus | null> {
      const desktop = api();
      return desktop?.ttsGetStatus ? desktop.ttsGetStatus() : null;
    },

    async ttsStartServer(payload = {}) {
      const desktop = api();
      if (!desktop?.ttsStartServer) return { ok: false, error: 'Управление сервером недоступно.' };
      return desktop.ttsStartServer(payload);
    },

    async ttsStopServer() {
      const desktop = api();
      if (!desktop?.ttsStopServer) return { ok: false };
      return desktop.ttsStopServer();
    },

    onTtsStatus(callback) {
      return api()?.onTtsStatus?.(callback) ?? (() => {});
    },

    async updaterGetState(): Promise<UpdaterState | null> {
      const desktop = api();
      return desktop?.updaterGetState ? desktop.updaterGetState() : null;
    },

    async updaterSaveConfig(cfg) {
      const fn = api()?.updaterSaveConfig;
      return fn ? fn(cfg) : {};
    },

    async updaterSelectProjectDir() {
      const fn = api()?.updaterSelectProjectDir;
      return fn ? fn() : { canceled: true };
    },

    async updaterApplyLocalFile() {
      const fn = api()?.updaterApplyLocalFile;
      return fn ? fn() : { canceled: true };
    },

    async updaterApplyLocalFolder() {
      const fn = api()?.updaterApplyLocalFolder;
      return fn ? fn() : { canceled: true };
    },

    async updaterCheckRemote(payload) {
      const fn = api()?.updaterCheckRemote;
      if (!fn) throw new Error('Updater IPC недоступен.');
      return fn(payload);
    },

    async updaterInstallRemote(payload) {
      const fn = api()?.updaterInstallRemote;
      if (!fn) throw new Error('Updater IPC недоступен.');
      return fn(payload);
    },

    async updaterRollback() {
      const fn = api()?.updaterRollback;
      if (!fn) throw new Error('Updater IPC недоступен.');
      return fn();
    },

    async updaterResetToBundled() {
      const fn = api()?.updaterResetToBundled;
      if (!fn) throw new Error('Updater IPC недоступен.');
      return fn();
    },

    async updaterReloadApp() {
      return api()?.updaterReloadApp?.() ?? { ok: false };
    },

    onUpdaterProgress(callback: (info: UpdaterProgressInfo) => void) {
      return api()?.onUpdaterProgress?.(callback) ?? (() => {});
    },

    onDesktopAction(callback) {
      return api()?.onAction?.(callback) ?? (() => {});
    },
  };
}

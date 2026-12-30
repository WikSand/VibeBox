import type { GeminiChatResult, GeminiModelInfo } from './ai';
import type { UserProgress } from './progress';

export interface TtsServerStatus {
  state: 'stopped' | 'bootstrapping' | 'starting' | 'running' | 'external' | 'error' | string;
  managed: boolean;
  pid: number | null;
  endpoint: string;
  engine: string;
  baseDir: string;
  detail: string;
  logTail: string[];
}

export interface UpdaterState {
  activeVersion?: string;
  bundledVersion?: string;
  isPatched?: boolean;
  canRollback?: boolean;
  patchBuiltAt?: string;
  projectDir?: string;
  sourceUrl?: string;
  [key: string]: unknown;
}

export interface UpdaterProgressInfo {
  stage?: string;
  pct?: number;
  message?: string;
  [key: string]: unknown;
}

export interface ExportProjectPayload {
  mode: 'file' | 'folder';
  filename?: string;
  html: string;
  css?: string;
  js?: string;
}

export interface ExportProjectResult {
  canceled?: boolean;
  path?: string;
}

export interface DesktopAPI {
  isElectron: boolean;
  platform: string;
  loadSettings: () => Promise<Record<string, unknown>>;
  saveSettings: (settings: Record<string, unknown>) => Promise<{
    ok: boolean;
    encrypted?: boolean;
    hasStoredKey?: boolean;
    keyPreview?: string;
  }>;
  loadProgress: () => Promise<Partial<UserProgress> | null>;
  saveProgress: (progress: UserProgress) => Promise<{ ok: boolean }>;
  openExternal: (url: string) => Promise<boolean>;
  exportProject: (payload: ExportProjectPayload) => Promise<ExportProjectResult>;
  geminiModels: (payload: { apiKey?: string; baseUrl?: string }) => Promise<{ models?: GeminiModelInfo[] }>;
  geminiChat: (payload: Record<string, unknown>) => Promise<GeminiChatResult>;
  ttsHealth: (payload: { endpoint?: string }) => Promise<{
    ok: boolean;
    engine?: string;
    origin?: string;
    error?: string;
    serverStatus?: TtsServerStatus;
  }>;
  ttsSpeak: (payload: {
    text: string;
    voice?: string;
    speed?: number;
    endpoint?: string;
  }) => Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; error?: string }>;
  ttsGetStatus: () => Promise<TtsServerStatus>;
  ttsStartServer: (payload?: Record<string, unknown>) => Promise<Record<string, unknown>>;
  ttsStopServer: () => Promise<Record<string, unknown>>;
  onTtsStatus: (callback: (info: TtsServerStatus) => void) => () => void;
  updaterGetState: () => Promise<UpdaterState>;
  updaterSaveConfig: (cfg: Record<string, unknown>) => Promise<UpdaterState>;
  updaterSelectProjectDir: () => Promise<Record<string, unknown>>;
  updaterApplyLocalFile: () => Promise<Record<string, unknown>>;
  updaterApplyLocalFolder: () => Promise<Record<string, unknown>>;
  updaterCheckRemote: (payload: { sourceUrl?: string }) => Promise<Record<string, unknown>>;
  updaterInstallRemote: (payload: Record<string, unknown>) => Promise<Record<string, unknown>>;
  updaterRollback: () => Promise<Record<string, unknown>>;
  updaterResetToBundled: () => Promise<Record<string, unknown>>;
  updaterReloadApp: () => Promise<{ ok: boolean }>;
  onUpdaterProgress: (callback: (info: UpdaterProgressInfo) => void) => () => void;
  onAction: (callback: (action: string) => void) => () => void;
}

declare global {
  interface Window {
    desktopAPI?: DesktopAPI;
  }
}

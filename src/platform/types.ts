import type {
  AiSettings,
  ExportProjectPayload,
  ExportProjectResult,
  GeminiChatMessage,
  GeminiChatResult,
  GeminiModelInfo,
  ServerHealth,
  TtsServerStatus,
  UpdaterProgressInfo,
  UpdaterState,
  UserProgress,
} from '@/types';

export interface TtsHealthResult {
  ok: boolean;
  engine?: string;
  origin?: string;
  error?: string;
  serverStatus?: TtsServerStatus;
}

export interface PlatformAdapter {
  readonly isElectron: boolean;
  readonly isFileProtocol: boolean;
  getRuntimeInfo(): ServerHealth;
  checkServerHealth(): Promise<ServerHealth>;

  storageGet(key: string): string | null;
  storageSet(key: string, value: string): void;

  loadProgress(): Promise<Partial<UserProgress> | null>;
  saveProgress(data: UserProgress): Promise<void>;

  loadAiSettings(): Promise<Partial<AiSettings> | null>;
  saveAiSettings(settings: AiSettings): Promise<{
    ok: boolean;
    mode: 'electron' | 'browser';
    encrypted: boolean;
    hasStoredKey: boolean;
    keyPreview: string;
    sanitizedSettings: AiSettings;
  }>;

  fetchGeminiModels(params: { apiKey?: string; baseUrl: string }): Promise<GeminiModelInfo[]>;
  chatGemini(params: {
    apiKey?: string;
    baseUrl: string;
    model: string;
    systemInstruction?: string;
    messages: GeminiChatMessage[];
    generationConfig?: Record<string, unknown>;
  }): Promise<GeminiChatResult>;

  openExternal(url: string): boolean;
  exportProject(payload: ExportProjectPayload): Promise<ExportProjectResult | null>;
  downloadTextFile(content: string, filename: string, mimeType: string): void;

  ttsHealth(endpoint: string): Promise<TtsHealthResult>;
  ttsSpeak(params: {
    text: string;
    voice: string;
    speed: number;
    endpoint: string;
    signal?: AbortSignal;
  }): Promise<Blob>;
  ttsCanManageServer(): boolean;
  ttsGetStatus(): Promise<TtsServerStatus | null>;
  ttsStartServer(payload?: { endpoint?: string; voice?: string }): Promise<Record<string, unknown>>;
  ttsStopServer(): Promise<Record<string, unknown>>;
  onTtsStatus(callback: (info: TtsServerStatus) => void): () => void;

  updaterGetState(): Promise<UpdaterState | null>;
  updaterSaveConfig(cfg: Record<string, unknown>): Promise<UpdaterState>;
  updaterSelectProjectDir(): Promise<Record<string, unknown>>;
  updaterApplyLocalFile(): Promise<Record<string, unknown>>;
  updaterApplyLocalFolder(): Promise<Record<string, unknown>>;
  updaterCheckRemote(payload: { sourceUrl?: string }): Promise<Record<string, unknown>>;
  updaterInstallRemote(payload: Record<string, unknown>): Promise<Record<string, unknown>>;
  updaterRollback(): Promise<Record<string, unknown>>;
  updaterResetToBundled(): Promise<Record<string, unknown>>;
  updaterReloadApp(): Promise<{ ok: boolean }>;
  onUpdaterProgress(callback: (info: UpdaterProgressInfo) => void): () => void;

  onDesktopAction(callback: (action: string) => void): () => void;
}

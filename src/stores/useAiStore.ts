import { create } from 'zustand';
import type { AiContext, AiSettings, ServerHealth } from '@/types';
import {
  DEFAULT_AI_SETTINGS,
  getLocalRuntimeInfo,
  isCloudAiEnabled,
  loadAiSettings,
  saveAiSettings,
} from '@/services/ai';
import { useNavigationStore } from './useNavigationStore';

export interface PendingAiPrompt {
  text: string;
  id: number;
}

interface AiState {
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  pendingAiPrompt: PendingAiPrompt | null;
  externalContext: Partial<AiContext>;

  hydrateAi: () => Promise<void>;
  saveAi: (next: AiSettings) => Promise<Awaited<ReturnType<typeof saveAiSettings>>>;
  setServerHealth: (health: ServerHealth) => void;
  askAi: (promptText: string) => void;
  consumePendingPrompt: () => void;
  setExternalContext: (ctx: Partial<AiContext>) => void;
}

export const useAiStore = create<AiState>((set) => ({
  aiSettings: DEFAULT_AI_SETTINGS,
  serverHealth: getLocalRuntimeInfo(),
  pendingAiPrompt: null,
  externalContext: {
    mode: '',
    lesson: null,
    html: '',
    css: '',
    js: '',
    code: '',
    checkResults: [],
  },

  hydrateAi: async () => {
    const ai = await loadAiSettings();
    set({ aiSettings: ai, serverHealth: getLocalRuntimeInfo() });
  },

  saveAi: async (next) => {
    const res = await saveAiSettings(next);
    set({ aiSettings: res?.sanitizedSettings || next });
    useNavigationStore.getState().showToast('Настройки Gemini сохранены.');
    return res;
  },

  setServerHealth: (serverHealth) => set({ serverHealth }),

  askAi: (promptText) => {
    useNavigationStore.getState().setAiOpen(true);
    set({ pendingAiPrompt: { text: promptText, id: Date.now() } });
  },

  consumePendingPrompt: () => set({ pendingAiPrompt: null }),

  setExternalContext: (externalContext) => set({ externalContext }),
}));

export function selectIsCloudAi(state: Pick<AiState, 'aiSettings' | 'serverHealth'>): boolean {
  return isCloudAiEnabled(state.aiSettings, state.serverHealth);
}

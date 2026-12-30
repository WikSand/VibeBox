import { validateGeminiBaseUrl } from '@/domain/safeUrl';
import { platform } from '@/platform';
import type { AiSettings, ServerHealth } from '@/types';

export const PRESET_GEMINI_MODELS = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    badge: 'Рекомендуемая',
    desc: 'Мощная и быстрая модель для кода, объяснений и разбора ошибок.',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    badge: 'Бесплатный тир / Быстрая',
    desc: 'Сверхбыстрая экономичная модель с бесплатным тарифом в AI Studio.',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    badge: 'Новейшая',
    desc: 'Универсальная модель поколения Gemini 4 для сложных задач.',
  },
  {
    id: 'gemini-4-argon',
    label: 'Gemini 4 Argon',
    badge: 'Флагман',
    desc: 'Глубокое рассуждение, архитектура и детальный code review.',
  },
  {
    id: 'gemini-2.0-flash',
    label: 'Gemini 2.0 Flash (совместимость)',
    badge: 'Legacy',
    desc: 'Для старых проектов и ключей; при ошибке нажмите «Загрузить модели».',
  },
];

export const DEFAULT_AI_SETTINGS: AiSettings = {
  cloudEnabled: false,
  apiKey: '',
  hasStoredKey: false,
  keyPreview: '',
  model: 'gemini-3.8-flash',
  baseUrl: 'https://generativelanguage.googleapis.com',
  tutorStyle: 'friendly',
  includeContext: true,
};

let sessionNetworkRequests = 0;

export function getSessionNetworkCount(): number {
  return sessionNetworkRequests;
}

export function incrementSessionNetworkCount(): void {
  sessionNetworkRequests += 1;
}

export function isCloudAiEnabled(
  settings?: Partial<AiSettings> | null,
  serverHealth?: Partial<ServerHealth> | null
): boolean {
  return Boolean(
    settings?.cloudEnabled &&
      (settings?.apiKey?.trim() || settings?.hasStoredKey || serverHealth?.hasEnvKey)
  );
}

export async function loadAiSettings(): Promise<AiSettings> {
  const loaded = await platform.loadAiSettings();
  if (!loaded) return { ...DEFAULT_AI_SETTINGS };
  return {
    ...DEFAULT_AI_SETTINGS,
    ...loaded,
    cloudEnabled: Boolean(loaded.cloudEnabled),
    hasStoredKey: Boolean(loaded.hasStoredKey),
  };
}

export async function saveAiSettings(settings: AiSettings) {
  const safeBaseUrl = validateGeminiBaseUrl(settings.baseUrl);
  const clean: AiSettings = {
    ...DEFAULT_AI_SETTINGS,
    ...settings,
    cloudEnabled: Boolean(settings?.cloudEnabled),
    apiKey: settings?.clearApiKey ? '' : (settings.apiKey || '').trim(),
    clearApiKey: Boolean(settings?.clearApiKey),
    model: (settings.model || 'gemini-3.8-flash').trim(),
    baseUrl: safeBaseUrl,
  };
  return platform.saveAiSettings(clean);
}

export function getLocalRuntimeInfo(): ServerHealth {
  return platform.getRuntimeInfo();
}

export function checkServerHealth(): Promise<ServerHealth> {
  return platform.checkServerHealth();
}

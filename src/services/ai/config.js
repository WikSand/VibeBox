import { validateGeminiBaseUrl } from '../safeUrl';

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

export const DEFAULT_AI_SETTINGS = {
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

export function getSessionNetworkCount() {
  return sessionNetworkRequests;
}

export function incrementSessionNetworkCount() {
  sessionNetworkRequests += 1;
}

export function isCloudAiEnabled(settings, serverHealth) {
  return Boolean(
    settings?.cloudEnabled &&
      (settings?.apiKey?.trim() || settings?.hasStoredKey || serverHealth?.hasEnvKey)
  );
}

const STORAGE_KEY = 'markuplab_ai_settings_v1';

export async function loadAiSettings() {
  if (window.desktopAPI?.isElectron) {
    try {
      const s = await window.desktopAPI.loadSettings();
      return {
        ...DEFAULT_AI_SETTINGS,
        ...s,
        apiKey: '',
        hasStoredKey: Boolean(s?.hasStoredKey),
        keyPreview: s?.keyPreview || '',
        cloudEnabled: Boolean(s?.cloudEnabled),
      };
    } catch {
      // fallback below
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_AI_SETTINGS,
        ...parsed,
        hasStoredKey: Boolean(parsed?.apiKey?.trim()),
        cloudEnabled: Boolean(parsed?.cloudEnabled),
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_AI_SETTINGS };
}

export async function saveAiSettings(settings) {
  const safeBaseUrl = validateGeminiBaseUrl(settings.baseUrl);
  const clean = {
    ...DEFAULT_AI_SETTINGS,
    ...settings,
    cloudEnabled: Boolean(settings?.cloudEnabled),
    apiKey: settings?.clearApiKey ? '' : (settings.apiKey || '').trim(),
    clearApiKey: Boolean(settings?.clearApiKey),
    model: (settings.model || 'gemini-3.8-flash').trim(),
    baseUrl: safeBaseUrl,
  };
  if (window.desktopAPI?.isElectron) {
    const res = await window.desktopAPI.saveSettings(clean);
    return {
      ok: true,
      mode: 'electron',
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
  }
  const browserStored = {
    cloudEnabled: clean.cloudEnabled,
    apiKey: clean.apiKey,
    model: clean.model,
    baseUrl: clean.baseUrl,
    tutorStyle: clean.tutorStyle,
    includeContext: clean.includeContext,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(browserStored));
  } catch {
    // ignore quota error
  }
  return {
    ok: true,
    mode: 'browser',
    encrypted: false,
    hasStoredKey: Boolean(clean.apiKey),
    keyPreview: '',
    sanitizedSettings: {
      ...clean,
      clearApiKey: false,
      hasStoredKey: Boolean(clean.apiKey),
    },
  };
}

export function getLocalRuntimeInfo() {
  if (window.desktopAPI?.isElectron) {
    return { ok: true, runtime: 'electron', hasEnvKey: false, checked: true };
  }
  if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
    return { ok: true, runtime: 'file-local', hasEnvKey: false, checked: true };
  }
  return { ok: true, runtime: 'local-browser', hasEnvKey: false, checked: false };
}

export async function checkServerHealth() {
  if (window.desktopAPI?.isElectron) {
    return { ok: true, runtime: 'electron', hasEnvKey: false, checked: true };
  }
  if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
    return { ok: true, runtime: 'file-local', hasEnvKey: false, checked: true };
  }
  try {
    const r = await fetch('/api/health');
    if (r.ok) {
      const data = await r.json();
      return { ...data, checked: true };
    }
  } catch {
    // static mode
  }
  return { ok: false, runtime: 'browser-direct', hasEnvKey: false, checked: true };
}

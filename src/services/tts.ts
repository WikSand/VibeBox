import { isLoopbackEndpoint } from '@/domain/safeUrl';
import { platform, type TtsHealthResult } from '@/platform';
import type { TtsEngine } from '@/types';

export { isLoopbackEndpoint };

export const KOKORO_VOICES = [
  { id: 'am_adam', label: 'Adam (US · Мужской)', lang: 'en-US' },
  { id: 'am_michael', label: 'Michael (US · Мужской)', lang: 'en-US' },
  { id: 'am_fenrir', label: 'Fenrir (US · Мужской)', lang: 'en-US' },
  { id: 'am_eric', label: 'Eric (US · Мужской)', lang: 'en-US' },
  { id: 'af_heart', label: 'Heart (US · Женский)', lang: 'en-US' },
  { id: 'af_bella', label: 'Bella (US · Женский)', lang: 'en-US' },
  { id: 'af_sarah', label: 'Sarah (US · Женский)', lang: 'en-US' },
  { id: 'af_nova', label: 'Nova (US · Женский)', lang: 'en-US' },
  { id: 'bm_george', label: 'George (UK · Мужской)', lang: 'en-GB' },
  { id: 'bm_daniel', label: 'Daniel (UK · Мужской)', lang: 'en-GB' },
  { id: 'bf_emma', label: 'Emma (UK · Женский)', lang: 'en-GB' },
];

export interface TtsConfig {
  ttsEngine: TtsEngine;
  ttsVoice: string;
  ttsEndpoint: string;
  ttsSpeed: number;
  ttsAutoStart: boolean;
  ttsFallbackSystem: boolean;
}

export const DEFAULT_TTS_CONFIG: TtsConfig = {
  ttsEngine: 'kokoro',
  ttsVoice: 'am_adam',
  ttsEndpoint: 'http://127.0.0.1:8880/v1/audio/speech',
  ttsSpeed: 1.0,
  ttsAutoStart: true,
  ttsFallbackSystem: true,
};

let currentConfig: TtsConfig = { ...DEFAULT_TTS_CONFIG };
let currentAudio: HTMLAudioElement | null = null;
let currentAbort: AbortController | null = null;
let activeAudioResolve: ((value: boolean) => void) | null = null;
let speakSeq = 0;

const AUDIO_CACHE_MAX = 120;
const audioCache = new Map<string, string>();

function cacheGet(key: string): string | null {
  if (!audioCache.has(key)) return null;
  const url = audioCache.get(key) || null;
  if (url) {
    audioCache.delete(key);
    audioCache.set(key, url);
  }
  return url;
}

function cacheSet(key: string, blobUrl: string): void {
  if (audioCache.has(key)) {
    const old = audioCache.get(key);
    audioCache.delete(key);
    if (old && old !== blobUrl) {
      try {
        URL.revokeObjectURL(old);
      } catch {
        /* ignore */
      }
    }
  }
  audioCache.set(key, blobUrl);
  while (audioCache.size > AUDIO_CACHE_MAX) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey === undefined) break;
    const oldestUrl = audioCache.get(oldestKey);
    audioCache.delete(oldestKey);
    if (oldestUrl) {
      try {
        URL.revokeObjectURL(oldestUrl);
      } catch {
        /* ignore */
      }
    }
  }
}

export function clearTtsCache(): void {
  for (const url of audioCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  }
  audioCache.clear();
}

export function configureTts(patch: Partial<TtsConfig> = {}): void {
  const prevVoice = currentConfig.ttsVoice;
  const prevEp = currentConfig.ttsEndpoint;
  currentConfig = {
    ...DEFAULT_TTS_CONFIG,
    ...currentConfig,
    ...(patch || {}),
  };
  if (prevVoice !== currentConfig.ttsVoice || prevEp !== currentConfig.ttsEndpoint) {
    clearTtsCache();
  }
}

export function getTtsConfig(): TtsConfig {
  return { ...currentConfig };
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);
}

export function getVoicesForLang(langPrefix = 'en'): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const all = window.speechSynthesis.getVoices() || [];
    const pref = String(langPrefix || 'en').toLowerCase().slice(0, 2);
    return all.filter((v) => String(v.lang || '').toLowerCase().startsWith(pref));
  } catch {
    return [];
  }
}

export function stopSpeech(): void {
  speakSeq += 1;
  if (currentAbort) {
    try {
      currentAbort.abort();
    } catch {
      /* ignore */
    }
    currentAbort = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      /* ignore */
    }
    currentAudio = null;
  }
  if (activeAudioResolve) {
    const resolvePrev = activeAudioResolve;
    activeAudioResolve = null;
    resolvePrev(false);
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

function speakSystemFallback(
  cleanText: string,
  { lang = 'en-US', rate = 0.98, voiceName = '' }: { lang?: string; rate?: number; voiceName?: string } = {}
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = lang;
    utter.rate = Math.max(0.5, Math.min(1.5, Number(rate) || 0.98));

    const voices = getVoicesForLang(lang);
    if (voices.length > 0) {
      const picked =
        (voiceName && voices.find((v) => v.name === voiceName)) ||
        voices.find((v) => /natural|guy|david|aria|jenny|zira|google/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
        voices[0];
      if (picked) utter.voice = picked;
    }

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

function playAudioUrl(url: string, seqId: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    if (seqId !== speakSeq) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    currentAudio = audio;
    const finishResolve = (ok: boolean) => {
      if (activeAudioResolve === finishResolve) activeAudioResolve = null;
      if (currentAudio === audio) currentAudio = null;
      resolve(ok);
    };
    activeAudioResolve = finishResolve;
    audio.onended = () => finishResolve(true);
    audio.onerror = () => {
      if (activeAudioResolve === finishResolve) activeAudioResolve = null;
      if (currentAudio === audio) currentAudio = null;
      reject(new Error('Не удалось воспроизвести аудио Kokoro.'));
    };
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (activeAudioResolve === finishResolve) activeAudioResolve = null;
        if (currentAudio === audio) currentAudio = null;
        reject(err);
      });
    }
  });
}

export async function checkKokoroHealth(endpointOverride?: string): Promise<TtsHealthResult> {
  const endpoint = String(
    endpointOverride || currentConfig.ttsEndpoint || DEFAULT_TTS_CONFIG.ttsEndpoint
  ).trim();
  if (!isLoopbackEndpoint(endpoint)) {
    return {
      ok: false,
      error: 'Разрешены только локальные адреса http://127.0.0.1:... или http://localhost:...',
    };
  }
  return platform.ttsHealth(endpoint);
}

export interface SpeakOptions {
  lang?: string;
  rate?: number;
  voiceName?: string;
  forceEngine?: TtsEngine;
  forceVoice?: string;
  forceEndpoint?: string;
  noFallback?: boolean;
}

export async function speakText(text: string, options: SpeakOptions = {}): Promise<boolean> {
  const clean = String(text || '').replace(/[`*_]/g, '').trim();
  if (!clean) return false;

  const {
    lang = 'en-US',
    rate,
    voiceName = '',
    forceEngine,
    forceVoice,
    forceEndpoint,
    noFallback = false,
  } = options;

  stopSpeech();
  const seqId = speakSeq;

  const engine = forceEngine || currentConfig.ttsEngine || 'kokoro';
  const baseSpeed = Number(currentConfig.ttsSpeed) || 1.0;
  const reqRate = rate !== undefined ? Number(rate) : 1.0;
  const effectiveSpeed = Math.max(0.55, Math.min(1.5, Number((reqRate * baseSpeed).toFixed(2))));

  if (engine === 'system') {
    return speakSystemFallback(clean, { lang, rate: effectiveSpeed, voiceName });
  }

  const voice = String(forceVoice || currentConfig.ttsVoice || 'am_adam').trim() || 'am_adam';
  const endpoint = String(
    forceEndpoint || currentConfig.ttsEndpoint || DEFAULT_TTS_CONFIG.ttsEndpoint
  ).trim();
  const cacheKey = `${endpoint}|${voice}|${effectiveSpeed}|${clean}`;

  const cachedUrl = cacheGet(cacheKey);
  if (cachedUrl) {
    try {
      await playAudioUrl(cachedUrl, seqId);
      return true;
    } catch {
      // fall through
    }
  }

  const ctrl = new AbortController();
  currentAbort = ctrl;

  try {
    if (!isLoopbackEndpoint(endpoint)) {
      throw new Error('Kokoro TTS разрешён только на локальном адресе (127.0.0.1 / localhost).');
    }
    const blob = await platform.ttsSpeak({
      text: clean,
      voice,
      speed: effectiveSpeed,
      endpoint,
      signal: ctrl.signal,
    });
    if (seqId !== speakSeq) return false;
    const url = URL.createObjectURL(blob);
    cacheSet(cacheKey, url);
    await playAudioUrl(url, seqId);
    return true;
  } catch (err) {
    if ((err instanceof Error && err.name === 'AbortError') || seqId !== speakSeq) return false;
    if (noFallback) throw err;
    if (currentConfig.ttsFallbackSystem !== false) {
      return speakSystemFallback(clean, { lang, rate: effectiveSpeed, voiceName });
    }
    return false;
  } finally {
    if (currentAbort === ctrl) currentAbort = null;
  }
}

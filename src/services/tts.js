/**
 * Dual-engine offline Text-to-Speech:
 * 1) Local Kokoro TTS (default voice: am_adam — Adam US Male) via OpenAI-compatible
 *    local loopback server (http://127.0.0.1:8880/v1/audio/speech).
 * 2) Automatic fallback to Windows/Chromium speechSynthesis when Kokoro is offline.
 */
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

export const DEFAULT_TTS_CONFIG = {
  ttsEngine: 'kokoro',
  ttsVoice: 'am_adam',
  ttsEndpoint: 'http://127.0.0.1:8880/v1/audio/speech',
  ttsSpeed: 1.0,
  ttsAutoStart: true,
  ttsFallbackSystem: true,
};

let currentConfig = { ...DEFAULT_TTS_CONFIG };
let currentAudio = null;
let currentAbort = null;
let speakSeq = 0;

// LRU audio cache (key -> objectURL) so repeated words play instantaneously
const AUDIO_CACHE_MAX = 120;
const audioCache = new Map();

function cacheGet(key) {
  if (!audioCache.has(key)) return null;
  const url = audioCache.get(key);
  audioCache.delete(key);
  audioCache.set(key, url);
  return url;
}

function cacheSet(key, blobUrl) {
  if (audioCache.has(key)) {
    const old = audioCache.get(key);
    audioCache.delete(key);
    if (old && old !== blobUrl) {
      try { URL.revokeObjectURL(old); } catch { /* ignore */ }
    }
  }
  audioCache.set(key, blobUrl);
  while (audioCache.size > AUDIO_CACHE_MAX) {
    const oldestKey = audioCache.keys().next().value;
    const oldestUrl = audioCache.get(oldestKey);
    audioCache.delete(oldestKey);
    try { URL.revokeObjectURL(oldestUrl); } catch { /* ignore */ }
  }
}

export function clearTtsCache() {
  for (const url of audioCache.values()) {
    try { URL.revokeObjectURL(url); } catch { /* ignore */ }
  }
  audioCache.clear();
}

export function configureTts(patch = {}) {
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

export function getTtsConfig() {
  return { ...currentConfig };
}

export function isLoopbackEndpoint(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    const h = u.hostname.toLowerCase();
    return (
      (u.protocol === 'http:' || u.protocol === 'https:') &&
      (h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]')
    );
  } catch {
    return false;
  }
}

export function isTtsSupported() {
  return typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);
}

export function getVoicesForLang(langPrefix = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const all = window.speechSynthesis.getVoices() || [];
    const pref = String(langPrefix || 'en').toLowerCase().slice(0, 2);
    return all.filter((v) => String(v.lang || '').toLowerCase().startsWith(pref));
  } catch {
    return [];
  }
}

export function stopSpeech() {
  speakSeq += 1;
  if (currentAbort) {
    try { currentAbort.abort(); } catch { /* ignore */ }
    currentAbort = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch { /* ignore */ }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

function speakSystemFallback(cleanText, { lang = 'en-US', rate = 0.98, voiceName = '' } = {}) {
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

function base64ToBlob(b64, mime = 'audio/wav') {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

async function fetchKokoroBlob({ text, voice, speed, endpoint, signal }) {
  if (!isLoopbackEndpoint(endpoint)) {
    throw new Error('Kokoro TTS разрешён только на локальном адресе (127.0.0.1 / localhost).');
  }

  // 1) Electron Main Process IPC (bypasses renderer firewall & CORS)
  if (typeof window !== 'undefined' && window.desktopAPI?.ttsSpeak) {
    const res = await window.desktopAPI.ttsSpeak({ text, voice, speed, endpoint });
    if (!res?.ok || !res?.audioBase64) {
      throw new Error(res?.error || 'Сервер Kokoro TTS не вернул аудио.');
    }
    return base64ToBlob(res.audioBase64, res.mimeType || 'audio/wav');
  }

  // 2) Local Node proxy (when running in browser via `npm start`)
  const isHttpApp =
    typeof window !== 'undefined' &&
    (window.location?.protocol === 'http:' || window.location?.protocol === 'https:');
  if (isHttpApp) {
    try {
      const proxyResp = await fetch('/api/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, speed, endpoint }),
        signal,
      });
      if (proxyResp.status !== 404) {
        if (!proxyResp.ok) {
          const errData = await proxyResp.json().catch(() => ({}));
          throw new Error(errData.error || `Kokoro proxy HTTP ${proxyResp.status}`);
        }
        return await proxyResp.blob();
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // fall through to direct loopback fetch
    }
  }

  // 3) Direct local loopback fetch (e.g. hot-patched renderer or direct browser)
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
}

function playAudioUrl(url, seqId) {
  return new Promise((resolve, reject) => {
    if (seqId !== speakSeq) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve(true);
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      reject(new Error('Не удалось воспроизвести аудио Kokoro.'));
    };
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (currentAudio === audio) currentAudio = null;
        reject(err);
      });
    }
  });
}

export async function checkKokoroHealth(endpointOverride) {
  const endpoint = String(endpointOverride || currentConfig.ttsEndpoint || DEFAULT_TTS_CONFIG.ttsEndpoint).trim();
  if (!isLoopbackEndpoint(endpoint)) {
    return {
      ok: false,
      error: 'Разрешены только локальные адреса http://127.0.0.1:... или http://localhost:...',
    };
  }

  if (typeof window !== 'undefined' && window.desktopAPI?.ttsHealth) {
    return await window.desktopAPI.ttsHealth({ endpoint });
  }

  const isHttpApp =
    typeof window !== 'undefined' &&
    (window.location?.protocol === 'http:' || window.location?.protocol === 'https:');
  if (isHttpApp) {
    try {
      const r = await fetch('/api/tts/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint }),
      });
      if (r.status !== 404) {
        return await r.json();
      }
    } catch {
      // fall through
    }
  }

  try {
    const u = new URL(endpoint);
    const r = await fetch(`${u.origin}/health`, { method: 'GET' });
    if (r.ok) {
      const data = await r.json().catch(() => ({}));
      return { ok: true, engine: data.engine || 'kokoro', origin: u.origin };
    }
    // Kokoro-FastAPI exposes /v1/audio/voices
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
}

export async function speakText(text, options = {}) {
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
  const effectiveSpeed = Math.max(
    0.55,
    Math.min(1.5, Number((reqRate * baseSpeed).toFixed(2)))
  );

  if (engine === 'system') {
    return speakSystemFallback(clean, { lang, rate: effectiveSpeed, voiceName });
  }

  const voice = String(forceVoice || currentConfig.ttsVoice || 'am_adam').trim() || 'am_adam';
  const endpoint = String(forceEndpoint || currentConfig.ttsEndpoint || DEFAULT_TTS_CONFIG.ttsEndpoint).trim();
  const cacheKey = `${endpoint}|${voice}|${effectiveSpeed}|${clean}`;

  const cachedUrl = cacheGet(cacheKey);
  if (cachedUrl) {
    try {
      await playAudioUrl(cachedUrl, seqId);
      return true;
    } catch {
      // fall through to re-fetch or fallback
    }
  }

  const ctrl = new AbortController();
  currentAbort = ctrl;

  try {
    const blob = await fetchKokoroBlob({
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
    if (err?.name === 'AbortError' || seqId !== speakSeq) return false;
    if (noFallback) throw err;
    if (currentConfig.ttsFallbackSystem !== false) {
      return speakSystemFallback(clean, { lang, rate: effectiveSpeed, voiceName });
    }
    return false;
  } finally {
    if (currentAbort === ctrl) currentAbort = null;
  }
}

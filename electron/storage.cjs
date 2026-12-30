const { app, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const { DEFAULT_BASE_URL, DEFAULT_MODEL, normalizeBaseUrl } = require('../shared/geminiApi.cjs');

const USER_DATA = app.getPath('userData');
const SETTINGS_PATH = path.join(USER_DATA, 'markuplab-settings.json');
const PROGRESS_PATH = path.join(USER_DATA, 'markuplab-progress.json');

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath, data, restricted = false) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const options = restricted ? { encoding: 'utf-8', mode: 0o600 } : { encoding: 'utf-8' };
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), options);
}

function maskKey(key) {
  const s = String(key || '').trim();
  if (!s) return '';
  if (s.length <= 10) return '••••••';
  return `${s.slice(0, 6)}…${s.slice(-4)}`;
}

/**
 * Internal settings loader — contains decrypted API key ONLY for Electron main process.
 */
function loadSettingsInternal() {
  const raw = readJsonSafe(SETTINGS_PATH, {});
  let apiKey = '';
  if (raw.encryptedApiKey && safeStorage.isEncryptionAvailable()) {
    try {
      apiKey = safeStorage.decryptString(Buffer.from(raw.encryptedApiKey, 'base64'));
    } catch {
      apiKey = '';
    }
  } else if (raw.plainApiKey) {
    apiKey = raw.plainApiKey;
  } else if (process.env.GEMINI_API_KEY) {
    apiKey = process.env.GEMINI_API_KEY;
  }

  let safeBaseUrl = DEFAULT_BASE_URL;
  try {
    safeBaseUrl = normalizeBaseUrl(raw.baseUrl || DEFAULT_BASE_URL);
  } catch {
    safeBaseUrl = DEFAULT_BASE_URL;
  }

  return {
    cloudEnabled: Boolean(raw.cloudEnabled),
    apiKey,
    model: raw.model || DEFAULT_MODEL,
    baseUrl: safeBaseUrl,
    tutorStyle: raw.tutorStyle || 'friendly',
    encrypted: Boolean(raw.encryptedApiKey && safeStorage.isEncryptionAvailable()),
  };
}

/**
 * Sanitized settings returned to renderer — NEVER includes plaintext apiKey.
 */
function loadSettingsForRenderer() {
  const full = loadSettingsInternal();
  return {
    cloudEnabled: full.cloudEnabled,
    apiKey: '',
    hasStoredKey: Boolean(full.apiKey),
    keyPreview: maskKey(full.apiKey),
    model: full.model,
    baseUrl: full.baseUrl,
    tutorStyle: full.tutorStyle,
    encrypted: full.encrypted,
  };
}

function saveSettings(next = {}) {
  const prevRaw = readJsonSafe(SETTINGS_PATH, {});
  const safeBaseUrl = normalizeBaseUrl(next.baseUrl || DEFAULT_BASE_URL);

  const payload = {
    cloudEnabled: Boolean(next.cloudEnabled),
    model: String(next.model || DEFAULT_MODEL).trim(),
    baseUrl: safeBaseUrl,
    tutorStyle: next.tutorStyle || 'friendly',
  };

  const incomingKey = String(next.apiKey || '').trim();
  if (next.clearApiKey === true) {
    // Explicitly remove stored key
  } else if (incomingKey) {
    if (safeStorage.isEncryptionAvailable()) {
      payload.encryptedApiKey = safeStorage.encryptString(incomingKey).toString('base64');
    } else {
      payload.plainApiKey = incomingKey;
    }
  } else {
    // Preserve previously stored key when updating other settings
    if (prevRaw.encryptedApiKey) payload.encryptedApiKey = prevRaw.encryptedApiKey;
    else if (prevRaw.plainApiKey) payload.plainApiKey = prevRaw.plainApiKey;
  }

  writeJsonSafe(SETTINGS_PATH, payload, true);
  const refreshed = loadSettingsForRenderer();
  return {
    ok: true,
    encrypted: refreshed.encrypted,
    hasStoredKey: refreshed.hasStoredKey,
    keyPreview: refreshed.keyPreview,
  };
}

function loadProgress() {
  return readJsonSafe(PROGRESS_PATH, null);
}

function saveProgress(data) {
  writeJsonSafe(PROGRESS_PATH, data);
  return { ok: true };
}

module.exports = {
  USER_DATA,
  loadSettingsInternal,
  loadSettingsForRenderer,
  saveSettings,
  loadProgress,
  saveProgress,
};

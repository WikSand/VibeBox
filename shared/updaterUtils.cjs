const PROTECTED_SOURCE_TOP = new Set([
  'node_modules',
  '.env',
  '.git',
  'release',
  'dist',
  '.kokoro-venv',
  '.kokoro-python',
  '.kokoro-models',
  '.kokoro-tools',
  '.kokoro-cache',
]);

function isProtectedSourceTop(entryName) {
  const top = String(entryName || '').split('/')[0].toLowerCase();
  return PROTECTED_SOURCE_TOP.has(top);
}

function isLoopbackHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
}

function normalizeUpdateSource(rawSource) {
  const s = String(rawSource || '').trim();
  if (!s) return '';

  if (/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(s)) {
    return s;
  }

  let parsed;
  try {
    parsed = new URL(s);
  } catch {
    throw new Error('Укажите GitHub-репозиторий (owner/repo) или корректный HTTPS URL к update.json.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Учётные данные в URL обновления запрещены.');
  }
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopbackHost(parsed.hostname))) {
    throw new Error('Для удалённого обновления требуется HTTPS (HTTP разрешён только для localhost / 127.0.0.1).');
  }
  return parsed.toString();
}

function validateDownloadUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error('Некорректный URL файла обновления.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Учётные данные в URL запрещены.');
  }
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopbackHost(parsed.hostname))) {
    throw new Error('Загрузка обновлений разрешена только по HTTPS (или локальный localhost).');
  }
  return parsed.toString();
}

function resolveRemoteAssetUrl(rawUrl, baseUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed, baseUrl).toString();
  } catch {
    return trimmed;
  }
}

function selectPreferredExeAsset(assets) {
  const list = Array.isArray(assets) ? assets : [];
  return (
    list.find((a) => /setup.*\.exe$/i.test(a?.name || '')) ||
    list.find((a) => /\.exe$/i.test(a?.name || '')) ||
    null
  );
}

module.exports = {
  PROTECTED_SOURCE_TOP,
  isProtectedSourceTop,
  normalizeUpdateSource,
  validateDownloadUrl,
  resolveRemoteAssetUrl,
  selectPreferredExeAsset,
};

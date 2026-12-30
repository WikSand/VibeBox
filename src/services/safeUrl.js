const DEFAULT_GEMINI_ORIGIN = 'https://generativelanguage.googleapis.com';
const ALLOWED_GEMINI_HOSTS = new Set([
  'generativelanguage.googleapis.com',
  'localhost',
  '127.0.0.1',
  '[::1]',
  '::1',
]);

export function isSafeHttpUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function openSafeExternalUrl(url) {
  if (!isSafeHttpUrl(url)) return false;
  const clean = url.trim();
  if (window.desktopAPI?.openExternal) {
    window.desktopAPI.openExternal(clean);
    return true;
  }
  window.open(clean, '_blank', 'noopener,noreferrer');
  return true;
}

export function validateGeminiBaseUrl(rawUrl) {
  const cleaned = String(rawUrl || DEFAULT_GEMINI_ORIGIN).trim().replace(/\/+$/, '');
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error('Некорректный формат Endpoint URL.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Учётные данные в URL запрещены.');
  }
  const host = parsed.hostname.toLowerCase();
  const isOfficial = parsed.protocol === 'https:' && host === 'generativelanguage.googleapis.com';
  const isLocal =
    (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
    ALLOWED_GEMINI_HOSTS.has(host) &&
    host !== 'generativelanguage.googleapis.com';

  if (!isOfficial && !isLocal) {
    throw new Error(
      'Разрешены только https://generativelanguage.googleapis.com или локальный прокси (localhost / 127.0.0.1).'
    );
  }
  return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
}

const DEFAULT_GEMINI_ORIGIN = 'https://generativelanguage.googleapis.com';
const ALLOWED_GEMINI_HOSTS = new Set([
  'generativelanguage.googleapis.com',
  'localhost',
  '127.0.0.1',
  '[::1]',
  '::1',
]);

export function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateGeminiBaseUrl(rawUrl?: string): string {
  const cleaned = String(rawUrl || DEFAULT_GEMINI_ORIGIN).trim().replace(/\/+$/, '');
  let parsed: URL;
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

export function isLoopbackEndpoint(rawUrl?: string): boolean {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.username || u.password) return false;
    const h = u.hostname.toLowerCase();
    return (
      (u.protocol === 'http:' || u.protocol === 'https:') &&
      (h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]')
    );
  } catch {
    return false;
  }
}

const DEFAULT_BASE_URL = 'https://generativelanguage.googleapis.com';
const DEFAULT_MODEL = 'gemini-3.8-flash';

const ALLOWED_REMOTE_HOSTS = new Set(['generativelanguage.googleapis.com']);
const ALLOWED_LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

/**
 * Validates Gemini API base URL to prevent SSRF and API key exfiltration.
 * Allows official Google Gemini endpoint (HTTPS) and optional local loopback proxies.
 */
function normalizeBaseUrl(rawUrl, options = {}) {
  const { allowLocalProxy = true, extraAllowedOrigin = '' } = options;
  const cleaned = String(rawUrl || DEFAULT_BASE_URL).trim().replace(/\/+$/, '');

  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    const err = new Error('Некорректный формат базового URL.');
    err.status = 400;
    throw err;
  }

  if (parsed.username || parsed.password) {
    const err = new Error('Учётные данные в URL запрещены.');
    err.status = 400;
    throw err;
  }

  const host = parsed.hostname.toLowerCase();
  const isOfficial = parsed.protocol === 'https:' && ALLOWED_REMOTE_HOSTS.has(host);
  const isLocal =
    allowLocalProxy &&
    (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
    ALLOWED_LOCAL_HOSTS.has(host);

  let isEnvAllowed = false;
  if (extraAllowedOrigin) {
    try {
      const envUrl = new URL(extraAllowedOrigin.trim().replace(/\/+$/, ''));
      isEnvAllowed = envUrl.origin === parsed.origin;
    } catch {
      isEnvAllowed = false;
    }
  }

  if (!isOfficial && !isLocal && !isEnvAllowed) {
    const err = new Error(
      'Запрещённый Endpoint URL. Разрешены только https://generativelanguage.googleapis.com или локальный прокси (localhost / 127.0.0.1).'
    );
    err.status = 403;
    throw err;
  }

  return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
}

async function listGeminiModels({ apiKey, baseUrl, allowLocalProxy = true, extraAllowedOrigin = '' }) {
  const key = String(apiKey || '').trim();
  if (!key) {
    const err = new Error('API ключ Google Gemini не указан.');
    err.status = 400;
    throw err;
  }
  const origin = normalizeBaseUrl(baseUrl, { allowLocalProxy, extraAllowedOrigin });
  const resp = await fetch(`${origin}/v1beta/models`, {
    method: 'GET',
    headers: { 'x-goog-api-key': key },
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const err = new Error(data?.error?.message || `Ошибка Gemini API (HTTP ${resp.status})`);
    err.status = resp.status;
    throw err;
  }
  const models = (data.models || [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent')
    )
    .map((m) => ({
      id: String(m.name || '').replace(/^models\//, ''),
      displayName: m.displayName || m.name,
      description: m.description || '',
    }));
  return { models };
}

async function generateGeminiContent({
  apiKey,
  baseUrl,
  model,
  systemInstruction,
  contents,
  generationConfig,
  allowLocalProxy = true,
  extraAllowedOrigin = '',
}) {
  const key = String(apiKey || '').trim();
  if (!key) {
    const err = new Error('API ключ Google Gemini не указан.');
    err.status = 400;
    throw err;
  }
  if (!Array.isArray(contents) || contents.length === 0) {
    const err = new Error('Отсутствует текст запроса (contents).');
    err.status = 400;
    throw err;
  }
  const origin = normalizeBaseUrl(baseUrl, { allowLocalProxy, extraAllowedOrigin });
  const modelId = String(model || DEFAULT_MODEL)
    .trim()
    .replace(/^models\//, '');
  const endpoint = `${origin}/v1beta/models/${encodeURIComponent(modelId)}:generateContent`;

  const payload = { contents };
  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: String(systemInstruction) }] };
  }
  if (
    generationConfig &&
    typeof generationConfig === 'object' &&
    Object.keys(generationConfig).length > 0
  ) {
    payload.generationConfig = generationConfig;
  }

  const started = Date.now();
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key,
    },
    body: JSON.stringify(payload),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const err = new Error(data?.error?.message || `Ошибка Gemini API (HTTP ${resp.status})`);
    err.status = resp.status;
    throw err;
  }
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.map((p) => p.text || '').join('');
  return {
    text,
    model: modelId,
    latencyMs: Date.now() - started,
    usage: data.usageMetadata || null,
  };
}

module.exports = {
  DEFAULT_BASE_URL,
  DEFAULT_MODEL,
  normalizeBaseUrl,
  listGeminiModels,
  generateGeminiContent,
};

import { incrementSessionNetworkCount } from './config';
import { validateGeminiBaseUrl } from '../safeUrl';

export async function fetchAvailableGeminiModels(settings) {
  if (!settings?.cloudEnabled) {
    throw new Error('Включён локальный автономный режим. Разрешите запросы к Gemini в настройках «Сеть и ИИ».');
  }
  const apiKey = (settings.apiKey || '').trim();
  const baseUrl = validateGeminiBaseUrl(settings.baseUrl);
  const isFileMode = typeof window !== 'undefined' && window.location?.protocol === 'file:';

  incrementSessionNetworkCount();

  if (window.desktopAPI?.isElectron) {
    const data = await window.desktopAPI.geminiModels({ apiKey, baseUrl });
    return data.models || [];
  }

  if (!isFileMode) {
    try {
      const resp = await fetch('/api/gemini/models', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ml-allow-network': '1',
          ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
        },
        body: JSON.stringify({ baseUrl }),
      });
      if (resp.status !== 404) {
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
        return data.models || [];
      }
    } catch (err) {
      if (!/Failed to fetch|NetworkError/i.test(err.message)) {
        throw err;
      }
    }
  }

  if (!apiKey) throw new Error('Введите API ключ Google Gemini.');
  const resp = await fetch(`${baseUrl}/v1beta/models`, {
    method: 'GET',
    headers: { 'x-goog-api-key': apiKey },
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
  return (data.models || [])
    .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
    .map((m) => ({
      id: String(m.name || '').replace(/^models\//, ''),
      displayName: m.displayName || m.name,
      description: m.description || '',
    }));
}

export async function callGeminiCloud({ settings, messages, systemInstruction, generationConfig }) {
  if (!settings?.cloudEnabled) {
    throw new Error('Включён локальный автономный режим. Разрешите запросы к Gemini в настройках «Сеть и ИИ».');
  }
  const apiKey = (settings.apiKey || '').trim();
  const baseUrl = validateGeminiBaseUrl(settings.baseUrl);
  const model = (settings.model || 'gemini-3.8-flash').trim();
  const isFileMode = typeof window !== 'undefined' && window.location?.protocol === 'file:';

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  incrementSessionNetworkCount();

  if (window.desktopAPI?.isElectron) {
    return await window.desktopAPI.geminiChat({
      apiKey,
      baseUrl,
      model,
      systemInstruction,
      contents,
      generationConfig,
    });
  }

  if (!isFileMode) {
    try {
      const resp = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ml-allow-network': '1',
          ...(apiKey ? { 'x-gemini-api-key': apiKey } : {}),
        },
        body: JSON.stringify({ model, baseUrl, systemInstruction, contents, generationConfig }),
      });
      if (resp.status !== 404) {
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(data.error || `Ошибка HTTP ${resp.status}`);
        return data;
      }
    } catch (err) {
      if (!/Failed to fetch|NetworkError/i.test(err.message)) {
        throw err;
      }
    }
  }

  if (!apiKey) throw new Error('Не указан ключ Google Gemini API.');
  const endpoint = `${baseUrl}/v1beta/models/${encodeURIComponent(model.replace(/^models\//, ''))}:generateContent`;
  const payload = { contents };
  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }
  if (generationConfig) payload.generationConfig = generationConfig;

  const started = Date.now();
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data?.error?.message || `Ошибка Gemini API (HTTP ${resp.status})`);
  const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  return { text, model, latencyMs: Date.now() - started, usage: data.usageMetadata || null };
}

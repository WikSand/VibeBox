const DEFAULT_TTS_ENDPOINT = 'http://127.0.0.1:8880/v1/audio/speech';
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

function validateLoopbackTtsUrl(rawUrl) {
  const cleaned = String(rawUrl || DEFAULT_TTS_ENDPOINT).trim();
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error('Некорректный URL для Kokoro TTS.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Учётные данные в URL запрещены.');
  }
  const h = parsed.hostname.toLowerCase();
  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !LOOPBACK_HOSTS.has(h)) {
    throw new Error('Разрешены только локальные адреса Kokoro TTS (127.0.0.1 / localhost).');
  }
  return parsed;
}

async function checkKokoroHealth(endpoint, timeoutMs = 2500) {
  try {
    const u = validateLoopbackTtsUrl(endpoint);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await fetch(`${u.origin}/health`, { signal: ac.signal });
      if (r.ok) {
        const data = await r.json().catch(() => ({}));
        return { ok: true, engine: data.engine || 'kokoro', origin: u.origin };
      }
      const r2 = await fetch(`${u.origin}/v1/audio/voices`, { signal: ac.signal });
      if (r2.ok) {
        return { ok: true, engine: 'kokoro-fastapi', origin: u.origin };
      }
      return { ok: false, error: `HTTP ${r.status}` };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { ok: false, error: 'Сервер Kokoro не запущен (start-kokoro-tts.bat).' };
  }
}

async function synthesizeKokoroSpeech({
  text,
  voice = 'am_adam',
  speed = 1.0,
  endpoint,
  timeoutMs = 15000,
}) {
  const u = validateLoopbackTtsUrl(endpoint);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const resp = await fetch(u.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'kokoro',
        input: String(text || '').slice(0, 1000),
        voice: String(voice || 'am_adam'),
        speed: Math.max(0.55, Math.min(1.5, Number(speed) || 1.0)),
        response_format: 'wav',
      }),
      signal: ac.signal,
    });
    if (!resp.ok) {
      const msg = await resp.text().catch(() => '');
      return {
        ok: false,
        status: resp.status,
        error: msg || `Kokoro HTTP ${resp.status}`,
      };
    }
    const buffer = Buffer.from(await resp.arrayBuffer());
    const mimeType = resp.headers.get('content-type') || 'audio/wav';
    return { ok: true, status: 200, buffer, mimeType };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: err?.message || 'Не удалось связаться с Kokoro TTS.',
    };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  DEFAULT_TTS_ENDPOINT,
  validateLoopbackTtsUrl,
  checkKokoroHealth,
  synthesizeKokoroSpeech,
};

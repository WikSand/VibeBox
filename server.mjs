import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { DEFAULT_BASE_URL, listGeminiModels, generateGeminiContent } = require('./shared/geminiApi.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // ignore malformed .env
  }
}

loadEnvFile();

const app = express();
app.use(express.json({ limit: '2mb' }));

app.use((_req, res, next) => {
  res.removeHeader('X-Frame-Options');
  next();
});

function resolveServerGeminiParams(req) {
  const headerKey = String(req.header('x-gemini-api-key') || '').trim();
  const usingEnvKey = !headerKey && Boolean(process.env.GEMINI_API_KEY);
  const apiKey = headerKey || String(process.env.GEMINI_API_KEY || '').trim();
  const envBaseUrl = String(process.env.GEMINI_BASE_URL || '').trim();

  // Never allow a client request to redirect the server's .env API key to another URL
  const baseUrl = usingEnvKey
    ? envBaseUrl || DEFAULT_BASE_URL
    : req.body?.baseUrl || DEFAULT_BASE_URL;

  return {
    apiKey,
    baseUrl,
    allowLocalProxy: !usingEnvKey,
    extraAllowedOrigin: envBaseUrl,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasEnvKey: Boolean(process.env.GEMINI_API_KEY),
    runtime: 'node-proxy',
  });
});

app.post('/api/gemini/models', async (req, res) => {
  try {
    if (req.header('x-ml-allow-network') !== '1') {
      return res.status(403).json({ error: 'Сетевые запросы заблокированы автономным режимом.' });
    }
    const { apiKey, baseUrl, allowLocalProxy, extraAllowedOrigin } = resolveServerGeminiParams(req);
    const data = await listGeminiModels({ apiKey, baseUrl, allowLocalProxy, extraAllowedOrigin });
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err?.message || 'Ошибка соединения с Gemini API.' });
  }
});

app.post('/api/gemini/chat', async (req, res) => {
  try {
    if (req.header('x-ml-allow-network') !== '1') {
      return res.status(403).json({ error: 'Сетевые запросы заблокированы автономным режимом.' });
    }
    const { apiKey, baseUrl, allowLocalProxy, extraAllowedOrigin } = resolveServerGeminiParams(req);
    const { model, systemInstruction, contents, generationConfig } = req.body || {};
    const data = await generateGeminiContent({
      apiKey,
      baseUrl,
      model,
      systemInstruction,
      contents,
      generationConfig,
      allowLocalProxy,
      extraAllowedOrigin,
    });
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ error: err?.message || 'Ошибка при запросе к Gemini API.' });
  }
});

function validateLoopbackTts(rawUrl) {
  const parsed = new URL(String(rawUrl || 'http://127.0.0.1:8880/v1/audio/speech').trim());
  const h = parsed.hostname.toLowerCase();
  if (
    (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
    (h !== '127.0.0.1' && h !== 'localhost' && h !== '::1' && h !== '[::1]')
  ) {
    throw new Error('Разрешены только локальные адреса Kokoro TTS (127.0.0.1 / localhost).');
  }
  return parsed;
}

app.post('/api/tts/health', async (req, res) => {
  try {
    const u = validateLoopbackTts(req.body?.endpoint);
    const r = await fetch(`${u.origin}/health`);
    if (r.ok) {
      const data = await r.json().catch(() => ({}));
      return res.json({ ok: true, engine: data.engine || 'kokoro', origin: u.origin });
    }
    const r2 = await fetch(`${u.origin}/v1/audio/voices`);
    if (r2.ok) return res.json({ ok: true, engine: 'kokoro-fastapi', origin: u.origin });
    res.json({ ok: false, error: `HTTP ${r.status}` });
  } catch {
    res.json({ ok: false, error: 'Сервер Kokoro не запущен (start-kokoro-tts.bat).' });
  }
});

app.post('/api/tts/speak', async (req, res) => {
  try {
    const { text, voice = 'am_adam', speed = 1.0, endpoint } = req.body || {};
    const u = validateLoopbackTts(endpoint);
    const upstream = await fetch(u.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'kokoro',
        input: String(text || '').slice(0, 1000),
        voice: String(voice || 'am_adam'),
        speed: Math.max(0.55, Math.min(1.5, Number(speed) || 1.0)),
        response_format: 'wav',
      }),
    });
    if (!upstream.ok) {
      const txt = await upstream.text().catch(() => '');
      return res.status(upstream.status).json({ error: txt || `Kokoro HTTP ${upstream.status}` });
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/wav');
    res.send(buf);
  } catch (err) {
    res.status(502).json({ error: err?.message || 'Сервер Kokoro недоступен.' });
  }
});

if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      setHeaders(res, filePath) {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store');
        }
      },
    })
  );
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, HOST, () => {
  console.log(`MarkupLab AI server listening on http://${HOST}:${PORT}`);
});

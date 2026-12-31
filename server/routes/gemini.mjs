import express from 'express';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { DEFAULT_BASE_URL, listGeminiModels, generateGeminiContent } = require('../../shared/geminiApi.cjs');
const { version: APP_VERSION } = require('../../package.json');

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

export function createGeminiRouter() {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      hasEnvKey: Boolean(process.env.GEMINI_API_KEY),
      runtime: 'node-proxy',
      version: APP_VERSION,
    });
  });

  router.post('/gemini/models', async (req, res) => {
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

  router.post('/gemini/chat', async (req, res) => {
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

  return router;
}

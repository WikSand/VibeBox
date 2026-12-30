import express from 'express';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { checkKokoroHealth, synthesizeKokoroSpeech } = require('../../shared/ttsApi.cjs');

export function createTtsRouter() {
  const router = express.Router();

  router.post('/tts/health', async (req, res) => {
    const result = await checkKokoroHealth(req.body?.endpoint, 2500);
    res.json(result);
  });

  router.post('/tts/speak', async (req, res) => {
    try {
      const { text, voice = 'am_adam', speed = 1.0, endpoint } = req.body || {};
      const result = await synthesizeKokoroSpeech({
        text,
        voice,
        speed,
        endpoint,
        timeoutMs: 15000,
      });
      if (!result.ok) {
        return res.status(result.status || 502).json({ error: result.error });
      }
      res.setHeader('Content-Type', result.mimeType || 'audio/wav');
      res.send(result.buffer);
    } catch (err) {
      res.status(502).json({ error: err?.message || 'Сервер Kokoro недоступен.' });
    }
  });

  return router;
}

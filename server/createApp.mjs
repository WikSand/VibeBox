import express from 'express';
import fs from 'fs';
import path from 'path';
import { createGeminiRouter } from './routes/gemini.mjs';
import { createTtsRouter } from './routes/tts.mjs';

export function createApp({ distDir } = {}) {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.use((_req, res, next) => {
    res.removeHeader('X-Frame-Options');
    next();
  });

  app.use('/api', createGeminiRouter());
  app.use('/api', createTtsRouter());

  if (distDir && fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-store');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

import fs from 'fs';
import path from 'path';
import { describe, it, expect, afterEach } from 'vitest';
import type { Server } from 'http';
import { createApp } from '../../server/createApp.mjs';

const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8')) as {
  version: string;
};

let activeServer: Server | null = null;

async function startTestServer() {
  const app = createApp();
  await new Promise<void>((resolve) => {
    activeServer = app.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = activeServer!.address();
  if (!addr || typeof addr === 'string') throw new Error('Unexpected address');
  return `http://127.0.0.1:${addr.port}`;
}

afterEach(async () => {
  if (activeServer) {
    await new Promise<void>((resolve) => activeServer!.close(() => resolve()));
    activeServer = null;
  }
});

describe('server/createApp HTTP endpoints', () => {
  it('GET /api/health returns node-proxy status', async () => {
    const base = await startTestServer();
    const res = await fetch(`${base}/api/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; runtime: string; version?: string };
    expect(body.ok).toBe(true);
    expect(body.runtime).toBe('node-proxy');
    expect(body.version).toBe(pkg.version);
  });

  it('POST /api/gemini/chat rejects requests without x-ml-allow-network header', async () => {
    const base = await startTestServer();
    const res = await fetch(`${base}/api/gemini/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] }),
    });
    expect(res.status).toBe(403);
  });

  it('POST /api/gemini/models rejects requests without x-ml-allow-network header', async () => {
    const base = await startTestServer();
    const res = await fetch(`${base}/api/gemini/models`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(403);
  });
});

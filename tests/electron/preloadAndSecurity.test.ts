import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { describe, it, expect } from 'vitest';

const require = createRequire(import.meta.url);
const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');
const { isAllowedRendererUrl } = require('../../electron/firewall.cjs');
const { createZipBuffer, readZipEntries } = require('../../electron/zipSafe.cjs');
const {
  isProtectedSourceTop,
  validateDownloadUrl,
  resolveRemoteAssetUrl,
  selectPreferredExeAsset,
} = require('../../shared/updaterUtils.cjs');

describe('electron/preload & security regressions', () => {
  it('preload.cjs avoids relative require() for sandbox compatibility and matches shared IPC_CHANNELS', () => {
    const preloadSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'electron/preload.cjs'),
      'utf-8'
    );
    expect(preloadSrc).not.toMatch(/require\(['"]\.\.?\//);

    for (const [key, channel] of Object.entries(IPC_CHANNELS as Record<string, string>)) {
      expect(preloadSrc).toContain(`${key}: '${channel}'`);
      expect(preloadSrc).toContain(`IPC_CHANNELS.${key}`);
    }
  });

  it('firewall blocks URL userinfo bypasses and external origins while allowing loopback + IPv6', () => {
    expect(isAllowedRendererUrl('file:///D:/dist/index.html')).toBe(true);
    expect(isAllowedRendererUrl('http://127.0.0.1:8880/v1/audio/speech')).toBe(true);
    expect(isAllowedRendererUrl('http://127.0.0.1/health')).toBe(true);
    expect(isAllowedRendererUrl('http://[::1]:8880/health')).toBe(true);
    expect(isAllowedRendererUrl('ws://localhost:5173/vite')).toBe(true);

    // Userinfo bypass attempts
    expect(isAllowedRendererUrl('http://localhost:pass@evil.com/steal')).toBe(false);
    expect(isAllowedRendererUrl('ws://127.0.0.1:8880@evil.com/ws')).toBe(false);
    expect(isAllowedRendererUrl('https://user@127.0.0.1:8880/')).toBe(false);
    expect(isAllowedRendererUrl('https://evil.com/api')).toBe(false);
  });

  it('zipSafe enforces actual uncompressed byte limits even when ZIP header uncompSize is spoofed to 0', () => {
    const bigBuf = Buffer.alloc(6000, 65); // 6 KB compressible data
    const zip = createZipBuffer([{ name: 'payload.txt', data: bigBuf }]);

    // Corrupt Central Directory header uncompSize (offset +24) to 0
    const cdSig = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    const cdIdx = zip.indexOf(cdSig);
    expect(cdIdx).toBeGreaterThan(-1);
    zip.writeUInt32LE(0, cdIdx + 24);

    expect(() =>
      readZipEntries(zip, { maxFileSize: 64 * 1024, maxTotalSize: 2048 })
    ).toThrow(/максимальный общий размер/i);
  });

  it('zipSafe createZipBuffer writes exact EOCD count when unsafe paths are skipped', () => {
    const zip = createZipBuffer([
      { name: '../evil.txt', data: Buffer.from('bad') },
      { name: 'safe/good.txt', data: Buffer.from('ok') },
    ]);
    const entries = readZipEntries(zip);
    expect(entries.length).toBe(1);
    expect(entries[0].name).toBe('safe/good.txt');
    expect(entries[0].data.toString('utf8')).toBe('ok');
  });

  it('updaterUtils resolves relative patch/installer URLs, prefers Setup .exe, and blocks case bypasses', () => {
    expect(
      resolveRemoteAssetUrl('./markuplab-patch-v2.4.0.zip', 'https://example.com/releases/update.json')
    ).toBe('https://example.com/releases/markuplab-patch-v2.4.0.zip');

    expect(() => validateDownloadUrl('./markuplab-patch-v2.4.0.zip')).toThrow();
    expect(() => validateDownloadUrl('http://example.com/patch.zip')).toThrow();
    expect(validateDownloadUrl('http://127.0.0.1:4173/patch.zip')).toBe(
      'http://127.0.0.1:4173/patch.zip'
    );

    const exe = selectPreferredExeAsset([
      { name: 'MarkupLab AI 2.4.0.exe' },
      { name: 'MarkupLab AI Setup 2.4.0.exe' },
    ]);
    expect(exe?.name).toBe('MarkupLab AI Setup 2.4.0.exe');

    expect(isProtectedSourceTop('.ENV')).toBe(true);
    expect(isProtectedSourceTop('.Git/config')).toBe(true);
    expect(isProtectedSourceTop('Node_Modules/pkg/index.js')).toBe(true);
    expect(isProtectedSourceTop('src/app/App.tsx')).toBe(false);
  });

  it('package.json and package-lock.json share the same release version', () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as { version: string };
    const lock = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'package-lock.json'), 'utf-8')
    ) as { version: string; packages?: Record<string, { version?: string }> };

    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(lock.version).toBe(pkg.version);
    expect(lock.packages?.['']?.version).toBe(pkg.version);
  });
});

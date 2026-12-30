import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { DEFAULT_TTS_ENDPOINT, validateLoopbackTtsUrl } = require('../../shared/ttsApi.cjs');

describe('shared/ttsApi validateLoopbackTtsUrl', () => {
  it('accepts default loopback endpoint and localhost variants', () => {
    expect(validateLoopbackTtsUrl(DEFAULT_TTS_ENDPOINT).hostname).toBe('127.0.0.1');
    expect(validateLoopbackTtsUrl('http://localhost:8880/v1/audio/speech').hostname).toBe('localhost');
    expect(validateLoopbackTtsUrl('http://[::1]:8880/v1/audio/speech').hostname).toBe('[::1]');
  });

  it('rejects external hosts and credentialed URLs', () => {
    expect(() => validateLoopbackTtsUrl('https://evil.example.com/tts')).toThrow();
    expect(() => validateLoopbackTtsUrl('http://192.168.1.5:8880/tts')).toThrow();
    expect(() => validateLoopbackTtsUrl('http://user:pass@127.0.0.1:8880/tts')).toThrow();
    expect(() => validateLoopbackTtsUrl('file:///etc/passwd')).toThrow();
  });
});

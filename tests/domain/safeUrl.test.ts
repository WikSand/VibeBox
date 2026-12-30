import { describe, it, expect } from 'vitest';
import { isLoopbackEndpoint, isSafeHttpUrl, validateGeminiBaseUrl } from '@/domain/safeUrl';

describe('domain/safeUrl', () => {
  it('validates safe HTTP/HTTPS URLs and rejects javascript:/file:', () => {
    expect(isSafeHttpUrl('https://developer.mozilla.org')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:3000')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('file:///C:/test.html')).toBe(false);
  });

  it('enforces official Gemini origin or local proxy for Gemini base URL', () => {
    expect(validateGeminiBaseUrl('')).toBe('https://generativelanguage.googleapis.com');
    expect(validateGeminiBaseUrl('http://127.0.0.1:4000/')).toBe('http://127.0.0.1:4000');
    expect(() => validateGeminiBaseUrl('https://evil.example.com')).toThrow();
    expect(() =>
      validateGeminiBaseUrl('https://user:pass@generativelanguage.googleapis.com')
    ).toThrow();
  });

  it('detects loopback TTS endpoints strictly', () => {
    expect(isLoopbackEndpoint('http://127.0.0.1:8880/v1/audio/speech')).toBe(true);
    expect(isLoopbackEndpoint('http://localhost:8880/v1/audio/speech')).toBe(true);
    expect(isLoopbackEndpoint('https://remote.example.com/tts')).toBe(false);
    expect(isLoopbackEndpoint('http://user:pass@127.0.0.1:8880')).toBe(false);
  });
});

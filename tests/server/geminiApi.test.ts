import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { DEFAULT_BASE_URL, normalizeBaseUrl } = require('../../shared/geminiApi.cjs');

describe('shared/geminiApi normalizeBaseUrl', () => {
  it('allows official Gemini HTTPS endpoint', () => {
    expect(normalizeBaseUrl(DEFAULT_BASE_URL)).toBe('https://generativelanguage.googleapis.com');
    expect(normalizeBaseUrl('https://generativelanguage.googleapis.com/')).toBe(
      'https://generativelanguage.googleapis.com'
    );
  });

  it('allows local proxy when allowLocalProxy is true, rejects when false', () => {
    expect(normalizeBaseUrl('http://127.0.0.1:4000', { allowLocalProxy: true })).toBe(
      'http://127.0.0.1:4000'
    );
    expect(() => normalizeBaseUrl('http://127.0.0.1:4000', { allowLocalProxy: false })).toThrow();
  });

  it('rejects arbitrary external hosts and credentials in URL', () => {
    expect(() => normalizeBaseUrl('https://attacker.example.com')).toThrow();
    expect(() => normalizeBaseUrl('http://generativelanguage.googleapis.com')).toThrow();
    expect(() =>
      normalizeBaseUrl('https://user:pass@generativelanguage.googleapis.com')
    ).toThrow();
  });
});

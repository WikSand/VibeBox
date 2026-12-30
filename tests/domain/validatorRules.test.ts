import { describe, it, expect } from 'vitest';
import {
  escapeScriptClose,
  escapeStyleClose,
  isSafeRegexPattern,
  serializeChecksForSandbox,
  stripCssComments,
  stripHtmlComments,
  stripJsComments,
} from '@/domain/validatorRules';

describe('domain/validatorRules', () => {
  it('strips comments from HTML, CSS, and JS while preserving URLs', () => {
    expect(stripHtmlComments('<!-- secret --><h1>Hi</h1>')).toBe('<h1>Hi</h1>');
    expect(stripCssComments('/* note */ body { color: red; }')).toBe(' body { color: red; }');
    expect(stripJsComments('const u = "https://a.com"; // comment\nlet x = 1;')).toContain(
      'https://a.com'
    );
    expect(stripJsComments('const x = 1; // drop me')).toBe('const x = 1; ');
  });

  it('rejects ReDoS patterns with nested quantifiers', () => {
    expect(isSafeRegexPattern('\\bdisplay\\s*:\\s*flex')).toBe(true);
    expect(isSafeRegexPattern('(a+)+')).toBe(false);
    expect(isSafeRegexPattern('(a|aa)+')).toBe(false);
    expect(isSafeRegexPattern('')).toBe(false);
  });

  it('escapes closing script/style tags and serializes custom functions safely', () => {
    expect(escapeStyleClose('body{} </style><script>')).toContain('<\\/style>');
    expect(escapeScriptClose('</script><!--')).toBe('<\\/script><\\!--');
    const serialized = serializeChecksForSandbox([
      { id: '1', label: 'Custom', test: () => true },
      { id: '2', label: 'Unsafe', type: 'codeRegex', pattern: '(a+)+' },
    ]);
    expect(serialized[0].testFnSource).toContain('true');
    expect(serialized[1].pattern).toBeUndefined();
  });
});

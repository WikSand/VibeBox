import type { LessonCheck } from '@/types';

export function stripHtmlComments(html: string = ''): string {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

export function stripCssComments(css: string = ''): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

export function stripJsComments(js: string = ''): string {
  let out = '';
  let i = 0;
  let quote: string | null = null;

  while (i < js.length) {
    const ch = js[i];
    const next = js[i + 1];

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < js.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      const end = js.indexOf('*/', i + 2);
      if (end === -1) break;
      i = end + 2;
      continue;
    }

    if (ch === '/' && next === '/') {
      const nl = js.indexOf('\n', i + 2);
      if (nl === -1) break;
      i = nl;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

function isQuantifierChar(ch: string): boolean {
  return ch === '+' || ch === '*' || ch === '?' || ch === '{';
}

/**
 * ReDoS guard for untrusted string regex patterns (e.g. imported JSON courses).
 * Tracks group nesting instead of naive [^)]* scans so valid patterns like `(\w+)\s*=`
 * pass while catastrophic nested quantifiers like `(a+)+`, `(a+b)+`, `((a+))+`, `(a|aa)+` fail.
 */
export function isSafeRegexPattern(pattern: unknown): pattern is string {
  if (typeof pattern !== 'string' || pattern.length === 0 || pattern.length > 300) {
    return false;
  }

  const stack: Array<{ hasQuantifier: boolean; hasAlternation: boolean }> = [];
  let inCharClass = false;

  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }
    if (inCharClass) {
      if (ch === ']') inCharClass = false;
      continue;
    }
    if (ch === '[') {
      inCharClass = true;
      continue;
    }
    if (ch === '(') {
      stack.push({ hasQuantifier: false, hasAlternation: false });
      continue;
    }
    if (ch === '|') {
      if (stack.length > 0) stack[stack.length - 1].hasAlternation = true;
      continue;
    }
    if (ch === ')') {
      const group = stack.pop();
      if (!group) continue;
      let nextIdx = i + 1;
      while (nextIdx < pattern.length && pattern[nextIdx] === ' ') nextIdx++;
      const nextCh = pattern[nextIdx] || '';
      const groupQuantified = nextCh === '+' || nextCh === '*' || nextCh === '{';
      if (groupQuantified && (group.hasQuantifier || group.hasAlternation)) {
        return false;
      }
      if (stack.length > 0 && (group.hasQuantifier || isQuantifierChar(nextCh))) {
        stack[stack.length - 1].hasQuantifier = true;
      }
      continue;
    }
    if (isQuantifierChar(ch) && stack.length > 0) {
      stack[stack.length - 1].hasQuantifier = true;
    }
  }

  return true;
}

export function compileCheckRegex(
  check: Pick<LessonCheck, 'regex' | 'pattern' | 'flags'>
): RegExp | null {
  if (check.regex instanceof RegExp) return check.regex;
  if (typeof check.pattern === 'string' && isSafeRegexPattern(check.pattern)) {
    try {
      const rawFlags = check.flags !== undefined ? String(check.flags) : 'i';
      const safeFlags = rawFlags.replace(/[^gimsuy]/g, '');
      return new RegExp(check.pattern, safeFlags);
    } catch {
      return null;
    }
  }
  return null;
}

export function escapeStyleClose(css: string = ''): string {
  return String(css || '').replace(/<\/style(?=[\s/>]|$)/gi, '<\\/style');
}

export function escapeScriptClose(str: string = ''): string {
  return String(str || '')
    .replace(/<\/script(?=[\s/>]|$)/gi, '<\\/script')
    .replace(/<!--/g, '<\\!--');
}

export interface SerializedCheck {
  id: string;
  label: string;
  type: string;
  hint: string;
  selector?: string;
  min?: number;
  minLen?: number;
  attr?: string;
  nonEmpty?: boolean;
  equals?: string | number | boolean;
  includes?: string;
  prop?: string;
  color?: string;
  oneOf?: Array<string | number>;
  minPx?: number;
  maxPx?: number;
  notValue?: string | number;
  notDefault?: string | string[];
  includeComments?: boolean;
  pattern?: string;
  flags?: string;
  trustedRegex?: boolean;
  testFnSource?: string;
}

export function serializeChecksForSandbox(checks: LessonCheck[] = []): SerializedCheck[] {
  return checks.map((c) => {
    const out: SerializedCheck = {
      id: c.id,
      label: c.label,
      type: c.type || 'exists',
      hint: c.hint || '',
    };
    if (c.selector !== undefined) out.selector = c.selector;
    if (c.min !== undefined) out.min = c.min;
    if (c.minLen !== undefined) out.minLen = c.minLen;
    if (c.attr !== undefined) out.attr = c.attr;
    if (c.nonEmpty !== undefined) out.nonEmpty = Boolean(c.nonEmpty);
    if (c.equals !== undefined) out.equals = c.equals;
    if (c.includes !== undefined) out.includes = c.includes;
    if (c.prop !== undefined) out.prop = c.prop;
    if (c.color !== undefined) out.color = c.color;
    if (c.oneOf !== undefined) out.oneOf = c.oneOf;
    if (c.minPx !== undefined) out.minPx = c.minPx;
    if (c.maxPx !== undefined) out.maxPx = c.maxPx;
    if (c.notValue !== undefined) out.notValue = c.notValue;
    if (c.notDefault !== undefined) out.notDefault = c.notDefault;
    if (c.includeComments !== undefined) out.includeComments = Boolean(c.includeComments);

    if (c.regex instanceof RegExp) {
      out.pattern = c.regex.source;
      out.flags = c.regex.flags;
      out.trustedRegex = true;
    } else if (typeof c.pattern === 'string' && isSafeRegexPattern(c.pattern)) {
      const rawFlags = c.flags !== undefined ? String(c.flags) : 'i';
      out.pattern = c.pattern;
      out.flags = rawFlags.replace(/[^gimsuy]/g, '');
      out.trustedRegex = false;
    }

    if (typeof c.test === 'function') {
      out.testFnSource = c.test.toString();
    }
    return out;
  });
}

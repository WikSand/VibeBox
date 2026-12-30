import type { LessonCheck } from '@/types';

export function stripHtmlComments(html: string = ''): string {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

export function stripCssComments(css: string = ''): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

export function stripJsComments(js: string = ''): string {
  return js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

/**
 * Basic ReDoS guard for untrusted string regex patterns (e.g. imported JSON courses).
 */
export function isSafeRegexPattern(pattern: unknown): pattern is string {
  if (typeof pattern !== 'string' || pattern.length === 0 || pattern.length > 300) {
    return false;
  }
  // Reject obvious nested quantifiers like (a+)+, ([a-z]*)*, (.+){2,}, (a|aa)+
  if (/\([^)]*[+*?}]\)[^)]*[+*{]/.test(pattern)) return false;
  if (/\([^)]*\|[^)]*\)[+*{]/.test(pattern)) return false;
  return true;
}

export function compileCheckRegex(check: Pick<LessonCheck, 'regex' | 'pattern' | 'flags'>): RegExp | null {
  if (check.regex instanceof RegExp) return check.regex;
  if (typeof check.pattern === 'string' && isSafeRegexPattern(check.pattern)) {
    try {
      const safeFlags = String(check.flags || 'i').replace(/[^gimsuy]/g, '');
      return new RegExp(check.pattern, safeFlags);
    } catch {
      return null;
    }
  }
  return null;
}

export function escapeStyleClose(css: string = ''): string {
  return String(css || '').replace(/<\/style>/gi, '<\\/style>');
}

export function escapeScriptClose(str: string = ''): string {
  return String(str || '')
    .replace(/<\/script>/gi, '<\\/script>')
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
      out.pattern = c.pattern;
      out.flags = String(c.flags || 'i').replace(/[^gimsuy]/g, '');
      out.trustedRegex = false;
    }

    // Built-in lessons/drills define pure JS test functions; imported JSON never contains functions
    if (typeof c.test === 'function') {
      out.testFnSource = c.test.toString();
    }
    return out;
  });
}

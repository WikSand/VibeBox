/**
 * Automated HTML / CSS / JS / generic-code lesson & drill checker.
 * Evaluates declarative and built-in custom rules inside a strictly sandboxed
 * opaque-origin iframe (sandbox="allow-scripts", NO allow-same-origin) with
 * offline CSP, CSS/script breakout escaping, ReDoS guard, and execution timeout.
 */
export function stripHtmlComments(html = '') {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

export function stripCssComments(css = '') {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

export function stripJsComments(js = '') {
  return js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

/**
 * Basic ReDoS guard for untrusted string regex patterns (e.g. imported JSON courses).
 */
export function isSafeRegexPattern(pattern) {
  if (typeof pattern !== 'string' || pattern.length === 0 || pattern.length > 300) {
    return false;
  }
  // Reject obvious nested quantifiers like (a+)+, ([a-z]*)*, (.+){2,}, (a|aa)+
  if (/\([^)]*[+*?}]\)[^)]*[+*{]/.test(pattern)) return false;
  if (/\([^)]*\|[^)]*\)[+*{]/.test(pattern)) return false;
  return true;
}

function getRegex(check) {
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

function escapeStyleClose(css = '') {
  return String(css || '').replace(/<\/style>/gi, '<\\/style>');
}

function escapeScriptClose(str = '') {
  return String(str || '')
    .replace(/<\/script>/gi, '<\\/script>')
    .replace(/<!--/g, '<\\!--');
}

function serializeChecksForSandbox(checks = []) {
  return checks.map((c) => {
    const out = {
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

function buildSandboxedTestDoc({ html = '', css = '', js = '', code = '', checks = [], runId }) {
  const trimmed = (html || '').trim();
  const isFull = /^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed);

  const serializedChecks = serializeChecksForSandbox(checks);
  const hasCustomTests = serializedChecks.some((c) => Boolean(c.testFnSource));

  const scriptSrc = hasCustomTests ? "'unsafe-inline' 'unsafe-eval'" : "'unsafe-inline'";
  const offlineCsp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src ${scriptSrc}; img-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none';" />`;

  const safeCss = escapeStyleClose(css);
  const styleTag = `${offlineCsp}<style>${safeCss}</style>`;

  const consoleHook = `<script>(function(){
  try {
    var __t = window.localStorage;
    __t.setItem('__ml_probe__', '1');
    __t.removeItem('__ml_probe__');
  } catch (e) {
    try {
      var __mem = Object.create(null);
      var __shim = {
        getItem: function(k){ k = String(k); return Object.prototype.hasOwnProperty.call(__mem, k) ? __mem[k] : null; },
        setItem: function(k, v){ __mem[String(k)] = String(v); },
        removeItem: function(k){ delete __mem[String(k)]; },
        clear: function(){ __mem = Object.create(null); },
        key: function(i){ var ks = Object.keys(__mem); return i >= 0 && i < ks.length ? ks[i] : null; },
        get length(){ return Object.keys(__mem).length; }
      };
      Object.defineProperty(window, 'localStorage', { configurable: true, get: function(){ return __shim; } });
    } catch (e2) {}
  }
})();</script><script>
(function(){
  window.__mlLogs = [];
  function fmt(v){
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'object') { try { return JSON.stringify(v); } catch(e) { return String(v); } }
    return String(v);
  }
  ['log','info','warn'].forEach(function(lvl){
    console[lvl] = function(){
      window.__mlLogs.push(Array.prototype.map.call(arguments, fmt).join(' '));
    };
  });
})();
</script>`;

  const safeJs = escapeScriptClose(js);
  const jsTag = safeJs.trim()
    ? `<script>try {\n${safeJs}\n} catch(e) { window.__mlError = e && e.message ? e.message : String(e); }</script>`
    : '';

  const payload = escapeScriptClose(
    JSON.stringify({
      runId,
      checks: serializedChecks,
      html: html || '',
      css: css || '',
      js: js || '',
      code: code || '',
      cleanHtml: stripHtmlComments(html || ''),
      cleanCss: stripCssComments(css || ''),
      cleanJs: stripJsComments(js || ''),
    })
  );

  const runnerScript = `<script>
(function(){
  var DATA = ${payload};
  function normalizeColor(doc, value) {
    if (!value) return '';
    var probe = doc.createElement('span');
    probe.style.color = value;
    doc.body.appendChild(probe);
    var resolved = doc.defaultView.getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  }
  function getRegex(check) {
    if (typeof check.pattern === 'string' && check.pattern.length > 0) {
      try {
        return new RegExp(check.pattern, check.flags || 'i');
      } catch (e) {
        return null;
      }
    }
    return null;
  }
  function evalRule(check, ctx) {
    var doc = ctx.doc, win = ctx.win;
    try {
      if (check.testFnSource) {
        var fn = (new Function('return (' + check.testFnSource + ')'))();
        return Boolean(fn(ctx));
      }
      switch (check.type) {
        case 'exists':
          return Boolean(doc && doc.querySelector(check.selector));
        case 'count':
          return doc ? doc.querySelectorAll(check.selector).length >= (check.min || 1) : false;
        case 'text': {
          if (!doc) return false;
          var els = Array.prototype.slice.call(doc.querySelectorAll(check.selector));
          if (els.length === 0) return false;
          if (check.includes) {
            var needle = String(check.includes).toLowerCase();
            return els.some(function(el){ return (el.textContent || '').toLowerCase().indexOf(needle) !== -1; });
          }
          return els.some(function(el){ return (el.textContent || '').trim().length >= (check.minLen || 1); });
        }
        case 'attr': {
          if (!doc) return false;
          var rx = getRegex(check);
          var elsA = Array.prototype.slice.call(doc.querySelectorAll(check.selector));
          return elsA.some(function(el){
            if (!el.hasAttribute(check.attr)) return false;
            var val = (el.getAttribute(check.attr) || '').trim();
            if (check.nonEmpty && val.length === 0) return false;
            if (check.equals !== undefined) return val.toLowerCase() === String(check.equals).toLowerCase();
            if (check.includes !== undefined) return val.toLowerCase().indexOf(String(check.includes).toLowerCase()) !== -1;
            if (rx) return rx.test(val);
            return true;
          });
        }
        case 'htmlRegex': {
          var rxH = getRegex(check);
          return rxH ? rxH.test(check.includeComments ? ctx.html : ctx.cleanHtml) : false;
        }
        case 'cssRegex': {
          var rxC = getRegex(check);
          return rxC ? rxC.test(check.includeComments ? ctx.css : ctx.cleanCss) : false;
        }
        case 'jsRegex': {
          var rxJ = getRegex(check);
          return rxJ ? rxJ.test(check.includeComments ? ctx.js : ctx.cleanJs) : false;
        }
        case 'codeRegex': {
          var rxK = getRegex(check);
          var target = ctx.code || ctx.js || ctx.html || ctx.css || '';
          return rxK ? rxK.test(target) : false;
        }
        case 'consoleIncludes': {
          var n = String(check.includes || '').toLowerCase();
          if (!n) return ctx.logs.length > 0;
          return ctx.logs.some(function(line){ return String(line).toLowerCase().indexOf(n) !== -1; });
        }
        case 'computed': {
          if (!doc || !win) return false;
          var rxP = getRegex(check);
          var elsC = Array.prototype.slice.call(doc.querySelectorAll(check.selector));
          if (elsC.length === 0) return false;
          return elsC.some(function(el){
            var cs = win.getComputedStyle(el);
            var actual = cs.getPropertyValue(check.prop).trim();
            if (check.color) return actual === normalizeColor(doc, check.color);
            if (check.notValue) return actual !== check.notValue && actual !== '';
            if (check.notDefault) {
              var defs = Array.isArray(check.notDefault) ? check.notDefault : [check.notDefault];
              return defs.indexOf(actual) === -1 && actual !== '';
            }
            if (check.equals !== undefined) return actual.toLowerCase() === String(check.equals).toLowerCase();
            if (check.oneOf) {
              return check.oneOf.map(function(v){ return String(v).toLowerCase(); }).indexOf(actual.toLowerCase()) !== -1;
            }
            if (check.includes !== undefined) return actual.toLowerCase().indexOf(String(check.includes).toLowerCase()) !== -1;
            if (check.minPx !== undefined) return parseFloat(actual) >= check.minPx;
            if (check.maxPx !== undefined) {
              var num = parseFloat(actual);
              return !isNaN(num) && num <= check.maxPx && num > 0;
            }
            if (rxP) return rxP.test(actual);
            return Boolean(actual);
          });
        }
        default:
          return false;
      }
    } catch (e) {
      return false;
    }
  }
  function finish() {
    var ctx = {
      doc: document,
      win: window,
      html: DATA.html,
      css: DATA.css,
      js: DATA.js,
      code: DATA.code,
      cleanHtml: DATA.cleanHtml,
      cleanCss: DATA.cleanCss,
      cleanJs: DATA.cleanJs,
      logs: Array.isArray(window.__mlLogs) ? window.__mlLogs : [],
      normalizeColor: function(val) { return normalizeColor(document, val); }
    };
    var results = DATA.checks.map(function(chk){
      return {
        id: chk.id,
        label: chk.label,
        passed: evalRule(chk, ctx),
        hint: chk.hint || ''
      };
    });
    try {
      window.parent.postMessage({ __mlValidate: true, runId: DATA.runId, results: results }, '*');
    } catch (e) {}
  }
  function scheduleFinish() {
    setTimeout(finish, 0);
  }
  if (document.readyState === 'complete') {
    scheduleFinish();
  } else {
    window.addEventListener('load', scheduleFinish, { once: true });
  }
})();
</script>`;

  const tail = `${jsTag}
${runnerScript}`;

  if (isFull) {
    let out = html;
    if (/<\/head>/i.test(out)) {
      out = out.replace(/<\/head>/i, `${styleTag}${consoleHook}</head>`);
    } else if (/<body[\s>]/i.test(out)) {
      out = out.replace(/<body([\s>])/i, `<head>${styleTag}${consoleHook}</head><body$1`);
    } else {
      out = `${styleTag}${consoleHook}\n${out}`;
    }
    if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, `${tail}</body>`);
    } else {
      out = `${out}\n${tail}`;
    }
    return out;
  }

  return `<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8">${styleTag}${consoleHook}</head><body>${html || ''}${tail}</body></html>`;
}

function evalRegexOnlyRule(check, ctx) {
  const { html, css, js, code, cleanHtml, cleanCss, cleanJs } = ctx;
  try {
    const rx = getRegex(check);
    if (!rx) return false;
    switch (check.type) {
      case 'htmlRegex':
        return rx.test(check.includeComments ? html : cleanHtml);
      case 'cssRegex':
        return rx.test(check.includeComments ? css : cleanCss);
      case 'jsRegex':
        return rx.test(check.includeComments ? js : cleanJs);
      case 'codeRegex':
        return rx.test(code || js || html || css || '');
      default:
        return false;
    }
  } catch {
    return false;
  }
}

export function runChecks(checks = [], html = '', css = '', js = '', code = '') {
  return new Promise((resolve) => {
    if (!checks || checks.length === 0) {
      resolve([]);
      return;
    }

    // Fast path for non-DOM regex-only courses (Python, SQL, etc.)
    const needsDom = checks.some(
      (c) =>
        typeof c.test === 'function' ||
        !['codeRegex', 'htmlRegex', 'cssRegex', 'jsRegex'].includes(c.type)
    );
    if (!needsDom) {
      const ctx = {
        html: html || '',
        css: css || '',
        js: js || '',
        code: code || '',
        cleanHtml: stripHtmlComments(html || ''),
        cleanCss: stripCssComments(css || ''),
        cleanJs: stripJsComments(js || ''),
      };
      resolve(
        checks.map((c) => ({
          id: c.id,
          label: c.label,
          passed: evalRegexOnlyRule(c, ctx),
          hint: c.hint || '',
        }))
      );
      return;
    }

    const runId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.setAttribute('inert', '');
    iframe.tabIndex = -1;
    // Strict opaque-origin sandbox: NO allow-same-origin, NO top-navigation, NO popups
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.cssText =
      'position:fixed;left:0;top:0;width:1024px;height:768px;border:0;opacity:0;pointer-events:none;z-index:-1;';

    let settled = false;
    let timer = null;

    const cleanup = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      window.removeEventListener('message', onMessage);
      try {
        iframe.remove();
      } catch {
        // ignore
      }
    };

    const failAll = () =>
      checks.map((c) => ({
        id: c.id,
        label: c.label,
        passed: false,
        hint: c.hint || '',
      }));

    const onMessage = (ev) => {
      if (settled) return;
      if (ev.source !== iframe.contentWindow) return;
      const d = ev.data;
      if (!d || d.__mlValidate !== true || d.runId !== runId || !Array.isArray(d.results)) return;
      settled = true;
      cleanup();
      resolve(
        checks.map((orig, idx) => ({
          id: orig.id,
          label: orig.label,
          passed: Boolean(d.results[idx]?.passed),
          hint: orig.hint || '',
        }))
      );
    };

    window.addEventListener('message', onMessage);

    timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(failAll());
    }, 2500);

    try {
      iframe.srcdoc = buildSandboxedTestDoc({ html, css, js, code, checks, runId });
      document.body.appendChild(iframe);
    } catch {
      if (!settled) {
        settled = true;
        cleanup();
        resolve(failAll());
      }
    }
  });
}

/**
 * Lightweight static HTML & CSS linter used by the built-in offline AI mentor.
 */
export function lintHtmlCss(html = '', css = '') {
  const issues = [];
  const cleanHtml = stripHtmlComments(html);
  const cleanCss = stripCssComments(css);

  const imgs = cleanHtml.match(/<img\b[^>]*>/gi) || [];
  imgs.forEach((tag) => {
    if (!/\balt\s*=/i.test(tag)) {
      issues.push({
        type: 'a11y',
        lang: 'HTML',
        msg: `У тега \`${tag.slice(0, 45)}\` отсутствует атрибут \`alt\`. По рекомендациям MDN и W3Schools, \`alt\` обязателен для доступности и SEO.`,
      });
    }
  });

  const idMatches = [...cleanHtml.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)];
  const idCount = {};
  idMatches.forEach((m) => {
    idCount[m[1]] = (idCount[m[1]] || 0) + 1;
  });
  Object.entries(idCount).forEach(([id, count]) => {
    if (count > 1) {
      issues.push({
        type: 'error',
        lang: 'HTML',
        msg: `Дублируется атрибут \`id="${id}"\` (встречается ${count} раза). Для повторяющихся элементов используйте \`class\`.`,
      });
    }
  });

  const deprecated = ['center', 'font', 'marquee', 'blink', 'big'];
  deprecated.forEach((tag) => {
    if (new RegExp(`<${tag}\\b`, 'i').test(cleanHtml)) {
      issues.push({
        type: 'warn',
        lang: 'HTML',
        msg: `Тег \`<${tag}>\` устарел в HTML5. Используйте современные CSS-свойства.`,
      });
    }
  });

  const blankLinks = cleanHtml.match(/<a\b[^>]*target\s*=\s*["']_blank["'][^>]*>/gi) || [];
  blankLinks.forEach((tag) => {
    if (!/\brel\s*=\s*["'][^"']*(noopener|noreferrer)/i.test(tag)) {
      issues.push({
        type: 'tip',
        lang: 'HTML',
        msg: `Для ссылки с \`target="_blank"\` добавляйте \`rel="noopener noreferrer"\`.`,
      });
    }
  });

  const voidTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);
  const tagStack = [];
  const tagRegex = /<\/?([a-z][a-z0-9]*)\b[^>]*\/?>/gi;
  let m;
  while ((m = tagRegex.exec(cleanHtml)) !== null) {
    const full = m[0];
    const name = m[1].toLowerCase();
    if (voidTags.has(name) || full.endsWith('/>')) continue;
    if (full.startsWith('</')) {
      const idx = tagStack.lastIndexOf(name);
      if (idx === -1) {
        issues.push({
          type: 'error',
          lang: 'HTML',
          msg: `Лишний закрывающий тег \`</${name}>\` без открывающего \`<${name}>\`.`,
        });
      } else {
        tagStack.slice(idx + 1).forEach((u) => {
          issues.push({
            type: 'error',
            lang: 'HTML',
            msg: `Незакрытый или неправильно вложенный тег \`<${u}>\` перед \`</${name}>\`.`,
          });
        });
        tagStack.length = idx;
      }
    } else {
      tagStack.push(name);
    }
  }
  tagStack.slice(0, 3).forEach((u) => {
    issues.push({
      type: 'error',
      lang: 'HTML',
      msg: `Тег \`<${u}>\` открыт, но не закрыт (\`</${u}>\`).`,
    });
  });

  const openBraces = (cleanCss.match(/\{/g) || []).length;
  const closeBraces = (cleanCss.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    issues.push({
      type: 'error',
      lang: 'CSS',
      msg: `Несовпадение фигурных скобок в CSS: \`{\` — ${openBraces}, \`}\` — ${closeBraces}.`,
    });
  }

  const typoMap = {
    backgroud: 'background',
    colro: 'color',
    widht: 'width',
    heigth: 'height',
    margni: 'margin',
    pading: 'padding',
    dispaly: 'display',
    'text-aling': 'text-align',
    'font-wieght': 'font-weight',
    borer: 'border',
    'justfy-content': 'justify-content',
    'aling-items': 'align-items',
  };
  Object.entries(typoMap).forEach(([bad, good]) => {
    if (new RegExp(`\\b${bad}\\b`, 'i').test(cleanCss)) {
      issues.push({
        type: 'error',
        lang: 'CSS',
        msg: `Опечатка в CSS-свойстве: \`${bad}\` → \`${good}\`.`,
      });
    }
  });

  return issues.slice(0, 8);
}

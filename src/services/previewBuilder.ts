import { escapeScriptClose, escapeStyleClose } from '@/domain/validatorRules';

export interface PreviewBuildOptions {
  showOutlines?: boolean;
  baseStyle?: boolean;
  js?: string;
  captureConsole?: boolean;
  runId?: string;
  allowExternal?: boolean;
}

const STORAGE_SHIM_SCRIPT = `<script>(function(){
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
})();</script>`;

export function buildPreviewDocument(
  html: string = '',
  css: string = '',
  options: PreviewBuildOptions = {}
): string {
  const {
    showOutlines = false,
    baseStyle = true,
    js = '',
    captureConsole = false,
    runId = '',
    allowExternal = false,
  } = options;
  const trimmed = (html || '').trim();
  const isFullDoc = /^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed);

  const cspMeta = allowExternal
    ? ''
    : `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none';" />`;

  const helperCss = showOutlines
    ? `
/* MarkupLab Box Inspector */
* {
  outline: 1px dashed rgba(56, 189, 248, 0.55) !important;
  outline-offset: -1px;
}
*:hover {
  outline: 2px solid rgba(249, 115, 22, 0.95) !important;
  background-color: rgba(249, 115, 22, 0.06) !important;
}
`
    : '';

  const subtleBase = baseStyle
    ? `html { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
body { margin: 16px; line-height: 1.5; color: #1e293b; background: #ffffff; }`
    : '';

  const safeNavScript = `<script>
document.addEventListener('click', function(e) {
  var a = e.target.closest && e.target.closest('a');
  if (!a) return;
  var href = a.getAttribute('href') || '';
  if (href.startsWith('#')) {
    var target = href.length > 1 ? document.getElementById(href.slice(1)) : null;
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
    return;
  }
  e.preventDefault();
  var toast = document.getElementById('__ml_toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = '__ml_toast';
    toast.style.cssText = 'position:fixed;bottom:10px;right:10px;background:#0f172a;color:#f8fafc;padding:6px 12px;border-radius:8px;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);z-index:999999;max-width:280px;word-break:break-all;border:1px solid #334155;';
    document.body.appendChild(toast);
  }
  toast.textContent = 'Переход по ссылке: ' + href;
  toast.style.opacity = '1';
  clearTimeout(window.__ml_t);
  window.__ml_t = setTimeout(function(){ toast.style.opacity = '0'; }, 2200);
});
document.addEventListener('submit', function(e) {
  e.preventDefault();
  var form = e.target;
  if (form.checkValidity && !form.checkValidity()) {
    form.reportValidity();
    return;
  }
  var toast = document.getElementById('__ml_toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = '__ml_toast';
    toast.style.cssText = 'position:fixed;bottom:10px;right:10px;background:#065f46;color:#ecfdf5;padding:7px 13px;border-radius:8px;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);z-index:999999;border:1px solid #10b981;';
    document.body.appendChild(toast);
  }
  toast.textContent = 'Форма прошла валидацию и готова к отправке';
  toast.style.opacity = '1';
  clearTimeout(window.__ml_t);
  window.__ml_t = setTimeout(function(){ toast.style.opacity = '0'; }, 2600);
});
</script>`;

  const consoleBridge = captureConsole
    ? `${STORAGE_SHIM_SCRIPT}<script>
(function(){
  var RUN_ID = ${JSON.stringify(String(runId))};
  function fmt(v) {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'object') {
      try { return JSON.stringify(v); } catch(e) { return String(v); }
    }
    return String(v);
  }
  function send(level, args) {
    try {
      window.parent.postMessage({
        __mlConsole: true,
        runId: RUN_ID,
        level: level,
        text: Array.prototype.map.call(args, fmt).join(' ')
      }, '*');
    } catch(e) {}
  }
  ['log','warn','error','info'].forEach(function(lvl){
    var orig = console[lvl];
    console[lvl] = function(){
      send(lvl, arguments);
      if (orig) try { orig.apply(console, arguments); } catch(e) {}
    };
  });
  window.addEventListener('error', function(ev){
    send('error', [ev.message || 'Ошибка выполнения скрипта']);
  });
})();
</script>`
    : '';

  const safeJs = escapeScriptClose(js || '');
  const userJsBlock = safeJs.trim()
    ? `<script>
try {
${safeJs}
} catch (err) {
  console.error(err && err.message ? err.message : String(err));
}
</script>`
    : '';

  const styleBlock = `<style data-markuplab="base">${subtleBase}</style>
<style data-markuplab="user">
${escapeStyleClose(css || '')}
</style>
${helperCss ? `<style data-markuplab="inspector">${helperCss}</style>` : ''}`;

  const footerScripts = `${safeNavScript}\n${userJsBlock}`;

  if (isFullDoc) {
    let out = html;
    if (cspMeta && /<head[^>]*>/i.test(out)) {
      out = out.replace(/<head([^>]*)>/i, (_m, attrs) => `<head${attrs}>\n${cspMeta}`);
    }
    if (/<\/head>/i.test(out)) {
      out = out.replace(/<\/head>/i, () => `${styleBlock}\n${consoleBridge}\n</head>`);
    } else if (/<body[\s>]/i.test(out)) {
      out = out.replace(
        /<body([\s>])/i,
        (_m, tail) => `<head>${cspMeta}${styleBlock}${consoleBridge}</head>\n<body${tail}`
      );
    } else {
      out = `${cspMeta}\n${styleBlock}\n${consoleBridge}\n${out}`;
    }
    if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, () => `${footerScripts}\n</body>`);
    } else {
      out = `${out}\n${footerScripts}`;
    }
    return out;
  }

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  ${cspMeta}
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Превью</title>
  ${styleBlock}
  ${consoleBridge}
</head>
<body>
${html || ''}
${footerScripts}
</body>
</html>`;
}

function escapeHtmlTitle(str: string = ''): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildExportHtml(
  title: string,
  html: string = '',
  css: string = '',
  js: string = ''
): string {
  const trimmed = (html || '').trim();
  const isFullDoc = /^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed);
  const safeCss = escapeStyleClose(css || '');
  const safeJs = escapeScriptClose(js || '');
  const scriptTag = safeJs.trim() ? `  <script>\n${safeJs}\n  </script>\n` : '';

  if (isFullDoc) {
    let out = trimmed;
    if (safeCss.trim() && /<\/head>/i.test(out)) {
      out = out.replace(/<\/head>/i, () => `  <style>\n${safeCss}\n  </style>\n</head>`);
    }
    if (scriptTag && /<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, () => `${scriptTag}</body>`);
    }
    return out;
  }
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlTitle(title || 'MarkupLab Project')}</title>
  <style>
${safeCss}
  </style>
</head>
<body>
${html || ''}
${scriptTag}</body>
</html>
`;
}

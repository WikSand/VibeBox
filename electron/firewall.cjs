const SAFE_LOCAL_PROTOCOLS = new Set([
  'file:',
  'data:',
  'blob:',
  'about:',
  'devtools:',
  'chrome-extension:',
]);

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

function isAllowedRendererUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    return false;
  }

  if (SAFE_LOCAL_PROTOCOLS.has(parsed.protocol)) {
    return true;
  }

  if (
    parsed.protocol === 'http:' ||
    parsed.protocol === 'https:' ||
    parsed.protocol === 'ws:' ||
    parsed.protocol === 'wss:'
  ) {
    if (parsed.username || parsed.password) return false;
    return LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase());
  }

  return false;
}

function installRendererFirewall() {
  const { session } = require('electron');
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    return callback({ cancel: !isAllowedRendererUrl(details.url) });
  });
}

module.exports = { installRendererFirewall, isAllowedRendererUrl };

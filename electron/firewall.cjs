const { session } = require('electron');

function installRendererFirewall() {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const u = details.url || '';
    if (
      u.startsWith('file://') ||
      u.startsWith('data:') ||
      u.startsWith('blob:') ||
      u.startsWith('about:') ||
      u.startsWith('devtools://') ||
      u.startsWith('chrome-extension://') ||
      u.startsWith('http://127.0.0.1:') ||
      u.startsWith('http://localhost:') ||
      u.startsWith('ws://127.0.0.1:') ||
      u.startsWith('ws://localhost:')
    ) {
      return callback({ cancel: false });
    }
    return callback({ cancel: true });
  });
}

module.exports = { installRendererFirewall };

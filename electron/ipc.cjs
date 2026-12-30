const { ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const {
  loadSettingsInternal,
  loadSettingsForRenderer,
  saveSettings,
  loadProgress,
  saveProgress,
} = require('./storage.cjs');
const {
  getUpdaterState,
  saveUpdaterConfig,
  selectProjectDirDialog,
  applyLocalZipDialog,
  applyLocalFolderDialog,
  rollbackPatch,
  resetToBundled,
  checkRemoteUpdate,
  installRemoteUpdate,
} = require('./updater.cjs');
const { listGeminiModels, generateGeminiContent } = require('../shared/geminiApi.cjs');
const {
  getKokoroStatus,
  pingKokoro,
  validateLoopbackTtsUrl,
  startKokoroServer,
  stopKokoroServer,
} = require('./kokoroManager.cjs');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function registerIpcHandlers(getMainWindow, reloadMainWindow) {
  ipcMain.handle('settings:load', () => loadSettingsForRenderer());
  ipcMain.handle('settings:save', (_e, next) => saveSettings(next));

  ipcMain.handle('progress:load', () => loadProgress());
  ipcMain.handle('progress:save', (_e, data) => saveProgress(data));

  ipcMain.handle('shell:openExternal', (_e, url) => {
    if (isSafeHttpUrl(url)) {
      return shell.openExternal(String(url).trim());
    }
    return false;
  });

  ipcMain.handle('files:exportProject', async (_e, { filename, html, css, js, mode }) => {
    const mainWindow = getMainWindow();
    if (mode === 'folder') {
      const res = await dialog.showOpenDialog(mainWindow, {
        title: 'Выберите папку для сохранения файлов проекта',
        properties: ['openDirectory', 'createDirectory'],
      });
      if (res.canceled || !res.filePaths[0]) return { canceled: true };
      const dir = res.filePaths[0];
      const hasJs = Boolean((js || '').trim());
      const scriptTag = hasJs ? '  <script src="script.js" defer></script>\n' : '';
      const safeTitle = escapeHtml(filename || 'MarkupLab Project');
      const linkedHtml = `<!DOCTYPE html>\n<html lang="ru">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${safeTitle}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n${html}\n${scriptTag}</body>\n</html>\n`;
      fs.writeFileSync(path.join(dir, 'index.html'), linkedHtml, 'utf-8');
      fs.writeFileSync(path.join(dir, 'style.css'), css || '', 'utf-8');
      if (hasJs) fs.writeFileSync(path.join(dir, 'script.js'), js, 'utf-8');
      return { canceled: false, path: dir };
    }

    const defaultName = (filename || 'markuplab-project').replace(/\.html$/i, '') + '.html';
    const res = await dialog.showSaveDialog(mainWindow, {
      title: 'Сохранить HTML-файл',
      defaultPath: defaultName,
      filters: [{ name: 'HTML файлы', extensions: ['html', 'htm'] }],
    });
    if (res.canceled || !res.filePath) return { canceled: true };
    fs.writeFileSync(res.filePath, html, 'utf-8');
    return { canceled: false, path: res.filePath };
  });

  // Strictly enforce saved.cloudEnabled from main-process storage (never trust renderer flag)
  ipcMain.handle('gemini:models', async (_e, { apiKey, baseUrl } = {}) => {
    const saved = loadSettingsInternal();
    if (!saved.cloudEnabled) {
      throw new Error(
        'Автономный режим активен. Включите облачный режим и нажмите «Сохранить» в настройках «Сеть и ИИ».'
      );
    }
    return listGeminiModels({
      apiKey: (apiKey || '').trim() || saved.apiKey,
      baseUrl: (baseUrl || '').trim() || saved.baseUrl,
      allowLocalProxy: true,
    });
  });

  ipcMain.handle(
    'gemini:chat',
    async (_e, { apiKey, baseUrl, model, systemInstruction, contents, generationConfig } = {}) => {
      const saved = loadSettingsInternal();
      if (!saved.cloudEnabled) {
        throw new Error(
          'Автономный режим активен. Включите облачный режим и нажмите «Сохранить» в настройках «Сеть и ИИ».'
        );
      }
      return generateGeminiContent({
        apiKey: (apiKey || '').trim() || saved.apiKey,
        baseUrl: (baseUrl || '').trim() || saved.baseUrl,
        model: model || saved.model,
        systemInstruction,
        contents,
        generationConfig,
        allowLocalProxy: true,
      });
    }
  );

  // Local Loopback Kokoro TTS IPC (strictly 127.0.0.1 / localhost only)
  ipcMain.handle('tts:getStatus', () => getKokoroStatus());
  ipcMain.handle('tts:startServer', (_e, payload = {}) => startKokoroServer(payload));
  ipcMain.handle('tts:stopServer', () => stopKokoroServer());

  ipcMain.handle('tts:health', async (_e, { endpoint } = {}) => {
    const res = await pingKokoro(endpoint, 2500);
    return { ...res, serverStatus: getKokoroStatus() };
  });

  ipcMain.handle('tts:speak', async (_e, { text, voice = 'am_adam', speed = 1.0, endpoint } = {}) => {
    const u = validateLoopbackTtsUrl(endpoint);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 15000);
    try {
      const resp = await fetch(u.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'kokoro',
          input: String(text || '').slice(0, 1000),
          voice: String(voice || 'am_adam'),
          speed: Math.max(0.55, Math.min(1.5, Number(speed) || 1.0)),
          response_format: 'wav',
        }),
        signal: ac.signal,
      });
      if (!resp.ok) {
        const msg = await resp.text().catch(() => '');
        return { ok: false, error: msg || `Kokoro HTTP ${resp.status}` };
      }
      const buf = Buffer.from(await resp.arrayBuffer());
      const mimeType = resp.headers.get('content-type') || 'audio/wav';
      return { ok: true, audioBase64: buf.toString('base64'), mimeType };
    } catch (err) {
      return { ok: false, error: err?.message || 'Не удалось связаться с Kokoro TTS.' };
    } finally {
      clearTimeout(timer);
    }
  });

  // Built-in Updater IPC
  const makeProgressEmitter = () => {
    const win = getMainWindow();
    return (info) => {
      if (win && !win.isDestroyed()) {
        win.webContents.send('updater-progress', info);
      }
    };
  };

  ipcMain.handle('updater:getState', () => getUpdaterState());
  ipcMain.handle('updater:saveConfig', (_e, cfg) => saveUpdaterConfig(cfg));
  ipcMain.handle('updater:selectProjectDir', () => selectProjectDirDialog(getMainWindow()));
  ipcMain.handle('updater:applyLocalFile', () =>
    applyLocalZipDialog(getMainWindow(), makeProgressEmitter())
  );
  ipcMain.handle('updater:applyLocalFolder', () => applyLocalFolderDialog(getMainWindow()));
  ipcMain.handle('updater:checkRemote', (_e, payload = {}) =>
    checkRemoteUpdate(payload.sourceUrl)
  );
  ipcMain.handle('updater:installRemote', (_e, payload = {}) =>
    installRemoteUpdate(payload, {
      mainWindow: getMainWindow(),
      onProgress: makeProgressEmitter(),
    })
  );
  ipcMain.handle('updater:rollback', () => rollbackPatch());
  ipcMain.handle('updater:resetToBundled', () => resetToBundled());
  ipcMain.handle('updater:reloadApp', () => {
    reloadMainWindow?.();
    return { ok: true };
  });
}

module.exports = { registerIpcHandlers };

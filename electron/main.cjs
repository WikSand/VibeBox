const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { installRendererFirewall } = require('./firewall.cjs');
const { createAppMenu } = require('./menu.cjs');
const { registerIpcHandlers } = require('./ipc/index.cjs');
const { IPC_CHANNELS } = require('../shared/ipcChannels.cjs');
const { resolveEntryFile, rollbackPatch } = require('./updater.cjs');
const {
  setStatusListener,
  autoStartKokoroIfEnabled,
  stopKokoroServer,
} = require('./kokoroManager.cjs');

app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');
app.commandLine.appendSwitch('disable-sync');
app.commandLine.appendSwitch('no-pings');
app.commandLine.appendSwitch('disable-default-apps');
app.commandLine.appendSwitch('disable-breakpad');
// Disable Chromium EditContext API to prevent CodeMirror 6 text input lockups on Windows
app.commandLine.appendSwitch('disable-blink-features', 'EditContext');

let mainWindow = null;
let loadedPatchedEntry = false;

setStatusListener((info) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(IPC_CHANNELS.TTS_STATUS_EVENT, info);
  }
});

function loadEntry(win) {
  if (!win || win.isDestroyed()) return;
  const devUrl = process.env.VITE_DEV_SERVER_URL || '';
  if (devUrl) {
    loadedPatchedEntry = false;
    win.loadURL(devUrl);
    return;
  }
  const entry = resolveEntryFile();
  loadedPatchedEntry = Boolean(entry.isPatched);
  win.loadFile(entry.entryFile);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1460,
    height: 920,
    minWidth: 960,
    minHeight: 640,
    title: 'VibeBox — Платформа обучения',
    backgroundColor: '#0e1015',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL || '';

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        shell.openExternal(url);
      }
    } catch {
      // ignore invalid URL
    }
    return { action: 'deny' };
  });

  // Prevent navigation of the main Electron window to any external origin
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    try {
      const parsedTarget = new URL(targetUrl);
      if (parsedTarget.protocol === 'file:') return;
      if (devUrl && !parsedTarget.username && !parsedTarget.password) {
        const parsedDev = new URL(devUrl);
        if (parsedTarget.origin === parsedDev.origin) return;
      }
    } catch {
      // block malformed URLs
    }
    event.preventDefault();
  });

  // Safety net: if a live UI patch fails to load, automatically rollback to bundled UI
  mainWindow.webContents.on('did-fail-load', (_event, _code, _desc, _url, isMainFrame) => {
    if (isMainFrame && loadedPatchedEntry) {
      loadedPatchedEntry = false;
      try {
        rollbackPatch();
      } catch {
        // ignore rollback error
      }
      mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
    }
  });

  loadEntry(mainWindow);
}

registerIpcHandlers(
  () => mainWindow,
  () => loadEntry(mainWindow)
);

app.whenReady().then(() => {
  installRendererFirewall();
  createAppMenu(() => mainWindow);
  createWindow();
  // Silently auto-start local Kokoro TTS (am_adam) in the background if enabled
  autoStartKokoroIfEnabled();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  stopKokoroServer();
});

app.on('window-all-closed', () => {
  stopKokoroServer();
  if (process.platform !== 'darwin') app.quit();
});

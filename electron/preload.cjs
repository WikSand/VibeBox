const { contextBridge, ipcRenderer } = require('electron');

// Must stay in lockstep with shared/ipcChannels.cjs (verified by Vitest parity test):
// Electron sandboxed preloads cannot require() relative local files.
const IPC_CHANNELS = {
  SETTINGS_LOAD: 'settings:load',
  SETTINGS_SAVE: 'settings:save',
  PROGRESS_LOAD: 'progress:load',
  PROGRESS_SAVE: 'progress:save',

  SHELL_OPEN_EXTERNAL: 'shell:openExternal',
  FILES_EXPORT_PROJECT: 'files:exportProject',

  GEMINI_MODELS: 'gemini:models',
  GEMINI_CHAT: 'gemini:chat',

  TTS_GET_STATUS: 'tts:getStatus',
  TTS_START_SERVER: 'tts:startServer',
  TTS_STOP_SERVER: 'tts:stopServer',
  TTS_HEALTH: 'tts:health',
  TTS_SPEAK: 'tts:speak',
  TTS_STATUS_EVENT: 'tts-status',

  UPDATER_GET_STATE: 'updater:getState',
  UPDATER_SAVE_CONFIG: 'updater:saveConfig',
  UPDATER_SELECT_PROJECT_DIR: 'updater:selectProjectDir',
  UPDATER_APPLY_LOCAL_FILE: 'updater:applyLocalFile',
  UPDATER_APPLY_LOCAL_FOLDER: 'updater:applyLocalFolder',
  UPDATER_CHECK_REMOTE: 'updater:checkRemote',
  UPDATER_INSTALL_REMOTE: 'updater:installRemote',
  UPDATER_ROLLBACK: 'updater:rollback',
  UPDATER_RESET_TO_BUNDLED: 'updater:resetToBundled',
  UPDATER_RELOAD_APP: 'updater:reloadApp',
  UPDATER_PROGRESS_EVENT: 'updater-progress',

  DESKTOP_ACTION_EVENT: 'desktop-action',
};

contextBridge.exposeInMainWorld('desktopAPI', {
  isElectron: true,
  platform: process.platform,
  loadSettings: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_LOAD),
  saveSettings: (settings) => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SAVE, settings),
  loadProgress: () => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS_LOAD),
  saveProgress: (progress) => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS_SAVE, progress),
  openExternal: (url) => ipcRenderer.invoke(IPC_CHANNELS.SHELL_OPEN_EXTERNAL, url),
  exportProject: (payload) => ipcRenderer.invoke(IPC_CHANNELS.FILES_EXPORT_PROJECT, payload),
  geminiModels: (payload) => ipcRenderer.invoke(IPC_CHANNELS.GEMINI_MODELS, payload),
  geminiChat: (payload) => ipcRenderer.invoke(IPC_CHANNELS.GEMINI_CHAT, payload),
  // Local Kokoro TTS API
  ttsHealth: (payload) => ipcRenderer.invoke(IPC_CHANNELS.TTS_HEALTH, payload),
  ttsSpeak: (payload) => ipcRenderer.invoke(IPC_CHANNELS.TTS_SPEAK, payload),
  ttsGetStatus: () => ipcRenderer.invoke(IPC_CHANNELS.TTS_GET_STATUS),
  ttsStartServer: (payload) => ipcRenderer.invoke(IPC_CHANNELS.TTS_START_SERVER, payload),
  ttsStopServer: () => ipcRenderer.invoke(IPC_CHANNELS.TTS_STOP_SERVER),
  onTtsStatus: (callback) => {
    const handler = (_event, info) => callback(info);
    ipcRenderer.on(IPC_CHANNELS.TTS_STATUS_EVENT, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.TTS_STATUS_EVENT, handler);
  },
  // Built-in Updater API
  updaterGetState: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_GET_STATE),
  updaterSaveConfig: (cfg) => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_SAVE_CONFIG, cfg),
  updaterSelectProjectDir: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_SELECT_PROJECT_DIR),
  updaterApplyLocalFile: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_APPLY_LOCAL_FILE),
  updaterApplyLocalFolder: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_APPLY_LOCAL_FOLDER),
  updaterCheckRemote: (payload) => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_CHECK_REMOTE, payload),
  updaterInstallRemote: (payload) => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_INSTALL_REMOTE, payload),
  updaterRollback: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_ROLLBACK),
  updaterResetToBundled: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_RESET_TO_BUNDLED),
  updaterReloadApp: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_RELOAD_APP),
  onUpdaterProgress: (callback) => {
    const handler = (_event, info) => callback(info);
    ipcRenderer.on(IPC_CHANNELS.UPDATER_PROGRESS_EVENT, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.UPDATER_PROGRESS_EVENT, handler);
  },
  onAction: (callback) => {
    const handler = (_event, action) => callback(action);
    ipcRenderer.on(IPC_CHANNELS.DESKTOP_ACTION_EVENT, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.DESKTOP_ACTION_EVENT, handler);
  },
});

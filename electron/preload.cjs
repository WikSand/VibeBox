const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isElectron: true,
  platform: process.platform,
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  loadProgress: () => ipcRenderer.invoke('progress:load'),
  saveProgress: (progress) => ipcRenderer.invoke('progress:save', progress),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  exportProject: (payload) => ipcRenderer.invoke('files:exportProject', payload),
  geminiModels: (payload) => ipcRenderer.invoke('gemini:models', payload),
  geminiChat: (payload) => ipcRenderer.invoke('gemini:chat', payload),
  // Local Kokoro TTS API
  ttsHealth: (payload) => ipcRenderer.invoke('tts:health', payload),
  ttsSpeak: (payload) => ipcRenderer.invoke('tts:speak', payload),
  ttsGetStatus: () => ipcRenderer.invoke('tts:getStatus'),
  ttsStartServer: (payload) => ipcRenderer.invoke('tts:startServer', payload),
  ttsStopServer: () => ipcRenderer.invoke('tts:stopServer'),
  onTtsStatus: (callback) => {
    const handler = (_event, info) => callback(info);
    ipcRenderer.on('tts-status', handler);
    return () => ipcRenderer.removeListener('tts-status', handler);
  },
  // Built-in Updater API
  updaterGetState: () => ipcRenderer.invoke('updater:getState'),
  updaterSaveConfig: (cfg) => ipcRenderer.invoke('updater:saveConfig', cfg),
  updaterSelectProjectDir: () => ipcRenderer.invoke('updater:selectProjectDir'),
  updaterApplyLocalFile: () => ipcRenderer.invoke('updater:applyLocalFile'),
  updaterApplyLocalFolder: () => ipcRenderer.invoke('updater:applyLocalFolder'),
  updaterCheckRemote: (payload) => ipcRenderer.invoke('updater:checkRemote', payload),
  updaterInstallRemote: (payload) => ipcRenderer.invoke('updater:installRemote', payload),
  updaterRollback: () => ipcRenderer.invoke('updater:rollback'),
  updaterResetToBundled: () => ipcRenderer.invoke('updater:resetToBundled'),
  updaterReloadApp: () => ipcRenderer.invoke('updater:reloadApp'),
  onUpdaterProgress: (callback) => {
    const handler = (_event, info) => callback(info);
    ipcRenderer.on('updater-progress', handler);
    return () => ipcRenderer.removeListener('updater-progress', handler);
  },
  onAction: (callback) => {
    const handler = (_event, action) => callback(action);
    ipcRenderer.on('desktop-action', handler);
    return () => ipcRenderer.removeListener('desktop-action', handler);
  },
});

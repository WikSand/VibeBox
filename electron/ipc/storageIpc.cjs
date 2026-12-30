const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');
const {
  loadSettingsForRenderer,
  saveSettings,
  loadProgress,
  saveProgress,
} = require('../storage.cjs');

function registerStorageIpc(ipcMain) {
  ipcMain.handle(IPC_CHANNELS.SETTINGS_LOAD, () => loadSettingsForRenderer());
  ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, (_e, next) => saveSettings(next));

  ipcMain.handle(IPC_CHANNELS.PROGRESS_LOAD, () => loadProgress());
  ipcMain.handle(IPC_CHANNELS.PROGRESS_SAVE, (_e, data) => saveProgress(data));
}

module.exports = { registerStorageIpc };

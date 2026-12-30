const { ipcMain } = require('electron');
const { registerStorageIpc } = require('./storageIpc.cjs');
const { registerFilesIpc } = require('./filesIpc.cjs');
const { registerGeminiIpc } = require('./geminiIpc.cjs');
const { registerTtsIpc } = require('./ttsIpc.cjs');
const { registerUpdaterIpc } = require('./updaterIpc.cjs');

function registerIpcHandlers(getMainWindow, reloadMainWindow) {
  registerStorageIpc(ipcMain);
  registerFilesIpc(ipcMain, getMainWindow);
  registerGeminiIpc(ipcMain);
  registerTtsIpc(ipcMain);
  registerUpdaterIpc(ipcMain, getMainWindow, reloadMainWindow);
}

module.exports = { registerIpcHandlers };

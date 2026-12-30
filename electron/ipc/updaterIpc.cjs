const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');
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
} = require('../updater.cjs');

function registerUpdaterIpc(ipcMain, getMainWindow, reloadMainWindow) {
  const makeProgressEmitter = () => {
    const win = getMainWindow();
    return (info) => {
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC_CHANNELS.UPDATER_PROGRESS_EVENT, info);
      }
    };
  };

  ipcMain.handle(IPC_CHANNELS.UPDATER_GET_STATE, () => getUpdaterState());
  ipcMain.handle(IPC_CHANNELS.UPDATER_SAVE_CONFIG, (_e, cfg) => saveUpdaterConfig(cfg));
  ipcMain.handle(IPC_CHANNELS.UPDATER_SELECT_PROJECT_DIR, () =>
    selectProjectDirDialog(getMainWindow())
  );
  ipcMain.handle(IPC_CHANNELS.UPDATER_APPLY_LOCAL_FILE, () =>
    applyLocalZipDialog(getMainWindow(), makeProgressEmitter())
  );
  ipcMain.handle(IPC_CHANNELS.UPDATER_APPLY_LOCAL_FOLDER, () =>
    applyLocalFolderDialog(getMainWindow())
  );
  ipcMain.handle(IPC_CHANNELS.UPDATER_CHECK_REMOTE, (_e, payload = {}) =>
    checkRemoteUpdate(payload.sourceUrl)
  );
  ipcMain.handle(IPC_CHANNELS.UPDATER_INSTALL_REMOTE, (_e, payload = {}) =>
    installRemoteUpdate(payload, {
      mainWindow: getMainWindow(),
      onProgress: makeProgressEmitter(),
    })
  );
  ipcMain.handle(IPC_CHANNELS.UPDATER_ROLLBACK, () => rollbackPatch());
  ipcMain.handle(IPC_CHANNELS.UPDATER_RESET_TO_BUNDLED, () => resetToBundled());
  ipcMain.handle(IPC_CHANNELS.UPDATER_RELOAD_APP, () => {
    reloadMainWindow?.();
    return { ok: true };
  });
}

module.exports = { registerUpdaterIpc };

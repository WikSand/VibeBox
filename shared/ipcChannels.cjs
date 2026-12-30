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

module.exports = { IPC_CHANNELS };

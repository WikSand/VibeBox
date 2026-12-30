const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');
const { synthesizeKokoroSpeech } = require('../../shared/ttsApi.cjs');
const {
  getKokoroStatus,
  pingKokoro,
  startKokoroServer,
  stopKokoroServer,
} = require('../kokoroManager.cjs');

function registerTtsIpc(ipcMain) {
  ipcMain.handle(IPC_CHANNELS.TTS_GET_STATUS, () => getKokoroStatus());
  ipcMain.handle(IPC_CHANNELS.TTS_START_SERVER, (_e, payload = {}) => startKokoroServer(payload));
  ipcMain.handle(IPC_CHANNELS.TTS_STOP_SERVER, () => stopKokoroServer());

  ipcMain.handle(IPC_CHANNELS.TTS_HEALTH, async (_e, { endpoint } = {}) => {
    const res = await pingKokoro(endpoint, 2500);
    return { ...res, serverStatus: getKokoroStatus() };
  });

  ipcMain.handle(
    IPC_CHANNELS.TTS_SPEAK,
    async (_e, { text, voice = 'am_adam', speed = 1.0, endpoint } = {}) => {
      const res = await synthesizeKokoroSpeech({ text, voice, speed, endpoint, timeoutMs: 15000 });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      return {
        ok: true,
        audioBase64: res.buffer.toString('base64'),
        mimeType: res.mimeType,
      };
    }
  );
}

module.exports = { registerTtsIpc };

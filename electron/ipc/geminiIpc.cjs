const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');
const { loadSettingsInternal } = require('../storage.cjs');
const { listGeminiModels, generateGeminiContent } = require('../../shared/geminiApi.cjs');

const OFFLINE_ERROR_MSG =
  'Автономный режим активен. Включите облачный режим и нажмите «Сохранить» в настройках «Сеть и ИИ».';

function registerGeminiIpc(ipcMain) {
  // Strictly enforce saved.cloudEnabled from main-process storage (never trust renderer flag)
  ipcMain.handle(IPC_CHANNELS.GEMINI_MODELS, async (_e, { apiKey, baseUrl } = {}) => {
    const saved = loadSettingsInternal();
    if (!saved.cloudEnabled) {
      throw new Error(OFFLINE_ERROR_MSG);
    }
    return listGeminiModels({
      apiKey: (apiKey || '').trim() || saved.apiKey,
      baseUrl: (baseUrl || '').trim() || saved.baseUrl,
      allowLocalProxy: true,
    });
  });

  ipcMain.handle(
    IPC_CHANNELS.GEMINI_CHAT,
    async (_e, { apiKey, baseUrl, model, systemInstruction, contents, generationConfig } = {}) => {
      const saved = loadSettingsInternal();
      if (!saved.cloudEnabled) {
        throw new Error(OFFLINE_ERROR_MSG);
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
}

module.exports = { registerGeminiIpc };

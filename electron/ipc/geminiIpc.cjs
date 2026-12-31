const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');
const { loadSettingsInternal } = require('../storage.cjs');
const { listGeminiModels, generateGeminiContent } = require('../../shared/geminiApi.cjs');

const OFFLINE_ERROR_MSG =
  'Автономный режим активен. Включите облачный режим и нажмите «Сохранить» в настройках «Сеть и ИИ».';

function resolveGeminiAuth(saved, apiKey, baseUrl) {
  const callerKey = String(apiKey || '').trim();
  const callerBase = String(baseUrl || '').trim();
  // Never attach saved safeStorage API key to a caller-supplied baseUrl override
  const effectiveKey = callerKey || saved.apiKey;
  const effectiveBase = callerKey ? callerBase || saved.baseUrl : saved.baseUrl;
  return { apiKey: effectiveKey, baseUrl: effectiveBase };
}

function registerGeminiIpc(ipcMain) {
  // Strictly enforce saved.cloudEnabled from main-process storage (never trust renderer flag)
  ipcMain.handle(IPC_CHANNELS.GEMINI_MODELS, async (_e, { apiKey, baseUrl } = {}) => {
    const saved = loadSettingsInternal();
    if (!saved.cloudEnabled) {
      throw new Error(OFFLINE_ERROR_MSG);
    }
    const auth = resolveGeminiAuth(saved, apiKey, baseUrl);
    return listGeminiModels({
      ...auth,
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
      const auth = resolveGeminiAuth(saved, apiKey, baseUrl);
      return generateGeminiContent({
        ...auth,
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

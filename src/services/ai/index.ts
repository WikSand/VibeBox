export {
  PRESET_GEMINI_MODELS,
  DEFAULT_AI_SETTINGS,
  getSessionNetworkCount,
  incrementSessionNetworkCount,
  isCloudAiEnabled,
  loadAiSettings,
  saveAiSettings,
  getLocalRuntimeInfo,
  checkServerHealth,
} from './config';

export { fetchAvailableGeminiModels, callGeminiCloud } from './geminiClient';
export { buildTutorSystemInstruction } from './prompts';
export { runOfflineMentor } from './offlineMentor';
export {
  generateGeminiChallenge,
  generateGeminiCourse,
  generateGeminiLesson,
} from './generators';

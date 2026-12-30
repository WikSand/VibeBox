import { validateGeminiBaseUrl } from '@/domain/safeUrl';
import { platform } from '@/platform';
import type { AiSettings, GeminiChatMessage, GeminiChatResult, GeminiModelInfo } from '@/types';
import { incrementSessionNetworkCount } from './config';

export async function fetchAvailableGeminiModels(settings: AiSettings): Promise<GeminiModelInfo[]> {
  if (!settings?.cloudEnabled) {
    throw new Error(
      'Включён локальный автономный режим. Разрешите запросы к Gemini в настройках «Сеть и ИИ».'
    );
  }
  const apiKey = (settings.apiKey || '').trim();
  const baseUrl = validateGeminiBaseUrl(settings.baseUrl);
  incrementSessionNetworkCount();
  return platform.fetchGeminiModels({ apiKey, baseUrl });
}

export async function callGeminiCloud({
  settings,
  messages,
  systemInstruction,
  generationConfig,
}: {
  settings: AiSettings;
  messages: GeminiChatMessage[];
  systemInstruction?: string;
  generationConfig?: Record<string, unknown>;
}): Promise<GeminiChatResult> {
  if (!settings?.cloudEnabled) {
    throw new Error(
      'Включён локальный автономный режим. Разрешите запросы к Gemini в настройках «Сеть и ИИ».'
    );
  }
  const apiKey = (settings.apiKey || '').trim();
  const baseUrl = validateGeminiBaseUrl(settings.baseUrl);
  const model = (settings.model || 'gemini-3.8-flash').trim();
  incrementSessionNetworkCount();

  return platform.chatGemini({
    apiKey,
    baseUrl,
    model,
    systemInstruction,
    messages,
    generationConfig,
  });
}

import { isSafeHttpUrl, validateGeminiBaseUrl, isLoopbackEndpoint } from '@/domain/safeUrl';
import { platform } from '@/platform';

export { isSafeHttpUrl, validateGeminiBaseUrl, isLoopbackEndpoint };

export function openSafeExternalUrl(url: string): boolean {
  if (!isSafeHttpUrl(url)) return false;
  return platform.openExternal(url.trim());
}

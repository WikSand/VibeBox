import { createElectronAdapter } from './electronAdapter';
import { createWebAdapter } from './webAdapter';
import type { PlatformAdapter } from './types';

export type { PlatformAdapter, TtsHealthResult } from './types';

export function isElectronRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.desktopAPI?.isElectron);
}

const electronAdapter = createElectronAdapter();
const webAdapter = createWebAdapter();

export const platform: PlatformAdapter = new Proxy({} as PlatformAdapter, {
  get(_target, prop) {
    const active = isElectronRuntime() ? electronAdapter : webAdapter;
    const value = Reflect.get(active, prop, active);
    return typeof value === 'function' ? value.bind(active) : value;
  },
});

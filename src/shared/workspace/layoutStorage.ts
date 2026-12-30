import { platform } from '@/platform';
import {
  buildInitialState,
  reconcileState,
  type WorkspaceLayoutMode,
  type WorkspaceLayoutState,
  type WorkspacePaneDef,
} from './layoutModel';

const LAYOUT_STORAGE_PREFIX = 'vibebox_ws_layout_v2_';

export function loadSavedLayout(
  storageKey: string,
  panes: WorkspacePaneDef[],
  defaultLayout: WorkspaceLayoutMode
): WorkspaceLayoutState {
  try {
    const raw = platform.storageGet(LAYOUT_STORAGE_PREFIX + storageKey);
    if (raw) {
      return reconcileState(JSON.parse(raw) as Record<string, unknown>, panes, defaultLayout);
    }
  } catch {
    // ignore storage errors
  }
  return buildInitialState(panes, defaultLayout);
}

export function saveLayoutState(storageKey: string, ws: WorkspaceLayoutState): void {
  try {
    platform.storageSet(LAYOUT_STORAGE_PREFIX + storageKey, JSON.stringify(ws));
  } catch {
    // ignore quota error
  }
}

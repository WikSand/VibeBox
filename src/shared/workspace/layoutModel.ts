import type React from 'react';

export type WorkspaceLayoutMode = 'split' | 'columns' | 'rows' | 'tabs' | 'free';
export type EdgeSide = 'top' | 'bottom' | 'left' | 'right';
export type SnapPresetKey =
  | EdgeSide
  | 'tl'
  | 'tr'
  | 'bl'
  | 'br'
  | 'pip'
  | 'center';

export interface WorkspacePaneDef {
  id: string;
  title: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  accent?: string;
  content: React.ReactNode;
}

export interface FloatRect {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity?: number;
  maximized?: boolean;
  prevRect?: { x: number; y: number; w: number; h: number } | null;
}

export interface SnappedPane {
  id: string;
  side: EdgeSide;
  size: number;
}

export interface WorkspaceLayoutState {
  mode: WorkspaceLayoutMode;
  order: string[];
  hidden: string[];
  floating: string[];
  snapped: SnappedPane[];
  zOrder: string[];
  activeTabId: string;
  splitMain: number;
  splitSub: number;
  colSizes: number[];
  rowSizes: number[];
  floats: Record<string, FloatRect>;
}

export const SNAP_PRESETS: Record<
  SnapPresetKey,
  { x: number; y: number; w: number; h: number; label: string }
> = {
  left: { x: 1, y: 1, w: 48.5, h: 98, label: 'Прилепить слева (остальные справа)' },
  right: { x: 50.5, y: 1, w: 48.5, h: 98, label: 'Прилепить справа (остальные слева)' },
  top: { x: 1, y: 1, w: 98, h: 48.5, label: 'Прилепить сверху (остальные снизу)' },
  bottom: { x: 1, y: 50.5, w: 98, h: 48.5, label: 'Прилепить снизу (остальные поднимутся вверх)' },
  tl: { x: 1, y: 1, w: 48.5, h: 48.5, label: 'Верх · Лево' },
  tr: { x: 50.5, y: 1, w: 48.5, h: 48.5, label: 'Верх · Право' },
  bl: { x: 1, y: 50.5, w: 48.5, h: 48.5, label: 'Низ · Лево' },
  br: { x: 50.5, y: 50.5, w: 48.5, h: 48.5, label: 'Низ · Право' },
  pip: { x: 56, y: 48, w: 42, h: 50, label: 'Угол (PiP)' },
  center: { x: 14, y: 8, w: 72, h: 84, label: 'По центру' },
};

export const SIDE_LABELS: Record<EdgeSide, string> = {
  top: 'сверху',
  bottom: 'снизу',
  left: 'слева',
  right: 'справа',
};

export const EDGE_SIDES = new Set<string>(['top', 'bottom', 'left', 'right']);

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function detectSnapZone(
  clientX: number,
  clientY: number,
  stageRect: { left: number; top: number; width: number; height: number },
  allowCorners = true
): SnapPresetKey | null {
  const rx = clientX - stageRect.left;
  const ry = clientY - stageRect.top;
  const w = stageRect.width;
  const h = stageRect.height;

  const EDGE = 26;
  const CORNER = 62;

  const nearLeft = rx <= EDGE;
  const nearRight = w - rx <= EDGE;
  const nearTop = ry <= EDGE;
  const nearBottom = h - ry <= EDGE;

  if (allowCorners) {
    const inLeftCorner = rx <= CORNER;
    const inRightCorner = w - rx <= CORNER;
    const inTopCorner = ry <= CORNER;
    const inBottomCorner = h - ry <= CORNER;

    if ((nearTop && inLeftCorner) || (nearLeft && inTopCorner)) return 'tl';
    if ((nearTop && inRightCorner) || (nearRight && inTopCorner)) return 'tr';
    if ((nearBottom && inLeftCorner) || (nearLeft && inBottomCorner)) return 'bl';
    if ((nearBottom && inRightCorner) || (nearRight && inBottomCorner)) return 'br';
  }

  if (nearTop) return 'top';
  if (nearBottom) return 'bottom';
  if (nearLeft) return 'left';
  if (nearRight) return 'right';
  return null;
}

export function applyEdgeMagnetism(
  x: number,
  y: number,
  w: number,
  h: number,
  otherRects: Array<{ x: number; y: number; w: number; h: number }> = []
): { x: number; y: number } {
  const SNAP_PCT = 1.6;
  let nx = x;
  let ny = y;

  if (Math.abs(nx - 1) <= SNAP_PCT) nx = 1;
  else if (Math.abs(nx + w - 99) <= SNAP_PCT) nx = 99 - w;

  if (Math.abs(ny - 1) <= SNAP_PCT) ny = 1;
  else if (Math.abs(ny + h - 99) <= SNAP_PCT) ny = 99 - h;

  for (const r of otherRects) {
    const gap = 1;
    if (Math.abs(nx - (r.x + r.w + gap)) <= SNAP_PCT) nx = r.x + r.w + gap;
    else if (Math.abs(nx + w + gap - r.x) <= SNAP_PCT) nx = r.x - w - gap;
    else if (Math.abs(nx - r.x) <= SNAP_PCT) nx = r.x;

    if (Math.abs(ny - (r.y + r.h + gap)) <= SNAP_PCT) ny = r.y + r.h + gap;
    else if (Math.abs(ny + h + gap - r.y) <= SNAP_PCT) ny = r.y - h - gap;
    else if (Math.abs(ny - r.y) <= SNAP_PCT) ny = r.y;
  }

  return { x: nx, y: ny };
}

export function computeRemainingFloatRects(
  preset: SnapPresetKey,
  otherIds: string[]
): Record<string, { x: number; y: number; w: number; h: number }> {
  const result: Record<string, { x: number; y: number; w: number; h: number }> = {};
  const n = otherIds.length;
  if (n === 0) return result;

  const tileHorizontal = (ids: string[], box: { x: number; y: number; w: number; h: number }) => {
    const gap = 1;
    const eachW = (box.w - gap * (ids.length - 1)) / ids.length;
    ids.forEach((oid, idx) => {
      result[oid] = {
        x: Number((box.x + idx * (eachW + gap)).toFixed(2)),
        y: box.y,
        w: Number(eachW.toFixed(2)),
        h: box.h,
      };
    });
  };

  const tileVertical = (ids: string[], box: { x: number; y: number; w: number; h: number }) => {
    const gap = 1;
    const eachH = (box.h - gap * (ids.length - 1)) / ids.length;
    ids.forEach((oid, idx) => {
      result[oid] = {
        x: box.x,
        y: Number((box.y + idx * (eachH + gap)).toFixed(2)),
        w: box.w,
        h: Number(eachH.toFixed(2)),
      };
    });
  };

  if (preset === 'bottom') {
    tileHorizontal(otherIds, { x: 1, y: 1, w: 98, h: 48.5 });
  } else if (preset === 'top') {
    tileHorizontal(otherIds, { x: 1, y: 50.5, w: 98, h: 48.5 });
  } else if (preset === 'left') {
    tileVertical(otherIds, { x: 50.5, y: 1, w: 48.5, h: 98 });
  } else if (preset === 'right') {
    tileVertical(otherIds, { x: 1, y: 1, w: 48.5, h: 98 });
  } else if (preset === 'tl') {
    if (n === 1) {
      result[otherIds[0]] = { x: 50.5, y: 1, w: 48.5, h: 98 };
    } else {
      result[otherIds[0]] = { x: 1, y: 50.5, w: 48.5, h: 48.5 };
      tileVertical(otherIds.slice(1), { x: 50.5, y: 1, w: 48.5, h: 98 });
    }
  } else if (preset === 'tr') {
    if (n === 1) {
      result[otherIds[0]] = { x: 1, y: 1, w: 48.5, h: 98 };
    } else {
      result[otherIds[0]] = { x: 1, y: 1, w: 48.5, h: 98 };
      tileVertical(otherIds.slice(1), { x: 50.5, y: 50.5, w: 48.5, h: 48.5 });
    }
  } else if (preset === 'bl') {
    if (n === 1) {
      result[otherIds[0]] = { x: 50.5, y: 1, w: 48.5, h: 98 };
    } else {
      result[otherIds[0]] = { x: 1, y: 1, w: 48.5, h: 48.5 };
      tileVertical(otherIds.slice(1), { x: 50.5, y: 1, w: 48.5, h: 98 });
    }
  } else if (preset === 'br') {
    if (n === 1) {
      result[otherIds[0]] = { x: 1, y: 1, w: 48.5, h: 98 };
    } else {
      result[otherIds[0]] = { x: 1, y: 1, w: 48.5, h: 98 };
      tileVertical(otherIds.slice(1), { x: 50.5, y: 1, w: 48.5, h: 48.5 });
    }
  }

  return result;
}

export function makeDefaultRect(index: number, total: number): FloatRect {
  if (total <= 1) {
    return { x: 4, y: 4, w: 92, h: 92 };
  }
  if (total === 2) {
    return index === 0
      ? { x: 1, y: 2, w: 48.5, h: 96 }
      : { x: 50.5, y: 2, w: 48.5, h: 96 };
  }
  const presets = [
    { x: 1, y: 2, w: 47.5, h: 96 },
    { x: 49.5, y: 2, w: 49.5, h: 48 },
    { x: 49.5, y: 51, w: 49.5, h: 47 },
  ];
  return presets[index] || { x: 8 + index * 4, y: 8 + index * 4, w: 50, h: 64 };
}

export function buildInitialState(
  panes: Array<{ id: string }>,
  defaultLayout: WorkspaceLayoutMode = 'split'
): WorkspaceLayoutState {
  const ids = panes.map((p) => p.id);
  const floats: Record<string, FloatRect> = {};
  ids.forEach((id, idx) => {
    floats[id] = {
      ...makeDefaultRect(idx, ids.length),
      opacity: 1,
      maximized: false,
      prevRect: null,
    };
  });
  return {
    mode: defaultLayout || 'split',
    order: ids,
    hidden: [],
    floating: defaultLayout === 'free' ? [...ids] : [],
    snapped: [],
    zOrder: [...ids],
    activeTabId: ids[0] || '',
    splitMain: 47,
    splitSub: 56,
    colSizes: ids.map(() => Math.round((100 / Math.max(1, ids.length)) * 10) / 10),
    rowSizes: ids.map(() => Math.round((100 / Math.max(1, ids.length)) * 10) / 10),
    floats,
  };
}

export function reconcileState(
  raw: Record<string, any> | null | undefined,
  panes: Array<{ id: string }>,
  defaultLayout: WorkspaceLayoutMode = 'split'
): WorkspaceLayoutState {
  const base = buildInitialState(panes, defaultLayout);
  if (!raw || typeof raw !== 'object') return base;

  const validIds = panes.map((p) => p.id);
  const validSet = new Set(validIds);

  const savedOrder = Array.isArray(raw.order)
    ? raw.order.filter((id: unknown): id is string => typeof id === 'string' && validSet.has(id))
    : [];
  const order = [...savedOrder, ...validIds.filter((id) => !savedOrder.includes(id))];

  const hidden = Array.isArray(raw.hidden)
    ? raw.hidden.filter((id: unknown): id is string => typeof id === 'string' && validSet.has(id))
    : [];
  const visibleIds = order.filter((id) => !hidden.includes(id));
  const safeHidden = visibleIds.length > 0 ? hidden : [];

  const mode: WorkspaceLayoutMode = ['split', 'columns', 'rows', 'tabs', 'free'].includes(raw.mode)
    ? raw.mode
    : base.mode;

  const rawSnapped: SnappedPane[] =
    mode !== 'free' && Array.isArray(raw.snapped)
      ? raw.snapped
          .filter(
            (s: any) => s && typeof s.id === 'string' && validSet.has(s.id) && EDGE_SIDES.has(s.side)
          )
          .map((s: any) => ({
            id: s.id as string,
            side: s.side as EdgeSide,
            size: clamp(Number(s.size) || 46, 18, 76),
          }))
      : [];
  const snappedSet = new Set(rawSnapped.map((s) => s.id));

  const rawFloating = Array.isArray(raw.floating)
    ? raw.floating.filter(
        (id: unknown): id is string => typeof id === 'string' && validSet.has(id) && !snappedSet.has(id)
      )
    : [];
  const floating = mode === 'free' ? [...order] : rawFloating;

  const rawZ = Array.isArray(raw.zOrder)
    ? raw.zOrder.filter((id: unknown): id is string => typeof id === 'string' && validSet.has(id))
    : [];
  const zOrder = [...rawZ, ...validIds.filter((id) => !rawZ.includes(id))];

  const sanitizeSizeList = (rawList: unknown, fallback: number[]): number[] => {
    if (!Array.isArray(rawList) || rawList.length !== validIds.length) return fallback;
    const nums = rawList.map((n) => Number(n));
    return nums.every((n) => Number.isFinite(n) && n > 0) ? nums : fallback;
  };

  const sanitizePrevRect = (
    p: unknown
  ): { x: number; y: number; w: number; h: number } | null => {
    if (!p || typeof p !== 'object') return null;
    const r = p as Record<string, unknown>;
    const x = Number(r.x);
    const y = Number(r.y);
    const w = Number(r.w);
    const h = Number(r.h);
    if (![x, y, w, h].every(Number.isFinite)) return null;
    return {
      x: clamp(x, 0, 88),
      y: clamp(y, 0, 86),
      w: clamp(w, 22, 100),
      h: clamp(h, 22, 100),
    };
  };

  const floats: Record<string, FloatRect> = { ...base.floats };
  if (raw.floats && typeof raw.floats === 'object') {
    validIds.forEach((id) => {
      const f = raw.floats[id];
      if (f && typeof f === 'object') {
        floats[id] = {
          ...floats[id],
          x: clamp(Number(f.x) || 0, -40, 94),
          y: clamp(Number(f.y) || 0, 0, 91),
          w: clamp(Number(f.w) || 48, 20, 100),
          h: clamp(Number(f.h) || 60, 20, 100),
          opacity: clamp(Number(f.opacity) || 1, 0.55, 1),
          maximized: Boolean(f.maximized),
          prevRect: sanitizePrevRect(f.prevRect),
        };
      }
    });
  }

  return {
    mode,
    order,
    hidden: safeHidden,
    floating,
    snapped: rawSnapped,
    zOrder,
    activeTabId: validSet.has(raw.activeTabId) ? raw.activeTabId : order[0] || '',
    splitMain: clamp(Number(raw.splitMain) || 47, 22, 78),
    splitSub: clamp(Number(raw.splitSub) || 56, 20, 80),
    colSizes: sanitizeSizeList(raw.colSizes, base.colSizes),
    rowSizes: sanitizeSizeList(raw.rowSizes, base.rowSizes),
    floats,
  };
}

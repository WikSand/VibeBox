import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Columns2,
  Columns3,
  Rows2,
  AppWindow,
  Layers,
  GripVertical,
  ArrowLeft,
  ArrowRight,
  PictureInPicture2,
  Pin,
  X,
  RotateCcw,
  Eye,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
  PanelTop,
  PanelBottom,
  Droplet,
  ArrowLeftRight,
} from 'lucide-react';

const LAYOUT_STORAGE_PREFIX = 'vibebox_ws_layout_v2_';

const SNAP_PRESETS = {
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

const SIDE_LABELS = {
  top: 'сверху',
  bottom: 'снизу',
  left: 'слева',
  right: 'справа',
};

const EDGE_SIDES = new Set(['top', 'bottom', 'left', 'right']);

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function detectSnapZone(clientX, clientY, stageRect, allowCorners = true) {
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

function applyEdgeMagnetism(x, y, w, h, otherRects = []) {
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

/**
 * Computes non-overlapping rects for all OTHER visible floating windows
 * so that everything "underneath" a snapped window lifts/shifts and fits
 * cleanly into the exact remaining space.
 */
function computeRemainingFloatRects(preset, otherIds) {
  const result = {};
  const n = otherIds.length;
  if (n === 0) return result;

  const tileHorizontal = (ids, box) => {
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

  const tileVertical = (ids, box) => {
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

function makeDefaultRect(index, total) {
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

function buildInitialState(panes, defaultLayout) {
  const ids = panes.map((p) => p.id);
  const floats = {};
  ids.forEach((id, idx) => {
    floats[id] = {
      ...makeDefaultRect(idx, ids.length),
      opacity: 1,
      maximized: false,
      prevRect: null,
    };
  });
  return {
    mode: defaultLayout || 'split', // split | columns | rows | tabs | free
    order: ids,
    hidden: [],
    floating: defaultLayout === 'free' ? [...ids] : [],
    snapped: [], // [{ id, side: 'top'|'bottom'|'left'|'right', size: 46 }]
    zOrder: [...ids],
    activeTabId: ids[0] || '',
    splitMain: 47,
    splitSub: 56,
    colSizes: ids.map(() => Math.round((100 / Math.max(1, ids.length)) * 10) / 10),
    rowSizes: ids.map(() => Math.round((100 / Math.max(1, ids.length)) * 10) / 10),
    floats,
  };
}

function reconcileState(raw, panes, defaultLayout) {
  const base = buildInitialState(panes, defaultLayout);
  if (!raw || typeof raw !== 'object') return base;

  const validIds = panes.map((p) => p.id);
  const validSet = new Set(validIds);

  const savedOrder = Array.isArray(raw.order) ? raw.order.filter((id) => validSet.has(id)) : [];
  const order = [...savedOrder, ...validIds.filter((id) => !savedOrder.includes(id))];

  const hidden = Array.isArray(raw.hidden) ? raw.hidden.filter((id) => validSet.has(id)) : [];
  const visibleIds = order.filter((id) => !hidden.includes(id));
  const safeHidden = visibleIds.length > 0 ? hidden : [];

  const mode = ['split', 'columns', 'rows', 'tabs', 'free'].includes(raw.mode)
    ? raw.mode
    : base.mode;

  const rawSnapped =
    mode !== 'free' && Array.isArray(raw.snapped)
      ? raw.snapped
          .filter((s) => s && validSet.has(s.id) && EDGE_SIDES.has(s.side))
          .map((s) => ({
            id: s.id,
            side: s.side,
            size: clamp(Number(s.size) || 46, 18, 76),
          }))
      : [];
  const snappedSet = new Set(rawSnapped.map((s) => s.id));

  const rawFloating = Array.isArray(raw.floating)
    ? raw.floating.filter((id) => validSet.has(id) && !snappedSet.has(id))
    : [];
  const floating = mode === 'free' ? [...order] : rawFloating;

  const rawZ = Array.isArray(raw.zOrder) ? raw.zOrder.filter((id) => validSet.has(id)) : [];
  const zOrder = [...rawZ, ...validIds.filter((id) => !rawZ.includes(id))];

  const floats = { ...base.floats };
  if (raw.floats && typeof raw.floats === 'object') {
    validIds.forEach((id) => {
      const f = raw.floats[id];
      if (f && typeof f === 'object') {
        floats[id] = {
          ...floats[id],
          x: clamp(Number(f.x) || 0, 0, 88),
          y: clamp(Number(f.y) || 0, 0, 86),
          w: clamp(Number(f.w) || 48, 22, 100),
          h: clamp(Number(f.h) || 60, 22, 100),
          opacity: clamp(Number(f.opacity) || 1, 0.55, 1),
          maximized: Boolean(f.maximized),
          prevRect: f.prevRect || null,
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
    colSizes:
      Array.isArray(raw.colSizes) && raw.colSizes.length === validIds.length
        ? raw.colSizes
        : base.colSizes,
    rowSizes:
      Array.isArray(raw.rowSizes) && raw.rowSizes.length === validIds.length
        ? raw.rowSizes
        : base.rowSizes,
    floats,
  };
}

function loadSavedLayout(storageKey, panes, defaultLayout) {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_PREFIX + storageKey);
    if (raw) {
      return reconcileState(JSON.parse(raw), panes, defaultLayout);
    }
  } catch {
    // ignore storage errors
  }
  return buildInitialState(panes, defaultLayout);
}

export default function WorkspaceCanvas({
  storageKey = 'default',
  panes = [],
  defaultLayout = 'split',
  isCompact = false,
  toolbarExtra = null,
}) {
  const paneSig = panes.map((p) => p.id).join('|');
  const stageRef = useRef(null);
  const subStackRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);
  const [snapPreview, setSnapPreview] = useState(null);

  const [ws, setWs] = useState(() => loadSavedLayout(storageKey, panes, defaultLayout));

  useEffect(() => {
    setWs(loadSavedLayout(storageKey, panes, defaultLayout));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, paneSig]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(LAYOUT_STORAGE_PREFIX + storageKey, JSON.stringify(ws));
      } catch {
        // ignore quota error
      }
    }, 250);
    return () => clearTimeout(t);
  }, [storageKey, ws]);

  const paneMap = useMemo(() => {
    const m = new Map();
    panes.forEach((p) => m.set(p.id, p));
    return m;
  }, [panes]);

  const orderedVisible = useMemo(
    () => ws.order.filter((id) => paneMap.has(id) && !ws.hidden.includes(id)),
    [ws.order, ws.hidden, paneMap]
  );

  const effectiveMode = isCompact ? 'tabs' : ws.mode;

  const activeSnapped = useMemo(() => {
    if (isCompact || effectiveMode === 'free') return [];
    return (ws.snapped || []).filter((s) => paneMap.has(s.id) && !ws.hidden.includes(s.id));
  }, [isCompact, effectiveMode, ws.snapped, ws.hidden, paneMap]);

  const snappedIdSet = useMemo(() => new Set(activeSnapped.map((s) => s.id)), [activeSnapped]);

  const floatingIds = useMemo(() => {
    if (isCompact) return [];
    if (effectiveMode === 'free') return orderedVisible;
    return orderedVisible.filter((id) => ws.floating.includes(id) && !snappedIdSet.has(id));
  }, [isCompact, effectiveMode, orderedVisible, ws.floating, snappedIdSet]);

  const dockedIds = useMemo(() => {
    if (isCompact) return orderedVisible;
    if (effectiveMode === 'free') return [];
    return orderedVisible.filter((id) => !ws.floating.includes(id) && !snappedIdSet.has(id));
  }, [isCompact, effectiveMode, orderedVisible, ws.floating, snappedIdSet]);

  const canHideAny = orderedVisible.length > 1;

  const bringToFront = useCallback((id) => {
    setWs((prev) => {
      if (prev.zOrder[prev.zOrder.length - 1] === id) return prev;
      return {
        ...prev,
        zOrder: [...prev.zOrder.filter((x) => x !== id), id],
      };
    });
  }, []);

  const setMode = useCallback((nextMode) => {
    setWs((prev) => {
      if (nextMode === 'free') {
        const nextFloats = { ...prev.floats };
        prev.order.forEach((id, idx) => {
          if (!nextFloats[id]) {
            nextFloats[id] = {
              ...makeDefaultRect(idx, prev.order.length),
              opacity: 1,
              maximized: false,
              prevRect: null,
            };
          }
        });
        return {
          ...prev,
          mode: 'free',
          floating: [...prev.order],
          snapped: [],
          floats: nextFloats,
        };
      }
      return {
        ...prev,
        mode: nextMode,
        floating: prev.mode === 'free' ? [] : prev.floating,
        snapped: [],
      };
    });
  }, []);

  const toggleFloat = useCallback((id) => {
    setWs((prev) => {
      const isFl = prev.mode === 'free' || prev.floating.includes(id);
      if (isFl) {
        const remainingFloat = prev.floating.filter((x) => x !== id);
        return {
          ...prev,
          mode: prev.mode === 'free' ? 'split' : prev.mode,
          floating: remainingFloat,
          snapped: (prev.snapped || []).filter((s) => s.id !== id),
          hidden: prev.hidden.filter((x) => x !== id),
        };
      }
      const nextFloats = { ...prev.floats };
      if (!nextFloats[id]) {
        nextFloats[id] = {
          x: 24,
          y: 12,
          w: 52,
          h: 68,
          opacity: 1,
          maximized: false,
          prevRect: null,
        };
      }
      return {
        ...prev,
        floating: [...prev.floating.filter((x) => x !== id), id],
        snapped: (prev.snapped || []).filter((s) => s.id !== id),
        hidden: prev.hidden.filter((x) => x !== id),
        zOrder: [...prev.zOrder.filter((x) => x !== id), id],
        floats: nextFloats,
      };
    });
  }, []);

  const unSnapToGrid = useCallback((id) => {
    setWs((prev) => ({
      ...prev,
      snapped: (prev.snapped || []).filter((s) => s.id !== id),
      floating: prev.floating.filter((x) => x !== id),
      hidden: prev.hidden.filter((x) => x !== id),
    }));
  }, []);

  /**
   * Snaps a pane to an edge (top/bottom/left/right) or corner:
   * - In hybrid/tiled modes: edge-snaps into `ws.snapped` so everything underneath
   *   automatically lifts/shifts and resizes to fit the exact remaining space!
   * - In `free` mode: snaps the window AND automatically reflows all other visible
   *   floating windows into the remaining non-overlapping space!
   */
  const snapFloat = useCallback((id, preset) => {
    setWs((prev) => {
      // Hybrid / Tiled mode: real edge docking with automatic remaining-space reflow!
      if (prev.mode !== 'free' && EDGE_SIDES.has(preset)) {
        const existing = (prev.snapped || []).find((s) => s.id === id);
        const keepSize =
          existing &&
          ((existing.side === 'top' || existing.side === 'bottom') ===
            (preset === 'top' || preset === 'bottom'))
            ? existing.size
            : 46;
        const nextSnapped = [
          ...(prev.snapped || []).filter((s) => s.id !== id),
          { id, side: preset, size: keepSize },
        ];
        return {
          ...prev,
          snapped: nextSnapped,
          floating: prev.floating.filter((x) => x !== id),
          hidden: prev.hidden.filter((x) => x !== id),
        };
      }

      // Free mode (or PiP / Maximize / Corner): update floating rect + reflow other floating windows!
      const cur = prev.floats[id] || makeDefaultRect(0, 2);
      const nextFloats = { ...prev.floats };
      let next = { ...cur, maximized: false };

      if (SNAP_PRESETS[preset]) {
        const p = SNAP_PRESETS[preset];
        next = { ...next, x: p.x, y: p.y, w: p.w, h: p.h, prevRect: null };
        nextFloats[id] = next;

        // Reflow all other visible floating windows into the remaining space (except PiP/center)
        if (preset !== 'pip' && preset !== 'center') {
          const otherVisFloat = prev.order.filter(
            (oid) =>
              oid !== id &&
              !prev.hidden.includes(oid) &&
              (prev.mode === 'free' || prev.floating.includes(oid))
          );
          const reflowed = computeRemainingFloatRects(preset, otherVisFloat);
          Object.entries(reflowed).forEach(([oid, box]) => {
            nextFloats[oid] = {
              ...(nextFloats[oid] || { opacity: 1 }),
              ...box,
              maximized: false,
              prevRect: null,
            };
          });
        }
      } else if (preset === 'max') {
        if (cur.maximized && cur.prevRect) {
          next = { ...cur, ...cur.prevRect, maximized: false, prevRect: null };
        } else {
          next = {
            ...cur,
            prevRect: { x: cur.x, y: cur.y, w: cur.w, h: cur.h },
            x: 1,
            y: 1,
            w: 98,
            h: 98,
            maximized: true,
          };
        }
        nextFloats[id] = next;
      }

      return {
        ...prev,
        snapped: (prev.snapped || []).filter((s) => s.id !== id),
        floating: prev.floating.includes(id) ? prev.floating : [...prev.floating, id],
        zOrder: [...prev.zOrder.filter((x) => x !== id), id],
        floats: nextFloats,
      };
    });
  }, []);

  const toggleHide = useCallback((id) => {
    setWs((prev) => {
      const isHidden = prev.hidden.includes(id);
      if (isHidden) {
        return {
          ...prev,
          hidden: prev.hidden.filter((x) => x !== id),
          activeTabId: id,
          zOrder: [...prev.zOrder.filter((x) => x !== id), id],
        };
      }
      const vis = prev.order.filter((x) => !prev.hidden.includes(x));
      if (vis.length <= 1) return prev;
      const nextHidden = [...prev.hidden, id];
      const nextVis = prev.order.filter((x) => !nextHidden.includes(x));
      return {
        ...prev,
        hidden: nextHidden,
        activeTabId: prev.activeTabId === id ? nextVis[0] || '' : prev.activeTabId,
      };
    });
  }, []);

  const moveOrder = useCallback((id, delta) => {
    setWs((prev) => {
      const idx = prev.order.indexOf(id);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.order.length) return prev;
      const next = [...prev.order];
      [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
      return { ...prev, order: next };
    });
  }, []);

  const swapPanes = useCallback((idA, idB) => {
    if (!idA || !idB || idA === idB) return;
    setWs((prev) => {
      const iA = prev.order.indexOf(idA);
      const iB = prev.order.indexOf(idB);
      if (iA < 0 || iB < 0) return prev;
      const next = [...prev.order];
      [next[iA], next[iB]] = [next[iB], next[iA]];
      return { ...prev, order: next };
    });
  }, []);

  const cycleOrder = useCallback(() => {
    setWs((prev) => {
      if (prev.order.length < 2) return prev;
      const next = [...prev.order.slice(1), prev.order[0]];
      return { ...prev, order: next };
    });
  }, []);

  const resetLayout = useCallback(() => {
    setWs(buildInitialState(panes, defaultLayout));
  }, [panes, defaultLayout]);

  const cycleOpacity = useCallback((id) => {
    const steps = [1, 0.86, 0.68];
    setWs((prev) => {
      const cur = prev.floats[id] || makeDefaultRect(0, 2);
      const idx = steps.findIndex((v) => Math.abs((cur.opacity || 1) - v) < 0.06);
      const nextOp = steps[(idx + 1) % steps.length];
      return {
        ...prev,
        floats: { ...prev.floats, [id]: { ...cur, opacity: nextOp } },
      };
    });
  }, []);

  // Pointer drag for edge-snapped splitter (resizes snapped pane AND remaining workspace together!)
  const startEdgeSplitDrag = useCallback(
    (snapItem) => (e) => {
      e.preventDefault();
      const wrap = e.currentTarget.parentElement;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const isVert = snapItem.side === 'top' || snapItem.side === 'bottom';
      document.body.classList.add(isVert ? 'resizing-row' : 'resizing-col');

      const onMove = (ev) => {
        let pct;
        if (snapItem.side === 'top') {
          pct = ((ev.clientY - rect.top) / rect.height) * 100;
        } else if (snapItem.side === 'bottom') {
          pct = ((rect.bottom - ev.clientY) / rect.height) * 100;
        } else if (snapItem.side === 'left') {
          pct = ((ev.clientX - rect.left) / rect.width) * 100;
        } else {
          pct = ((rect.right - ev.clientX) / rect.width) * 100;
        }
        const safePct = clamp(pct, 18, 76);
        setWs((prev) => ({
          ...prev,
          snapped: (prev.snapped || []).map((s) =>
            s.id === snapItem.id ? { ...s, size: safePct } : s
          ),
        }));
      };

      const onUp = () => {
        document.body.classList.remove('resizing-col', 'resizing-row');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    []
  );

  // Dragging an edge-snapped pane's titlebar pops it out into floating mode seamlessly!
  const startSnappedDragOut = useCallback(
    (id) => (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button, input, select, a')) return;
      const stage = stageRef.current;
      if (!stage) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const cardEl = e.currentTarget.closest('.ws-card');
      const stageRect = stage.getBoundingClientRect();
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null;

      let poppedOut = false;
      let baseRect = null;
      let activeSnap = null;

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!poppedOut && dist < 8) return;

        if (!poppedOut) {
          poppedOut = true;
          document.body.classList.add('ws-dragging');
          const wPct = cardRect
            ? clamp((cardRect.width / stageRect.width) * 100, 32, 66)
            : 50;
          const hPct = cardRect
            ? clamp((cardRect.height / stageRect.height) * 100, 30, 68)
            : 56;
          const cursorXPct = ((ev.clientX - stageRect.left) / stageRect.width) * 100;
          const cursorYPct = ((ev.clientY - stageRect.top) / stageRect.height) * 100;
          baseRect = {
            x: clamp(cursorXPct - wPct / 2, 0, 100 - wPct),
            y: clamp(cursorYPct - 2, 0, 90),
            w: wPct,
            h: hPct,
          };

          setWs((prev) => ({
            ...prev,
            snapped: (prev.snapped || []).filter((s) => s.id !== id),
            floating: [...prev.floating.filter((x) => x !== id), id],
            zOrder: [...prev.zOrder.filter((x) => x !== id), id],
            floats: {
              ...prev.floats,
              [id]: {
                ...(prev.floats[id] || { opacity: 1 }),
                ...baseRect,
                maximized: false,
                prevRect: null,
              },
            },
          }));
          return;
        }

        const zone = detectSnapZone(ev.clientX, ev.clientY, stageRect, false);
        if (zone !== activeSnap) {
          activeSnap = zone;
          setSnapPreview(zone);
        }

        const dxPct = ((ev.clientX - startX) / stageRect.width) * 100;
        const dyPct = ((ev.clientY - startY) / stageRect.height) * 100;
        const nx = clamp(baseRect.x + dxPct, -Math.max(0, baseRect.w - 18), 94);
        const ny = clamp(baseRect.y + dyPct, 0, 91);

        setWs((prev) => ({
          ...prev,
          floats: {
            ...prev.floats,
            [id]: { ...(prev.floats[id] || baseRect), x: nx, y: ny, maximized: false },
          },
        }));
      };

      const onUp = () => {
        document.body.classList.remove('ws-dragging');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (poppedOut && activeSnap) {
          snapFloat(id, activeSnap);
        }
        setSnapPreview(null);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [snapFloat]
  );

  // Pointer drag for docked splitters
  const startDockedSplitDrag = useCallback(
    (kind, index = 0) =>
      (e) => {
        e.preventDefault();
        const host = kind === 'sub' ? subStackRef.current : stageRef.current;
        if (!host) return;
        const rect = host.getBoundingClientRect();
        const isRow = kind === 'sub' || kind === 'row';
        document.body.classList.add(isRow ? 'resizing-row' : 'resizing-col');

        const startX = e.clientX;
        const startY = e.clientY;
        const startCols = [...ws.colSizes];
        const startRows = [...ws.rowSizes];

        const onMove = (ev) => {
          if (kind === 'main') {
            const pct = clamp(((ev.clientX - rect.left) / rect.width) * 100, 22, 78);
            setWs((prev) => ({ ...prev, splitMain: pct }));
          } else if (kind === 'sub') {
            const pct = clamp(((ev.clientY - rect.top) / rect.height) * 100, 20, 80);
            setWs((prev) => ({ ...prev, splitSub: pct }));
          } else if (kind === 'col') {
            const dxPct = ((ev.clientX - startX) / rect.width) * 100;
            const totalPair = (startCols[index] || 50) + (startCols[index + 1] || 50);
            const nextA = clamp((startCols[index] || 50) + dxPct, 18, totalPair - 18);
            const nextB = totalPair - nextA;
            const nextSizes = [...startCols];
            nextSizes[index] = nextA;
            nextSizes[index + 1] = nextB;
            setWs((prev) => ({ ...prev, colSizes: nextSizes }));
          } else if (kind === 'row') {
            const dyPct = ((ev.clientY - startY) / rect.height) * 100;
            const totalPair = (startRows[index] || 50) + (startRows[index + 1] || 50);
            const nextA = clamp((startRows[index] || 50) + dyPct, 18, totalPair - 18);
            const nextB = totalPair - nextA;
            const nextSizes = [...startRows];
            nextSizes[index] = nextA;
            nextSizes[index + 1] = nextB;
            setWs((prev) => ({ ...prev, rowSizes: nextSizes }));
          }
        };

        const onUp = () => {
          document.body.classList.remove('resizing-col', 'resizing-row');
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      },
    [ws.colSizes, ws.rowSizes]
  );

  // Pointer drag / 8-way resize for floating overlay windows + Aero Snap + Coupled adjacent resize
  const startFloatInteraction = useCallback(
    (id, action) => (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button, input, select, a')) return;
      e.preventDefault();
      bringToFront(id);

      const stage = stageRef.current;
      if (!stage) return;
      const stageRect = stage.getBoundingClientRect();
      const startRect = ws.floats[id] || makeDefaultRect(0, 2);
      const startX = e.clientX;
      const startY = e.clientY;
      let activeSnap = null;

      const allowCorners = ws.mode === 'free';
      const otherIds = floatingIds.filter((oid) => oid !== id);
      const startOtherRects = {};
      otherIds.forEach((oid) => {
        if (ws.floats[oid]) startOtherRects[oid] = { ...ws.floats[oid] };
      });

      // Detect adjacent aligned floating windows sharing a border (for seamless coupled resize in free mode)
      const TOUCH = 2.6;
      const coupledAbove = [];
      const coupledBelow = [];
      const coupledLeft = [];
      const coupledRight = [];

      if (action === 'n' || action === 's' || action === 'e' || action === 'w') {
        otherIds.forEach((oid) => {
          const r = startOtherRects[oid];
          if (!r) return;
          const overlapX = r.x < startRect.x + startRect.w - 2 && r.x + r.w > startRect.x + 2;
          const overlapY = r.y < startRect.y + startRect.h - 2 && r.y + r.h > startRect.y + 2;
          if (action === 'n' && overlapX && Math.abs(r.y + r.h - startRect.y) <= TOUCH) {
            coupledAbove.push(oid);
          }
          if (action === 's' && overlapX && Math.abs(r.y - (startRect.y + startRect.h)) <= TOUCH) {
            coupledBelow.push(oid);
          }
          if (action === 'w' && overlapY && Math.abs(r.x + r.w - startRect.x) <= TOUCH) {
            coupledLeft.push(oid);
          }
          if (action === 'e' && overlapY && Math.abs(r.x - (startRect.x + startRect.w)) <= TOUCH) {
            coupledRight.push(oid);
          }
        });
      }

      const resizeClass =
        action === 'move'
          ? 'ws-dragging'
          : action === 'n' || action === 's'
          ? 'resizing-row'
          : 'resizing-col';
      document.body.classList.add(resizeClass);

      const onMove = (ev) => {
        const dxPct = ((ev.clientX - startX) / stageRect.width) * 100;
        const dyPct = ((ev.clientY - startY) / stageRect.height) * 100;

        if (action === 'move') {
          const zone = detectSnapZone(ev.clientX, ev.clientY, stageRect, allowCorners);
          if (zone !== activeSnap) {
            activeSnap = zone;
            setSnapPreview(zone);
          }
        }

        setWs((prev) => {
          const nextFloats = { ...prev.floats };
          const cur = nextFloats[id] || startRect;
          let { x, y, w, h } = startRect;

          if (action === 'move') {
            x = clamp(startRect.x + dxPct, -Math.max(0, w - 18), 94);
            y = clamp(startRect.y + dyPct, 0, 91);
            if (!activeSnap) {
              const mag = applyEdgeMagnetism(x, y, w, h, Object.values(startOtherRects));
              x = mag.x;
              y = mag.y;
            }
          } else {
            const MIN = 20;
            if (action.includes('e')) {
              let maxDelta = 100 - (startRect.x + startRect.w);
              coupledRight.forEach((oid) => {
                maxDelta = Math.min(maxDelta, startOtherRects[oid].w - MIN);
              });
              const d = clamp(dxPct, MIN - startRect.w, maxDelta);
              w = startRect.w + d;
              coupledRight.forEach((oid) => {
                const r = startOtherRects[oid];
                nextFloats[oid] = { ...nextFloats[oid], x: r.x + d, w: r.w - d, maximized: false };
              });
            }
            if (action.includes('s')) {
              let maxDelta = 100 - (startRect.y + startRect.h);
              coupledBelow.forEach((oid) => {
                maxDelta = Math.min(maxDelta, startOtherRects[oid].h - MIN);
              });
              const d = clamp(dyPct, MIN - startRect.h, maxDelta);
              h = startRect.h + d;
              coupledBelow.forEach((oid) => {
                const r = startOtherRects[oid];
                nextFloats[oid] = { ...nextFloats[oid], y: r.y + d, h: r.h - d, maximized: false };
              });
            }
            if (action.includes('w')) {
              let minDelta = -startRect.x;
              coupledLeft.forEach((oid) => {
                minDelta = Math.max(minDelta, MIN - startOtherRects[oid].w);
              });
              const d = clamp(dxPct, minDelta, startRect.w - MIN);
              x = startRect.x + d;
              w = startRect.w - d;
              coupledLeft.forEach((oid) => {
                const r = startOtherRects[oid];
                nextFloats[oid] = { ...nextFloats[oid], w: r.w + d, maximized: false };
              });
            }
            if (action.includes('n')) {
              let minDelta = -startRect.y;
              coupledAbove.forEach((oid) => {
                minDelta = Math.max(minDelta, MIN - startOtherRects[oid].h);
              });
              const d = clamp(dyPct, minDelta, startRect.h - MIN);
              y = startRect.y + d;
              h = startRect.h - d;
              coupledAbove.forEach((oid) => {
                const r = startOtherRects[oid];
                nextFloats[oid] = { ...nextFloats[oid], h: r.h + d, maximized: false };
              });
            }
          }

          nextFloats[id] = { ...cur, x, y, w, h, maximized: false };
          return { ...prev, floats: nextFloats };
        });
      };

      const onUp = () => {
        document.body.classList.remove('ws-dragging', 'resizing-col', 'resizing-row');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (activeSnap) {
          snapFloat(id, activeSnap);
          setSnapPreview(null);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [ws.floats, ws.mode, floatingIds, bringToFront, snapFloat]
  );

  const renderEdgeSnappedPane = (snapItem) => {
    const pane = paneMap.get(snapItem.id);
    if (!pane) return null;
    const Icon = pane.icon;

    return (
      <div className="ws-card snapped-edge" style={{ flex: 1 }}>
        <div
          className="ws-card-chrome snapped-chrome"
          onPointerDown={startSnappedDragOut(snapItem.id)}
          title="Потяните за заголовок, чтобы открепить поверх окон или перенести на другой край"
        >
          <div className="ws-card-title">
            <GripVertical size={12} className="ws-grip" />
            <span
              className="ws-accent-dot"
              style={{ background: pane.accent || 'var(--accent)' }}
            />
            {Icon && <Icon size={12} className="ws-title-icon" />}
            <span>{pane.title}</span>
            <span className="ws-float-tag">{SIDE_LABELS[snapItem.side] || snapItem.side}</span>
          </div>

          <div className="ws-card-actions">
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'left' ? 'active' : ''}`}
              onClick={() => snapFloat(snapItem.id, 'left')}
              title="Прилепить слева"
            >
              <PanelLeft size={12} />
            </button>
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'right' ? 'active' : ''}`}
              onClick={() => snapFloat(snapItem.id, 'right')}
              title="Прилепить справа"
            >
              <PanelRight size={12} />
            </button>
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'top' ? 'active' : ''}`}
              onClick={() => snapFloat(snapItem.id, 'top')}
              title="Прилепить сверху"
            >
              <PanelTop size={12} />
            </button>
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'bottom' ? 'active' : ''}`}
              onClick={() => snapFloat(snapItem.id, 'bottom')}
              title="Прилепить снизу"
            >
              <PanelBottom size={12} />
            </button>
            <button
              type="button"
              className="ws-act-btn"
              onClick={() => toggleFloat(snapItem.id)}
              title="Открепить поверх окон"
            >
              <PictureInPicture2 size={12} />
            </button>
            <button
              type="button"
              className="ws-act-btn accent"
              onClick={() => unSnapToGrid(snapItem.id)}
              title="Вернуть в стандартную сетку"
            >
              <Pin size={12} />
            </button>
            {canHideAny && (
              <button
                type="button"
                className="ws-act-btn"
                onClick={() => toggleHide(snapItem.id)}
                title="Скрыть область"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
        <div className="ws-card-body">{pane.content}</div>
      </div>
    );
  };

  const renderDockedPane = (id, styleObj = {}) => {
    const pane = paneMap.get(id);
    if (!pane) return null;
    const Icon = pane.icon;
    const idx = ws.order.indexOf(id);

    return (
      <div
        key={id}
        className={`ws-card ${dropTargetId === id ? 'drop-target' : ''}`}
        style={styleObj}
        onDragOver={(e) => {
          if (draggingId && draggingId !== id) {
            e.preventDefault();
            setDropTargetId(id);
          }
        }}
        onDragLeave={() => {
          if (dropTargetId === id) setDropTargetId(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (draggingId && draggingId !== id) {
            swapPanes(draggingId, id);
          }
          setDraggingId(null);
          setDropTargetId(null);
        }}
      >
        <div
          className="ws-card-chrome"
          draggable={!isCompact && dockedIds.length > 1}
          onDragStart={() => setDraggingId(id)}
          onDragEnd={() => {
            setDraggingId(null);
            setDropTargetId(null);
          }}
        >
          <div className="ws-card-title">
            {!isCompact && dockedIds.length > 1 && (
              <GripVertical size={12} className="ws-grip" />
            )}
            <span
              className="ws-accent-dot"
              style={{ background: pane.accent || 'var(--accent)' }}
            />
            {Icon && <Icon size={12} className="ws-title-icon" />}
            <span>{pane.title}</span>
          </div>

          <div className="ws-card-actions">
            {!isCompact && dockedIds.length > 1 && (
              <>
                <button
                  type="button"
                  className="ws-act-btn"
                  disabled={idx <= 0}
                  onClick={() => moveOrder(id, -1)}
                  title="Переместить область левее / выше"
                >
                  <ArrowLeft size={12} />
                </button>
                <button
                  type="button"
                  className="ws-act-btn"
                  disabled={idx >= ws.order.length - 1}
                  onClick={() => moveOrder(id, 1)}
                  title="Переместить область правее / ниже"
                >
                  <ArrowRight size={12} />
                </button>
              </>
            )}
            {!isCompact && (
              <button
                type="button"
                className="ws-act-btn"
                onClick={() => toggleFloat(id)}
                title="Открепить поверх других окон (свободное перемещение)"
              >
                <PictureInPicture2 size={12} />
              </button>
            )}
            {canHideAny && (
              <button
                type="button"
                className="ws-act-btn"
                onClick={() => toggleHide(id)}
                title={`Скрыть область «${pane.title}»`}
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
        <div className="ws-card-body">{pane.content}</div>
      </div>
    );
  };

  const activeTabSafe = dockedIds.includes(ws.activeTabId) ? ws.activeTabId : dockedIds[0];

  const colCount = dockedIds.length;
  const normalizedColSizes = useMemo(() => {
    if (colCount <= 1) return [100];
    const slice = ws.colSizes.slice(0, colCount);
    const sum = slice.reduce((a, b) => a + (Number(b) || 0), 0) || 100;
    return slice.map((v) => ((Number(v) || 100 / colCount) / sum) * 100);
  }, [ws.colSizes, colCount]);

  const normalizedRowSizes = useMemo(() => {
    if (colCount <= 1) return [100];
    const slice = ws.rowSizes.slice(0, colCount);
    const sum = slice.reduce((a, b) => a + (Number(b) || 0), 0) || 100;
    return slice.map((v) => ((Number(v) || 100 / colCount) / sum) * 100);
  }, [ws.rowSizes, colCount]);

  // Build center docked content
  let centerDockedNode = null;
  if (dockedIds.length > 0) {
    if (effectiveMode === 'tabs') {
      centerDockedNode = (
        <div className="ws-dock-single">{renderDockedPane(activeTabSafe, { flex: 1 })}</div>
      );
    } else if (effectiveMode === 'split') {
      centerDockedNode = (
        <div className="ws-dock-row">
          {dockedIds.length === 1 ? (
            renderDockedPane(dockedIds[0], { flex: 1 })
          ) : dockedIds.length === 2 ? (
            <>
              {renderDockedPane(dockedIds[0], { width: `${ws.splitMain}%`, flexShrink: 0 })}
              <div
                className="ws-splitter v"
                onPointerDown={startDockedSplitDrag('main')}
                title="Изменить ширину областей"
              />
              {renderDockedPane(dockedIds[1], { flex: 1 })}
            </>
          ) : (
            <>
              {renderDockedPane(dockedIds[0], { width: `${ws.splitMain}%`, flexShrink: 0 })}
              <div
                className="ws-splitter v"
                onPointerDown={startDockedSplitDrag('main')}
                title="Изменить ширину областей"
              />
              <div className="ws-dock-col" ref={subStackRef}>
                {renderDockedPane(dockedIds[1], { height: `${ws.splitSub}%`, flexShrink: 0 })}
                <div
                  className="ws-splitter h"
                  onPointerDown={startDockedSplitDrag('sub')}
                  title="Изменить высоту областей"
                />
                {renderDockedPane(dockedIds[2], { flex: 1 })}
              </div>
            </>
          )}
        </div>
      );
    } else if (effectiveMode === 'columns') {
      centerDockedNode = (
        <div className="ws-dock-row">
          {dockedIds.map((id, idx) => (
            <React.Fragment key={id}>
              {idx > 0 && (
                <div
                  className="ws-splitter v"
                  onPointerDown={startDockedSplitDrag('col', idx - 1)}
                  title="Изменить ширину колонок"
                />
              )}
              {renderDockedPane(id, {
                width: `${normalizedColSizes[idx]}%`,
                flex: idx === dockedIds.length - 1 ? 1 : '0 0 auto',
              })}
            </React.Fragment>
          ))}
        </div>
      );
    } else if (effectiveMode === 'rows') {
      centerDockedNode = (
        <div className="ws-dock-col">
          {dockedIds.map((id, idx) => (
            <React.Fragment key={id}>
              {idx > 0 && (
                <div
                  className="ws-splitter h"
                  onPointerDown={startDockedSplitDrag('row', idx - 1)}
                  title="Изменить высоту рядов"
                />
              )}
              {renderDockedPane(id, {
                height: `${normalizedRowSizes[idx]}%`,
                flex: idx === dockedIds.length - 1 ? 1 : '0 0 auto',
              })}
            </React.Fragment>
          ))}
        </div>
      );
    }
  }

  // Wrap center content recursively with any edge-snapped panes so remaining panes ALWAYS fit remaining space!
  let tiledTree = centerDockedNode;
  for (let i = activeSnapped.length - 1; i >= 0; i--) {
    const item = activeSnapped[i];
    const paneEl = renderEdgeSnappedPane(item);
    if (!tiledTree) {
      tiledTree = <div className="ws-dock-single">{paneEl}</div>;
      continue;
    }
    const isVert = item.side === 'top' || item.side === 'bottom';
    const isFirst = item.side === 'top' || item.side === 'left';
    const paneBox = (
      <div
        className="ws-edge-slot"
        style={
          isVert
            ? { height: `${item.size}%`, flexShrink: 0 }
            : { width: `${item.size}%`, flexShrink: 0 }
        }
      >
        {paneEl}
      </div>
    );
    const splitter = (
      <div
        className={`ws-splitter ${isVert ? 'h' : 'v'}`}
        onPointerDown={startEdgeSplitDrag(item)}
        title="Потяните, чтобы изменить размер прикреплённой области"
      />
    );
    const restBox = <div className="ws-edge-rest">{tiledTree}</div>;

    tiledTree = (
      <div className={isVert ? 'ws-dock-col' : 'ws-dock-row'}>
        {isFirst ? (
          <>
            {paneBox}
            {splitter}
            {restBox}
          </>
        ) : (
          <>
            {restBox}
            {splitter}
            {paneBox}
          </>
        )}
      </div>
    );
  }

  const ghostRect = snapPreview ? SNAP_PRESETS[snapPreview] : null;

  return (
    <div className="ws-shell">
      {/* Sleek Workspace Layout & Window Manager Bar */}
      <div className="ws-bar">
        {!isCompact && (
          <div className="ws-layout-group" role="group" aria-label="Режим рабочих областей">
            <button
              type="button"
              className={effectiveMode === 'split' ? 'active' : ''}
              onClick={() => setMode('split')}
              title="Классический сплит"
            >
              <Columns2 size={13} />
              <span>Сплит</span>
            </button>
            {panes.length >= 3 && (
              <button
                type="button"
                className={effectiveMode === 'columns' ? 'active' : ''}
                onClick={() => setMode('columns')}
                title="Все области в 3 колонки рядом"
              >
                <Columns3 size={13} />
                <span>Колонки</span>
              </button>
            )}
            <button
              type="button"
              className={effectiveMode === 'rows' ? 'active' : ''}
              onClick={() => setMode('rows')}
              title="Области друг над другом"
            >
              <Rows2 size={13} />
              <span>Ряды</span>
            </button>
            <button
              type="button"
              className={effectiveMode === 'tabs' ? 'active' : ''}
              onClick={() => setMode('tabs')}
              title="Полноэкранные вкладки"
            >
              <AppWindow size={13} />
              <span>Вкладки</span>
            </button>
            <button
              type="button"
              className={effectiveMode === 'free' ? 'active' : ''}
              onClick={() => setMode('free')}
              title="Свободные окна поверх друг друга"
            >
              <Layers size={13} />
              <span>Поверх окон</span>
            </button>
          </div>
        )}

        <div className="ws-pane-pills">
          {ws.order.map((id) => {
            const pane = paneMap.get(id);
            if (!pane) return null;
            const Icon = pane.icon;
            const isHidden = ws.hidden.includes(id);
            const isSnap = snappedIdSet.has(id);
            const isFloat = !isCompact && !isSnap && (effectiveMode === 'free' || ws.floating.includes(id));
            const isActiveTab = effectiveMode === 'tabs' && activeTabSafe === id && !isFloat && !isSnap;
            return (
              <button
                key={id}
                type="button"
                className={`ws-pane-pill ${isHidden ? 'hidden-pane' : ''} ${
                  isFloat || isSnap ? 'floating-pane' : ''
                } ${isActiveTab ? 'active-tab' : ''}`}
                onClick={() => {
                  if (isHidden) {
                    toggleHide(id);
                  } else if (isFloat) {
                    bringToFront(id);
                  } else if (isSnap) {
                    unSnapToGrid(id);
                  } else if (effectiveMode === 'tabs') {
                    setWs((prev) => ({ ...prev, activeTabId: id }));
                  } else if (!isCompact) {
                    toggleFloat(id);
                  }
                }}
                title={
                  isHidden
                    ? `Показать «${pane.title}»`
                    : isSnap
                    ? `Вернуть «${pane.title}» в общую сетку`
                    : isFloat
                    ? `Поднять «${pane.title}» на передний план`
                    : effectiveMode === 'tabs'
                    ? `Переключиться на «${pane.title}»`
                    : `Открепить «${pane.title}» поверх окон`
                }
              >
                {Icon ? <Icon size={12} /> : <Eye size={12} />}
                <span>{pane.title}</span>
                {(isFloat || isSnap) && !isHidden && (
                  <i className="ws-pill-float-dot" title={isSnap ? 'Прилеплено к краю' : 'Поверх окон'} />
                )}
              </button>
            );
          })}
        </div>

        <div className="ws-bar-right">
          {toolbarExtra}
          {!isCompact && dockedIds.length >= 2 && (
            <button
              type="button"
              className="ws-tool-btn"
              onClick={cycleOrder}
              title="Поменять области местами"
            >
              <ArrowLeftRight size={13} />
            </button>
          )}
          {!isCompact && (
            <button
              type="button"
              className="ws-tool-btn"
              onClick={resetLayout}
              title="Сбросить расположение рабочих областей"
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace Stage */}
      <div
        className={`ws-stage ${effectiveMode === 'free' ? 'free-canvas' : ''}`}
        ref={stageRef}
      >
        {/* === DOCKED + EDGE-SNAPPED LAYER (auto-reflows remaining space!) === */}
        {tiledTree}

        {/* === AERO SNAP GHOST OVERLAY === */}
        {ghostRect && (
          <div
            className="ws-snap-ghost"
            style={{
              left: `${ghostRect.x}%`,
              top: `${ghostRect.y}%`,
              width: `${ghostRect.w}%`,
              height: `${ghostRect.h}%`,
            }}
          >
            <span>{ghostRect.label}</span>
          </div>
        )}

        {/* === FLOATING OVERLAY WINDOWS LAYER (поверх друг друга!) === */}
        {floatingIds.map((id, fallbackIdx) => {
          const pane = paneMap.get(id);
          if (!pane) return null;
          const Icon = pane.icon;
          const rect = ws.floats[id] || makeDefaultRect(fallbackIdx, floatingIds.length);
          const zIdx = 30 + Math.max(0, ws.zOrder.indexOf(id));
          const isTop = ws.zOrder[ws.zOrder.length - 1] === id;

          return (
            <div
              key={id}
              className={`ws-float-win ${isTop ? 'topmost' : ''} ${
                rect.maximized ? 'maximized' : ''
              }`}
              style={{
                left: `${rect.x}%`,
                top: `${rect.y}%`,
                width: `${rect.w}%`,
                height: `${rect.h}%`,
                zIndex: zIdx,
                opacity: rect.opacity ?? 1,
              }}
              onPointerDownCapture={() => bringToFront(id)}
            >
              <div
                className="ws-card-chrome float-chrome"
                onPointerDown={startFloatInteraction(id, 'move')}
                onDoubleClick={() => snapFloat(id, 'max')}
              >
                <div className="ws-card-title">
                  <GripVertical size={12} className="ws-grip" />
                  <span
                    className="ws-accent-dot"
                    style={{ background: pane.accent || 'var(--accent)' }}
                  />
                  {Icon && <Icon size={12} className="ws-title-icon" />}
                  <span>{pane.title}</span>
                  <span className="ws-float-tag">поверх</span>
                </div>

                <div className="ws-card-actions">
                  <button
                    type="button"
                    className="ws-act-btn"
                    onClick={() => snapFloat(id, 'left')}
                    title="Прилепить слева (остальные сдвинутся вправо)"
                  >
                    <PanelLeft size={12} />
                  </button>
                  <button
                    type="button"
                    className="ws-act-btn"
                    onClick={() => snapFloat(id, 'right')}
                    title="Прилепить справа (остальные сдвинутся влево)"
                  >
                    <PanelRight size={12} />
                  </button>
                  <button
                    type="button"
                    className="ws-act-btn"
                    onClick={() => snapFloat(id, 'top')}
                    title="Прилепить сверху (остальные опустятся вниз)"
                  >
                    <PanelTop size={12} />
                  </button>
                  <button
                    type="button"
                    className="ws-act-btn"
                    onClick={() => snapFloat(id, 'bottom')}
                    title="Прилепить снизу (остальные поднимутся вверх)"
                  >
                    <PanelBottom size={12} />
                  </button>
                  <button
                    type="button"
                    className="ws-act-btn"
                    onClick={() => snapFloat(id, 'pip')}
                    title="Свернуть в угол (PiP)"
                  >
                    <PictureInPicture2 size={12} />
                  </button>
                  <button
                    type="button"
                    className={`ws-act-btn ${(rect.opacity || 1) < 0.99 ? 'active' : ''}`}
                    onClick={() => cycleOpacity(id)}
                    title={`Прозрачность окна (${Math.round((rect.opacity || 1) * 100)}%)`}
                  >
                    <Droplet size={12} />
                  </button>
                  <button
                    type="button"
                    className="ws-act-btn"
                    onClick={() => snapFloat(id, 'max')}
                    title={rect.maximized ? 'Восстановить размер' : 'Развернуть окно'}
                  >
                    {rect.maximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                  </button>
                  <button
                    type="button"
                    className="ws-act-btn accent"
                    onClick={() => toggleFloat(id)}
                    title="Закрепить обратно в сетку"
                  >
                    <Pin size={12} />
                  </button>
                  {canHideAny && (
                    <button
                      type="button"
                      className="ws-act-btn"
                      onClick={() => toggleHide(id)}
                      title="Скрыть окно"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="ws-card-body">{pane.content}</div>

              {/* 8-Way Smooth Resize Handles */}
              {!rect.maximized && (
                <>
                  <div
                    className="ws-resize-n"
                    onPointerDown={startFloatInteraction(id, 'n')}
                  />
                  <div
                    className="ws-resize-s"
                    onPointerDown={startFloatInteraction(id, 's')}
                  />
                  <div
                    className="ws-resize-e"
                    onPointerDown={startFloatInteraction(id, 'e')}
                  />
                  <div
                    className="ws-resize-w"
                    onPointerDown={startFloatInteraction(id, 'w')}
                  />
                  <div
                    className="ws-resize-nw"
                    onPointerDown={startFloatInteraction(id, 'nw')}
                  />
                  <div
                    className="ws-resize-ne"
                    onPointerDown={startFloatInteraction(id, 'ne')}
                  />
                  <div
                    className="ws-resize-sw"
                    onPointerDown={startFloatInteraction(id, 'sw')}
                  />
                  <div
                    className="ws-resize-se"
                    onPointerDown={startFloatInteraction(id, 'se')}
                    title="Потяните, чтобы изменить размер окна"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

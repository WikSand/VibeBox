import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type React from 'react';
import {
  EDGE_SIDES,
  SNAP_PRESETS,
  applyEdgeMagnetism,
  buildInitialState,
  clamp,
  computeRemainingFloatRects,
  detectSnapZone,
  makeDefaultRect,
  type FloatRect,
  type SnapPresetKey,
  type SnappedPane,
  type WorkspaceLayoutMode,
  type WorkspaceLayoutState,
  type WorkspacePaneDef,
} from './layoutModel';
import { loadSavedLayout, saveLayoutState } from './layoutStorage';

export function useWorkspaceLayout({
  storageKey,
  panes,
  defaultLayout,
  isCompact,
}: {
  storageKey: string;
  panes: WorkspacePaneDef[];
  defaultLayout: WorkspaceLayoutMode;
  isCompact: boolean;
}) {
  const paneSig = panes.map((p) => p.id).join('|');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const subStackRef = useRef<HTMLDivElement | null>(null);
  const activeDragCleanupRef = useRef<(() => void) | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [snapPreview, setSnapPreview] = useState<SnapPresetKey | null>(null);

  useEffect(() => {
    return () => {
      activeDragCleanupRef.current?.();
      activeDragCleanupRef.current = null;
      document.body.classList.remove('ws-dragging', 'resizing-col', 'resizing-row');
    };
  }, []);

  const [ws, setWs] = useState<WorkspaceLayoutState>(() =>
    loadSavedLayout(storageKey, panes, defaultLayout)
  );

  useEffect(() => {
    setWs(loadSavedLayout(storageKey, panes, defaultLayout));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, paneSig]);

  useEffect(() => {
    const t = setTimeout(() => {
      saveLayoutState(storageKey, ws);
    }, 250);
    return () => clearTimeout(t);
  }, [storageKey, ws]);

  const paneMap = useMemo(() => {
    const m = new Map<string, WorkspacePaneDef>();
    panes.forEach((p) => m.set(p.id, p));
    return m;
  }, [panes]);

  const orderedVisible = useMemo(
    () => ws.order.filter((id) => paneMap.has(id) && !ws.hidden.includes(id)),
    [ws.order, ws.hidden, paneMap]
  );

  const effectiveMode: WorkspaceLayoutMode = isCompact ? 'tabs' : ws.mode;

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

  const bringToFront = useCallback((id: string) => {
    setWs((prev) => {
      if (prev.zOrder[prev.zOrder.length - 1] === id) return prev;
      return {
        ...prev,
        zOrder: [...prev.zOrder.filter((x) => x !== id), id],
      };
    });
  }, []);

  const setMode = useCallback((nextMode: WorkspaceLayoutMode) => {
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

  const toggleFloat = useCallback((id: string) => {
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

  const unSnapToGrid = useCallback((id: string) => {
    setWs((prev) => ({
      ...prev,
      snapped: (prev.snapped || []).filter((s) => s.id !== id),
      floating: prev.floating.filter((x) => x !== id),
      hidden: prev.hidden.filter((x) => x !== id),
    }));
  }, []);

  const snapFloat = useCallback((id: string, preset: SnapPresetKey | 'max') => {
    setWs((prev) => {
      if (prev.mode !== 'free' && EDGE_SIDES.has(preset)) {
        const side = preset as SnappedPane['side'];
        const existing = (prev.snapped || []).find((s) => s.id === id);
        const keepSize =
          existing &&
          ((existing.side === 'top' || existing.side === 'bottom') ===
            (side === 'top' || side === 'bottom'))
            ? existing.size
            : 46;
        const nextSnapped: SnappedPane[] = [
          ...(prev.snapped || []).filter((s) => s.id !== id),
          { id, side, size: keepSize },
        ];
        return {
          ...prev,
          snapped: nextSnapped,
          floating: prev.floating.filter((x) => x !== id),
          hidden: prev.hidden.filter((x) => x !== id),
        };
      }

      const cur = prev.floats[id] || makeDefaultRect(0, 2);
      const nextFloats = { ...prev.floats };
      let next: FloatRect = { ...cur, maximized: false };

      if (preset !== 'max' && SNAP_PRESETS[preset]) {
        const p = SNAP_PRESETS[preset];
        next = { ...next, x: p.x, y: p.y, w: p.w, h: p.h, prevRect: null };
        nextFloats[id] = next;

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

  const toggleHide = useCallback((id: string) => {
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

  const moveOrder = useCallback((id: string, delta: number) => {
    setWs((prev) => {
      const idx = prev.order.indexOf(id);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.order.length) return prev;
      const next = [...prev.order];
      [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
      return { ...prev, order: next };
    });
  }, []);

  const swapPanes = useCallback((idA: string, idB: string) => {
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
      return { ...prev, order: [...prev.order.slice(1), prev.order[0]] };
    });
  }, []);

  const resetLayout = useCallback(() => {
    setWs(buildInitialState(panes, defaultLayout));
  }, [panes, defaultLayout]);

  const setActiveTabId = useCallback((id: string) => {
    setWs((prev) => ({ ...prev, activeTabId: id }));
  }, []);

  const cycleOpacity = useCallback((id: string) => {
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

  const startEdgeSplitDrag = useCallback(
    (snapItem: SnappedPane) => (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const wrap = e.currentTarget.parentElement;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      activeDragCleanupRef.current?.();
      const isVert = snapItem.side === 'top' || snapItem.side === 'bottom';
      document.body.classList.add(isVert ? 'resizing-row' : 'resizing-col');

      const onMove = (ev: PointerEvent) => {
        let pct: number;
        if (snapItem.side === 'top') pct = ((ev.clientY - rect.top) / rect.height) * 100;
        else if (snapItem.side === 'bottom') pct = ((rect.bottom - ev.clientY) / rect.height) * 100;
        else if (snapItem.side === 'left') pct = ((ev.clientX - rect.left) / rect.width) * 100;
        else pct = ((rect.right - ev.clientX) / rect.width) * 100;

        const safePct = clamp(pct, 18, 76);
        setWs((prev) => ({
          ...prev,
          snapped: (prev.snapped || []).map((s) =>
            s.id === snapItem.id ? { ...s, size: safePct } : s
          ),
        }));
      };

      const cleanup = () => {
        document.body.classList.remove('resizing-col', 'resizing-row');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', cleanup);
        window.removeEventListener('pointercancel', cleanup);
        if (activeDragCleanupRef.current === cleanup) activeDragCleanupRef.current = null;
      };

      activeDragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', cleanup);
      window.addEventListener('pointercancel', cleanup);
    },
    []
  );

  const startSnappedDragOut = useCallback(
    (id: string) => (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('button, input, select, a')) return;
      const stage = stageRef.current;
      if (!stage) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const cardEl = e.currentTarget.closest('.ws-card');
      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width <= 0 || stageRect.height <= 0) return;
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null;

      activeDragCleanupRef.current?.();
      let poppedOut = false;
      let baseRect: FloatRect | null = null;
      let activeSnap: SnapPresetKey | null = null;

      const onMove = (ev: PointerEvent) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!poppedOut && dist < 8) return;

        if (!poppedOut) {
          poppedOut = true;
          document.body.classList.add('ws-dragging');
          const wPct = cardRect ? clamp((cardRect.width / stageRect.width) * 100, 32, 66) : 50;
          const hPct = cardRect ? clamp((cardRect.height / stageRect.height) * 100, 30, 68) : 56;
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
                ...baseRect!,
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

        if (!baseRect) return;
        const dxPct = ((ev.clientX - startX) / stageRect.width) * 100;
        const dyPct = ((ev.clientY - startY) / stageRect.height) * 100;
        const nx = clamp(baseRect.x + dxPct, -Math.max(0, baseRect.w - 18), 94);
        const ny = clamp(baseRect.y + dyPct, 0, 91);

        setWs((prev) => ({
          ...prev,
          floats: {
            ...prev.floats,
            [id]: { ...(prev.floats[id] || baseRect!), x: nx, y: ny, maximized: false },
          },
        }));
      };

      const finish = (applySnap: boolean) => {
        document.body.classList.remove('ws-dragging');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        if (activeDragCleanupRef.current === onCancel) activeDragCleanupRef.current = null;
        if (applySnap && poppedOut && activeSnap) {
          snapFloat(id, activeSnap);
        }
        setSnapPreview(null);
      };

      const onUp = () => finish(true);
      const onCancel = () => finish(false);

      activeDragCleanupRef.current = onCancel;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [snapFloat]
  );

  const startDockedSplitDrag = useCallback(
    (kind: 'main' | 'sub' | 'col' | 'row', index = 0) =>
      (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault();
        const host =
          kind === 'sub'
            ? subStackRef.current
            : e.currentTarget.parentElement || stageRef.current;
        if (!host) return;
        const rect = host.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        activeDragCleanupRef.current?.();
        const isRow = kind === 'sub' || kind === 'row';
        document.body.classList.add(isRow ? 'resizing-row' : 'resizing-col');

        const startX = e.clientX;
        const startY = e.clientY;
        const startCols = [...ws.colSizes];
        const startRows = [...ws.rowSizes];

        const onMove = (ev: PointerEvent) => {
          if (kind === 'main') {
            const pct = clamp(((ev.clientX - rect.left) / rect.width) * 100, 22, 78);
            setWs((prev) => ({ ...prev, splitMain: pct }));
          } else if (kind === 'sub') {
            const pct = clamp(((ev.clientY - rect.top) / rect.height) * 100, 20, 80);
            setWs((prev) => ({ ...prev, splitSub: pct }));
          } else if (kind === 'col') {
            const totalColsSum = startCols.reduce((a, b) => a + (Number(b) || 0), 0) || 100;
            const scale = totalColsSum / 100;
            const dxPct = ((ev.clientX - startX) / rect.width) * 100 * scale;
            const totalPair = (startCols[index] || 50) + (startCols[index + 1] || 50);
            const minSide = Math.min(18, totalPair / 2);
            const nextA = clamp((startCols[index] || 50) + dxPct, minSide, totalPair - minSide);
            const nextSizes = [...startCols];
            nextSizes[index] = nextA;
            nextSizes[index + 1] = totalPair - nextA;
            setWs((prev) => ({ ...prev, colSizes: nextSizes }));
          } else if (kind === 'row') {
            const totalRowsSum = startRows.reduce((a, b) => a + (Number(b) || 0), 0) || 100;
            const scale = totalRowsSum / 100;
            const dyPct = ((ev.clientY - startY) / rect.height) * 100 * scale;
            const totalPair = (startRows[index] || 50) + (startRows[index + 1] || 50);
            const minSide = Math.min(18, totalPair / 2);
            const nextA = clamp((startRows[index] || 50) + dyPct, minSide, totalPair - minSide);
            const nextSizes = [...startRows];
            nextSizes[index] = nextA;
            nextSizes[index + 1] = totalPair - nextA;
            setWs((prev) => ({ ...prev, rowSizes: nextSizes }));
          }
        };

        const cleanup = () => {
          document.body.classList.remove('resizing-col', 'resizing-row');
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', cleanup);
          window.removeEventListener('pointercancel', cleanup);
          if (activeDragCleanupRef.current === cleanup) activeDragCleanupRef.current = null;
        };

        activeDragCleanupRef.current = cleanup;
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', cleanup);
        window.addEventListener('pointercancel', cleanup);
      },
    [ws.colSizes, ws.rowSizes]
  );

  const startFloatInteraction = useCallback(
    (id: string, action: string) => (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('button, input, select, a')) return;
      e.preventDefault();
      bringToFront(id);

      const stage = stageRef.current;
      if (!stage) return;
      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width <= 0 || stageRect.height <= 0) return;

      activeDragCleanupRef.current?.();
      const startRect = ws.floats[id] || makeDefaultRect(0, 2);
      const startX = e.clientX;
      const startY = e.clientY;
      let activeSnap: SnapPresetKey | null = null;

      const allowCorners = ws.mode === 'free';
      const otherIds = floatingIds.filter((oid) => oid !== id);
      const startOtherRects: Record<string, FloatRect> = {};
      otherIds.forEach((oid) => {
        if (ws.floats[oid]) startOtherRects[oid] = { ...ws.floats[oid] };
      });

      const TOUCH = 2.6;
      const coupledAbove: string[] = [];
      const coupledBelow: string[] = [];
      const coupledLeft: string[] = [];
      const coupledRight: string[] = [];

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

      const onMove = (ev: PointerEvent) => {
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
              const minD = MIN - startRect.w;
              const safeMax = Math.max(minD, maxDelta);
              const d = clamp(dxPct, minD, safeMax);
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
              const minD = MIN - startRect.h;
              const safeMax = Math.max(minD, maxDelta);
              const d = clamp(dyPct, minD, safeMax);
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
              const maxD = startRect.w - MIN;
              const safeMin = Math.min(minDelta, maxD);
              const d = clamp(dxPct, safeMin, maxD);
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
              const maxD = startRect.h - MIN;
              const safeMin = Math.min(minDelta, maxD);
              const d = clamp(dyPct, safeMin, maxD);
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

      const finish = (applySnap: boolean) => {
        document.body.classList.remove('ws-dragging', 'resizing-col', 'resizing-row');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        if (activeDragCleanupRef.current === onCancel) activeDragCleanupRef.current = null;
        if (applySnap && activeSnap) {
          snapFloat(id, activeSnap);
          setSnapPreview(null);
        }
      };

      const onUp = () => finish(true);
      const onCancel = () => finish(false);

      activeDragCleanupRef.current = onCancel;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [ws.floats, ws.mode, floatingIds, bringToFront, snapFloat]
  );

  return {
    ws,
    stageRef,
    subStackRef,
    paneMap,
    effectiveMode,
    activeSnapped,
    snappedIdSet,
    floatingIds,
    dockedIds,
    canHideAny,
    activeTabSafe,
    normalizedColSizes,
    normalizedRowSizes,
    draggingId,
    setDraggingId,
    dropTargetId,
    setDropTargetId,
    snapPreview,
    bringToFront,
    setMode,
    toggleFloat,
    unSnapToGrid,
    snapFloat,
    toggleHide,
    moveOrder,
    swapPanes,
    cycleOrder,
    resetLayout,
    setActiveTabId,
    cycleOpacity,
    startEdgeSplitDrag,
    startSnappedDragOut,
    startDockedSplitDrag,
    startFloatInteraction,
  };
}

import { describe, it, expect } from 'vitest';
import {
  applyEdgeMagnetism,
  buildInitialState,
  computeRemainingFloatRects,
  detectSnapZone,
  reconcileState,
} from '@/shared/workspace/layoutModel';

describe('shared/workspace layoutModel', () => {
  const panes = [{ id: 'lesson' }, { id: 'editor' }, { id: 'preview' }];

  it('builds initial state and reconciles stale saved layout safely', () => {
    const init = buildInitialState(panes, 'split');
    expect(init.order).toEqual(['lesson', 'editor', 'preview']);
    expect(init.mode).toBe('split');

    const reconciled = reconcileState(
      {
        mode: 'columns',
        order: ['preview', 'ghost-pane'],
        hidden: ['lesson', 'editor', 'preview'],
        snapped: [{ id: 'preview', side: 'right', size: 999 }],
      },
      panes,
      'split'
    );

    expect(reconciled.order).toEqual(['preview', 'lesson', 'editor']);
    expect(reconciled.hidden).toEqual([]);
    expect(reconciled.snapped[0].size).toBe(76);
  });

  it('detects snap zones at edges and corners', () => {
    const stage = { left: 0, top: 0, width: 1000, height: 800 };
    expect(detectSnapZone(5, 400, stage, true)).toBe('left');
    expect(detectSnapZone(995, 400, stage, true)).toBe('right');
    expect(detectSnapZone(10, 10, stage, true)).toBe('tl');
    expect(detectSnapZone(500, 400, stage, true)).toBeNull();
  });

  it('computes non-overlapping remaining float rects and applies edge magnetism', () => {
    const reflowed = computeRemainingFloatRects('left', ['editor', 'preview']);
    expect(reflowed.editor.x).toBe(50.5);
    expect(reflowed.preview.x).toBe(50.5);
    expect(reflowed.editor.y).toBe(1);
    expect(reflowed.preview.y).toBeGreaterThan(40);

    const snapped = applyEdgeMagnetism(1.8, 2.1, 40, 40, []);
    expect(snapped).toEqual({ x: 1, y: 1 });
  });

  it('sanitizes NaN/negative colSizes, rowSizes, and prevRect in reconcileState', () => {
    const base = buildInitialState(panes, 'columns');
    const reconciled = reconcileState(
      {
        colSizes: [Number.NaN, -10, 50],
        rowSizes: [0, 50, 50],
        floats: {
          lesson: {
            x: 10,
            y: 10,
            w: 40,
            h: 40,
            opacity: 1,
            maximized: true,
            prevRect: { x: Number.NaN, y: 10, w: 40, h: 40 },
          },
        },
      },
      panes,
      'columns'
    );
    expect(reconciled.colSizes).toEqual(base.colSizes);
    expect(reconciled.rowSizes).toEqual(base.rowSizes);
    expect(reconciled.floats.lesson.prevRect).toBeNull();
  });
});

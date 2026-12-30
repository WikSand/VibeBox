import type React from 'react';
import {
  SNAP_PRESETS,
  makeDefaultRect,
  type WorkspaceLayoutMode,
  type WorkspacePaneDef,
} from './layoutModel';
import { useWorkspaceLayout } from './useWorkspaceLayout';
import WorkspaceToolbar from './WorkspaceToolbar';
import DockedLayoutView from './DockedLayoutView';
import FloatingPaneWindow from './FloatingPaneWindow';

export type { WorkspacePaneDef, WorkspaceLayoutMode };

interface WorkspaceCanvasProps {
  storageKey?: string;
  panes?: WorkspacePaneDef[];
  defaultLayout?: WorkspaceLayoutMode;
  isCompact?: boolean;
  toolbarExtra?: React.ReactNode;
}

export default function WorkspaceCanvas({
  storageKey = 'default',
  panes = [],
  defaultLayout = 'split',
  isCompact = false,
  toolbarExtra = null,
}: WorkspaceCanvasProps) {
  const layout = useWorkspaceLayout({
    storageKey,
    panes,
    defaultLayout,
    isCompact,
  });

  const ghostRect = layout.snapPreview ? SNAP_PRESETS[layout.snapPreview] : null;

  return (
    <div className="ws-shell">
      <WorkspaceToolbar
        isCompact={isCompact}
        panesCount={panes.length}
        effectiveMode={layout.effectiveMode}
        ws={layout.ws}
        paneMap={layout.paneMap}
        snappedIdSet={layout.snappedIdSet}
        dockedIds={layout.dockedIds}
        activeTabSafe={layout.activeTabSafe}
        toolbarExtra={toolbarExtra}
        onSetMode={layout.setMode}
        onToggleHide={layout.toggleHide}
        onBringToFront={layout.bringToFront}
        onUnSnapToGrid={layout.unSnapToGrid}
        onSelectTab={layout.setActiveTabId}
        onToggleFloat={layout.toggleFloat}
        onCycleOrder={layout.cycleOrder}
        onResetLayout={layout.resetLayout}
      />

      <div
        className={`ws-stage ${layout.effectiveMode === 'free' ? 'free-canvas' : ''}`}
        ref={layout.stageRef}
      >
        <DockedLayoutView
          ws={layout.ws}
          effectiveMode={layout.effectiveMode}
          isCompact={isCompact}
          paneMap={layout.paneMap}
          dockedIds={layout.dockedIds}
          activeSnapped={layout.activeSnapped}
          activeTabSafe={layout.activeTabSafe}
          canHideAny={layout.canHideAny}
          normalizedColSizes={layout.normalizedColSizes}
          normalizedRowSizes={layout.normalizedRowSizes}
          draggingId={layout.draggingId}
          dropTargetId={layout.dropTargetId}
          subStackRef={layout.subStackRef}
          onSetDraggingId={layout.setDraggingId}
          onSetDropTargetId={layout.setDropTargetId}
          onSwapPanes={layout.swapPanes}
          onMoveOrder={layout.moveOrder}
          onToggleFloat={layout.toggleFloat}
          onToggleHide={layout.toggleHide}
          onSnapFloat={layout.snapFloat}
          onUnSnapToGrid={layout.unSnapToGrid}
          onStartEdgeSplitDrag={layout.startEdgeSplitDrag}
          onStartSnappedDragOut={layout.startSnappedDragOut}
          onStartDockedSplitDrag={layout.startDockedSplitDrag}
        />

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

        {layout.floatingIds.map((id, fallbackIdx) => {
          const pane = layout.paneMap.get(id);
          if (!pane) return null;
          const rect =
            layout.ws.floats[id] || makeDefaultRect(fallbackIdx, layout.floatingIds.length);
          const zIdx = 30 + Math.max(0, layout.ws.zOrder.indexOf(id));
          const isTop = layout.ws.zOrder[layout.ws.zOrder.length - 1] === id;

          return (
            <FloatingPaneWindow
              key={id}
              pane={pane}
              rect={rect}
              zIndex={zIdx}
              isTop={isTop}
              canHideAny={layout.canHideAny}
              onBringToFront={() => layout.bringToFront(id)}
              onStartInteraction={(action) => layout.startFloatInteraction(id, action)}
              onSnap={(preset) => layout.snapFloat(id, preset)}
              onCycleOpacity={() => layout.cycleOpacity(id)}
              onToggleFloat={() => layout.toggleFloat(id)}
              onToggleHide={() => layout.toggleHide(id)}
            />
          );
        })}
      </div>
    </div>
  );
}

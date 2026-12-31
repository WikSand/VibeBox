import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  PanelBottom,
  PanelLeft,
  PanelRight,
  PanelTop,
  PictureInPicture2,
  Pin,
  X,
} from 'lucide-react';
import {
  SIDE_LABELS,
  type SnapPresetKey,
  type SnappedPane,
  type WorkspaceLayoutMode,
  type WorkspaceLayoutState,
  type WorkspacePaneDef,
} from './layoutModel';

interface DockedLayoutViewProps {
  ws: WorkspaceLayoutState;
  effectiveMode: WorkspaceLayoutMode;
  isCompact: boolean;
  paneMap: Map<string, WorkspacePaneDef>;
  dockedIds: string[];
  activeSnapped: SnappedPane[];
  activeTabSafe: string;
  canHideAny: boolean;
  normalizedColSizes: number[];
  normalizedRowSizes: number[];
  draggingId: string | null;
  dropTargetId: string | null;
  subStackRef: React.RefObject<HTMLDivElement | null>;
  onSetDraggingId: (id: string | null) => void;
  onSetDropTargetId: (id: string | null) => void;
  onSwapPanes: (idA: string, idB: string) => void;
  onMoveOrder: (id: string, delta: number) => void;
  onToggleFloat: (id: string) => void;
  onToggleHide: (id: string) => void;
  onSnapFloat: (id: string, preset: SnapPresetKey | 'max') => void;
  onUnSnapToGrid: (id: string) => void;
  onStartEdgeSplitDrag: (item: SnappedPane) => (e: React.PointerEvent<HTMLDivElement>) => void;
  onStartSnappedDragOut: (id: string) => (e: React.PointerEvent<HTMLDivElement>) => void;
  onStartDockedSplitDrag: (
    kind: 'main' | 'sub' | 'col' | 'row',
    index?: number
  ) => (e: React.PointerEvent<HTMLDivElement>) => void;
}

export default function DockedLayoutView({
  ws,
  effectiveMode,
  isCompact,
  paneMap,
  dockedIds,
  activeSnapped,
  activeTabSafe,
  canHideAny,
  normalizedColSizes,
  normalizedRowSizes,
  draggingId,
  dropTargetId,
  subStackRef,
  onSetDraggingId,
  onSetDropTargetId,
  onSwapPanes,
  onMoveOrder,
  onToggleFloat,
  onToggleHide,
  onSnapFloat,
  onUnSnapToGrid,
  onStartEdgeSplitDrag,
  onStartSnappedDragOut,
  onStartDockedSplitDrag,
}: DockedLayoutViewProps) {
  const renderEdgeSnappedPane = (snapItem: SnappedPane) => {
    const pane = paneMap.get(snapItem.id);
    if (!pane) return null;
    const Icon = pane.icon;

    return (
      <div className="ws-card snapped-edge" style={{ flex: 1 }}>
        <div
          className="ws-card-chrome snapped-chrome"
          onPointerDown={onStartSnappedDragOut(snapItem.id)}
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
              onClick={() => onSnapFloat(snapItem.id, 'left')}
              title="Прилепить слева"
            >
              <PanelLeft size={12} />
            </button>
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'right' ? 'active' : ''}`}
              onClick={() => onSnapFloat(snapItem.id, 'right')}
              title="Прилепить справа"
            >
              <PanelRight size={12} />
            </button>
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'top' ? 'active' : ''}`}
              onClick={() => onSnapFloat(snapItem.id, 'top')}
              title="Прилепить сверху"
            >
              <PanelTop size={12} />
            </button>
            <button
              type="button"
              className={`ws-act-btn ${snapItem.side === 'bottom' ? 'active' : ''}`}
              onClick={() => onSnapFloat(snapItem.id, 'bottom')}
              title="Прилепить снизу"
            >
              <PanelBottom size={12} />
            </button>
            <button
              type="button"
              className="ws-act-btn"
              onClick={() => onToggleFloat(snapItem.id)}
              title="Открепить поверх окон"
            >
              <PictureInPicture2 size={12} />
            </button>
            <button
              type="button"
              className="ws-act-btn accent"
              onClick={() => onUnSnapToGrid(snapItem.id)}
              title="Вернуть в стандартную сетку"
            >
              <Pin size={12} />
            </button>
            {canHideAny && (
              <button
                type="button"
                className="ws-act-btn"
                onClick={() => onToggleHide(snapItem.id)}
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

  const renderDockedPane = (id: string, styleObj: React.CSSProperties = {}) => {
    const pane = paneMap.get(id);
    if (!pane) return null;
    const Icon = pane.icon;
    const dockIdx = dockedIds.indexOf(id);

    return (
      <div
        key={id}
        className={`ws-card ${dropTargetId === id ? 'drop-target' : ''}`}
        style={styleObj}
        onDragOver={(e) => {
          if (draggingId && draggingId !== id) {
            e.preventDefault();
            onSetDropTargetId(id);
          }
        }}
        onDragLeave={() => {
          if (dropTargetId === id) onSetDropTargetId(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (draggingId && draggingId !== id) {
            onSwapPanes(draggingId, id);
          }
          onSetDraggingId(null);
          onSetDropTargetId(null);
        }}
      >
        <div
          className="ws-card-chrome"
          draggable={!isCompact && dockedIds.length > 1}
          onDragStart={() => onSetDraggingId(id)}
          onDragEnd={() => {
            onSetDraggingId(null);
            onSetDropTargetId(null);
          }}
        >
          <div className="ws-card-title">
            {!isCompact && dockedIds.length > 1 && <GripVertical size={12} className="ws-grip" />}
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
                  disabled={dockIdx <= 0}
                  onClick={() => dockIdx > 0 && onSwapPanes(id, dockedIds[dockIdx - 1])}
                  title="Переместить область левее / выше"
                >
                  <ArrowLeft size={12} />
                </button>
                <button
                  type="button"
                  className="ws-act-btn"
                  disabled={dockIdx < 0 || dockIdx >= dockedIds.length - 1}
                  onClick={() =>
                    dockIdx >= 0 &&
                    dockIdx < dockedIds.length - 1 &&
                    onSwapPanes(id, dockedIds[dockIdx + 1])
                  }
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
                onClick={() => onToggleFloat(id)}
                title="Открепить поверх других окон (свободное перемещение)"
              >
                <PictureInPicture2 size={12} />
              </button>
            )}
            {canHideAny && (
              <button
                type="button"
                className="ws-act-btn"
                onClick={() => onToggleHide(id)}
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

  let centerDockedNode: React.ReactNode = null;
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
                onPointerDown={onStartDockedSplitDrag('main')}
                title="Изменить ширину областей"
              />
              {renderDockedPane(dockedIds[1], { flex: 1 })}
            </>
          ) : (
            <>
              {renderDockedPane(dockedIds[0], { width: `${ws.splitMain}%`, flexShrink: 0 })}
              <div
                className="ws-splitter v"
                onPointerDown={onStartDockedSplitDrag('main')}
                title="Изменить ширину областей"
              />
              <div className="ws-dock-col" ref={subStackRef}>
                {renderDockedPane(dockedIds[1], { height: `${ws.splitSub}%`, flexShrink: 0 })}
                <div
                  className="ws-splitter h"
                  onPointerDown={onStartDockedSplitDrag('sub')}
                  title="Изменить высоту областей"
                />
                {dockedIds.slice(2).map((extraId) =>
                  renderDockedPane(extraId, { flex: 1, minHeight: 0 })
                )}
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
                  onPointerDown={onStartDockedSplitDrag('col', idx - 1)}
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
                  onPointerDown={onStartDockedSplitDrag('row', idx - 1)}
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

  let tiledTree: React.ReactNode = centerDockedNode;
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
        onPointerDown={onStartEdgeSplitDrag(item)}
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

  return <>{tiledTree}</>;
}

import type React from 'react';
import {
  AppWindow,
  ArrowLeftRight,
  Columns2,
  Columns3,
  Eye,
  Layers,
  RotateCcw,
  Rows2,
} from 'lucide-react';
import type { WorkspaceLayoutMode, WorkspaceLayoutState, WorkspacePaneDef } from './layoutModel';

interface WorkspaceToolbarProps {
  isCompact: boolean;
  panesCount: number;
  effectiveMode: WorkspaceLayoutMode;
  ws: WorkspaceLayoutState;
  paneMap: Map<string, WorkspacePaneDef>;
  snappedIdSet: Set<string>;
  dockedIds: string[];
  activeTabSafe: string;
  toolbarExtra?: React.ReactNode;
  onSetMode: (mode: WorkspaceLayoutMode) => void;
  onToggleHide: (id: string) => void;
  onBringToFront: (id: string) => void;
  onUnSnapToGrid: (id: string) => void;
  onSelectTab: (id: string) => void;
  onToggleFloat: (id: string) => void;
  onCycleOrder: () => void;
  onResetLayout: () => void;
}

export default function WorkspaceToolbar({
  isCompact,
  panesCount,
  effectiveMode,
  ws,
  paneMap,
  snappedIdSet,
  dockedIds,
  activeTabSafe,
  toolbarExtra,
  onSetMode,
  onToggleHide,
  onBringToFront,
  onUnSnapToGrid,
  onSelectTab,
  onToggleFloat,
  onCycleOrder,
  onResetLayout,
}: WorkspaceToolbarProps) {
  return (
    <div className="ws-bar">
      {!isCompact && (
        <div className="ws-layout-group" role="group" aria-label="Режим рабочих областей">
          <button
            type="button"
            className={effectiveMode === 'split' ? 'active' : ''}
            onClick={() => onSetMode('split')}
            title="Классический сплит"
          >
            <Columns2 size={13} />
            <span>Сплит</span>
          </button>
          {panesCount >= 3 && (
            <button
              type="button"
              className={effectiveMode === 'columns' ? 'active' : ''}
              onClick={() => onSetMode('columns')}
              title="Все области в 3 колонки рядом"
            >
              <Columns3 size={13} />
              <span>Колонки</span>
            </button>
          )}
          <button
            type="button"
            className={effectiveMode === 'rows' ? 'active' : ''}
            onClick={() => onSetMode('rows')}
            title="Области друг над другом"
          >
            <Rows2 size={13} />
            <span>Ряды</span>
          </button>
          <button
            type="button"
            className={effectiveMode === 'tabs' ? 'active' : ''}
            onClick={() => onSetMode('tabs')}
            title="Полноэкранные вкладки"
          >
            <AppWindow size={13} />
            <span>Вкладки</span>
          </button>
          <button
            type="button"
            className={effectiveMode === 'free' ? 'active' : ''}
            onClick={() => onSetMode('free')}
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
          const isFloat =
            !isCompact && !isSnap && (effectiveMode === 'free' || ws.floating.includes(id));
          const isActiveTab =
            effectiveMode === 'tabs' && activeTabSafe === id && !isFloat && !isSnap;
          return (
            <button
              key={id}
              type="button"
              className={`ws-pane-pill ${isHidden ? 'hidden-pane' : ''} ${
                isFloat || isSnap ? 'floating-pane' : ''
              } ${isActiveTab ? 'active-tab' : ''}`}
              onClick={() => {
                if (isHidden) onToggleHide(id);
                else if (isFloat) onBringToFront(id);
                else if (isSnap) onUnSnapToGrid(id);
                else if (effectiveMode === 'tabs') onSelectTab(id);
                else if (!isCompact) onToggleFloat(id);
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
                <i
                  className="ws-pill-float-dot"
                  title={isSnap ? 'Прилеплено к краю' : 'Поверх окон'}
                />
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
            onClick={onCycleOrder}
            title="Поменять области местами"
          >
            <ArrowLeftRight size={13} />
          </button>
        )}
        {!isCompact && (
          <button
            type="button"
            className="ws-tool-btn"
            onClick={onResetLayout}
            title="Сбросить расположение рабочих областей"
          >
            <RotateCcw size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

import type React from 'react';
import {
  Droplet,
  GripVertical,
  Maximize2,
  Minimize2,
  PanelBottom,
  PanelLeft,
  PanelRight,
  PanelTop,
  PictureInPicture2,
  Pin,
  X,
} from 'lucide-react';
import type { FloatRect, SnapPresetKey, WorkspacePaneDef } from './layoutModel';

interface FloatingPaneWindowProps {
  pane: WorkspacePaneDef;
  rect: FloatRect;
  zIndex: number;
  isTop: boolean;
  canHideAny: boolean;
  onBringToFront: () => void;
  onStartInteraction: (action: string) => (e: React.PointerEvent<HTMLDivElement>) => void;
  onSnap: (preset: SnapPresetKey | 'max') => void;
  onCycleOpacity: () => void;
  onToggleFloat: () => void;
  onToggleHide: () => void;
}

export default function FloatingPaneWindow({
  pane,
  rect,
  zIndex,
  isTop,
  canHideAny,
  onBringToFront,
  onStartInteraction,
  onSnap,
  onCycleOpacity,
  onToggleFloat,
  onToggleHide,
}: FloatingPaneWindowProps) {
  const Icon = pane.icon;

  return (
    <div
      className={`ws-float-win ${isTop ? 'topmost' : ''} ${rect.maximized ? 'maximized' : ''}`}
      style={{
        left: `${rect.x}%`,
        top: `${rect.y}%`,
        width: `${rect.w}%`,
        height: `${rect.h}%`,
        zIndex,
        opacity: rect.opacity ?? 1,
      }}
      onPointerDownCapture={onBringToFront}
    >
      <div
        className="ws-card-chrome float-chrome"
        onPointerDown={onStartInteraction('move')}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest('button, input, select, a')) return;
          onSnap('max');
        }}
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
            onClick={() => onSnap('left')}
            title="Прилепить слева (остальные сдвинутся вправо)"
          >
            <PanelLeft size={12} />
          </button>
          <button
            type="button"
            className="ws-act-btn"
            onClick={() => onSnap('right')}
            title="Прилепить справа (остальные сдвинутся влево)"
          >
            <PanelRight size={12} />
          </button>
          <button
            type="button"
            className="ws-act-btn"
            onClick={() => onSnap('top')}
            title="Прилепить сверху (остальные опустятся вниз)"
          >
            <PanelTop size={12} />
          </button>
          <button
            type="button"
            className="ws-act-btn"
            onClick={() => onSnap('bottom')}
            title="Прилепить снизу (остальные поднимутся вверх)"
          >
            <PanelBottom size={12} />
          </button>
          <button
            type="button"
            className="ws-act-btn"
            onClick={() => onSnap('pip')}
            title="Свернуть в угол (PiP)"
          >
            <PictureInPicture2 size={12} />
          </button>
          <button
            type="button"
            className={`ws-act-btn ${(rect.opacity || 1) < 0.99 ? 'active' : ''}`}
            onClick={onCycleOpacity}
            title={`Прозрачность окна (${Math.round((rect.opacity || 1) * 100)}%)`}
          >
            <Droplet size={12} />
          </button>
          <button
            type="button"
            className="ws-act-btn"
            onClick={() => onSnap('max')}
            title={rect.maximized ? 'Восстановить размер' : 'Развернуть окно'}
          >
            {rect.maximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button
            type="button"
            className="ws-act-btn accent"
            onClick={onToggleFloat}
            title="Закрепить обратно в сетку"
          >
            <Pin size={12} />
          </button>
          {canHideAny && (
            <button
              type="button"
              className="ws-act-btn"
              onClick={onToggleHide}
              title="Скрыть окно"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="ws-card-body">{pane.content}</div>

      {!rect.maximized && (
        <>
          <div className="ws-resize-n" onPointerDown={onStartInteraction('n')} />
          <div className="ws-resize-s" onPointerDown={onStartInteraction('s')} />
          <div className="ws-resize-e" onPointerDown={onStartInteraction('e')} />
          <div className="ws-resize-w" onPointerDown={onStartInteraction('w')} />
          <div className="ws-resize-nw" onPointerDown={onStartInteraction('nw')} />
          <div className="ws-resize-ne" onPointerDown={onStartInteraction('ne')} />
          <div className="ws-resize-sw" onPointerDown={onStartInteraction('sw')} />
          <div
            className="ws-resize-se"
            onPointerDown={onStartInteraction('se')}
            title="Потяните, чтобы изменить размер окна"
          />
        </>
      )}
    </div>
  );
}

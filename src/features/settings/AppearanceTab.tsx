import { RotateCcw } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  DEFAULT_UI_SETTINGS,
  THEME_PRESETS,
  UI_FONTS,
} from '@/services/theme';
import type { UiDensity, UiRadius, UiSettings } from '@/types';

export default function AppearanceTab({
  ui,
  onChangeUi,
  onClose,
}: {
  ui: UiSettings;
  onChangeUi: (patch: Partial<UiSettings>) => void;
  onClose: () => void;
}) {
  return (
    <>
      <div className="field-group">
        <label>Тема оформления</label>
        <div className="theme-grid">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`theme-card ${ui.themePreset === preset.id ? 'active' : ''}`}
              onClick={() => onChangeUi({ themePreset: preset.id })}
            >
              <span className="theme-preview">
                <i style={{ background: preset.swatch[0] }} />
                <i style={{ background: preset.swatch[1] }} />
                <i style={{ background: preset.swatch[2] }} />
              </span>
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label>Акцентный цвет</label>
        <div className="swatch-row">
          {ACCENT_SWATCHES.map((sw) => (
            <button
              key={sw.id}
              type="button"
              className={`swatch-btn ${ui.accentColor.toLowerCase() === sw.hex ? 'active' : ''}`}
              style={{ background: sw.hex }}
              onClick={() => onChangeUi({ accentColor: sw.hex })}
              title={sw.label}
            />
          ))}
          <label className="swatch-custom" title="Свой цвет">
            <input
              type="color"
              className="swatch-picker"
              value={ui.accentColor}
              onChange={(e) => onChangeUi({ accentColor: e.target.value })}
            />
            <span>{ui.accentColor.toUpperCase()}</span>
          </label>
        </div>
      </div>

      <div className="form-row-2">
        <div className="field-group">
          <label htmlFor="brand-name-input">Название платформы</label>
          <input
            id="brand-name-input"
            type="text"
            maxLength={24}
            value={ui.brandName}
            onChange={(e) => onChangeUi({ brandName: e.target.value })}
            placeholder="MarkupLab"
          />
        </div>
        <div className="field-group">
          <label>Шрифт интерфейса</label>
          <select value={ui.uiFont} onChange={(e) => onChangeUi({ uiFont: e.target.value })}>
            {UI_FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row-2">
        <div className="field-group">
          <label>Плотность отступов</label>
          <div className="seg-control">
            {(
              [
                { id: 'compact', label: 'Компакт' },
                { id: 'normal', label: 'Обычная' },
                { id: 'spacious', label: 'Воздух' },
              ] as Array<{ id: UiDensity; label: string }>
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                className={ui.density === d.id ? 'active' : ''}
                onClick={() => onChangeUi({ density: d.id })}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <label>Скругление углов</label>
          <div className="seg-control">
            {(
              [
                { id: 'sharp', label: 'Острые' },
                { id: 'normal', label: 'Средние' },
                { id: 'rounded', label: 'Мягкие' },
              ] as Array<{ id: UiRadius; label: string }>
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                className={ui.radius === r.id ? 'active' : ''}
                onClick={() => onChangeUi({ radius: r.id })}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="form-row-2">
        <div className="field-group">
          <label>Расположение панелей</label>
          <div className="seg-control">
            <button
              type="button"
              className={!ui.swapPanels ? 'active' : ''}
              onClick={() => onChangeUi({ swapPanels: false })}
            >
              Урок слева
            </button>
            <button
              type="button"
              className={ui.swapPanels ? 'active' : ''}
              onClick={() => onChangeUi({ swapPanels: true })}
            >
              Код слева
            </button>
          </div>
        </div>

        <div className="field-group">
          <label>Окно превью</label>
          <div className="seg-control">
            <button
              type="button"
              className={ui.previewSide === 'bottom' ? 'active' : ''}
              onClick={() => onChangeUi({ previewSide: 'bottom' })}
            >
              Под кодом
            </button>
            <button
              type="button"
              className={ui.previewSide === 'right' ? 'active' : ''}
              onClick={() => onChangeUi({ previewSide: 'right' })}
            >
              Справа
            </button>
          </div>
        </div>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          className="btn-ghost-xs"
          onClick={() => onChangeUi({ ...DEFAULT_UI_SETTINGS })}
        >
          <RotateCcw size={12} /> Сбросить оформление
        </button>
        <button type="button" className="btn-primary sm" onClick={onClose}>
          Готово
        </button>
      </div>
    </>
  );
}

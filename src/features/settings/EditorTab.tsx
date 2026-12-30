import { CODE_FONTS } from '@/services/theme';
import type { UiSettings } from '@/types';

export default function EditorTab({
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
        <label>Шрифт редактора кода</label>
        <select value={ui.codeFont} onChange={(e) => onChangeUi({ codeFont: e.target.value })}>
          {CODE_FONTS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group">
        <div className="field-label-row">
          <label>Размер шрифта кода</label>
          <span className="val-badge">{ui.editorFontSize} px</span>
        </div>
        <input
          type="range"
          min="11"
          max="20"
          step="0.5"
          value={ui.editorFontSize}
          onChange={(e) => onChangeUi({ editorFontSize: +e.target.value })}
        />
      </div>

      <div className="field-group">
        <div className="field-label-row">
          <label>Межстрочный интервал кода</label>
          <span className="val-badge">{ui.editorLineHeight}</span>
        </div>
        <input
          type="range"
          min="1.35"
          max="1.95"
          step="0.05"
          value={ui.editorLineHeight}
          onChange={(e) => onChangeUi({ editorLineHeight: +e.target.value })}
        />
      </div>

      <div className="field-group">
        <div className="field-label-row">
          <label>Размер текста теории</label>
          <span className="val-badge">{ui.theoryFontSize} px</span>
        </div>
        <input
          type="range"
          min="12.5"
          max="18.5"
          step="0.5"
          value={ui.theoryFontSize}
          onChange={(e) => onChangeUi({ theoryFontSize: +e.target.value })}
        />
      </div>

      <div className="toggle-list">
        <label className="toggle-row">
          <div>
            <strong>Перенос длинных строк</strong>
            <span>Автоматически переносить строки по ширине окна редактора</span>
          </div>
          <input
            type="checkbox"
            checked={Boolean(ui.wordWrap)}
            onChange={(e) => onChangeUi({ wordWrap: e.target.checked })}
          />
        </label>

        <label className="toggle-row">
          <div>
            <strong>Нумерация строк</strong>
            <span>Показывать номера строк и сворачивание блоков слева</span>
          </div>
          <input
            type="checkbox"
            checked={ui.lineNumbers !== false}
            onChange={(e) => onChangeUi({ lineNumbers: e.target.checked })}
          />
        </label>

        <label className="toggle-row">
          <div>
            <strong>Автопроверка при вводе</strong>
            <span>Мягко обновлять статус тестов, пока открыта вкладка «Задания»</span>
          </div>
          <input
            type="checkbox"
            checked={ui.autoCheck !== false}
            onChange={(e) => onChangeUi({ autoCheck: e.target.checked })}
          />
        </label>
      </div>

      <div className="modal-footer">
        <span className="field-hint">Изменения применяются сразу</span>
        <button type="button" className="btn-primary sm" onClick={onClose}>
          Готово
        </button>
      </div>
    </>
  );
}

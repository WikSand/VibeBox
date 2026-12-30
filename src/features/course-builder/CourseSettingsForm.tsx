import { CODE_LANGUAGES, COURSE_MODES, TARGET_LANGUAGES } from '@/content/courses';
import { ACCENT_SWATCHES } from '@/services/theme';
import type { Course, CourseMode } from '@/types';

interface CourseSettingsFormProps {
  draft: Course;
  onUpdateField: <K extends keyof Course>(key: K, value: Course[K]) => void;
}

export default function CourseSettingsForm({ draft, onUpdateField }: CourseSettingsFormProps) {
  return (
    <div className="builder-form">
      <h3>Основные параметры курса</h3>

      <div className="form-row-2">
        <div className="field-group">
          <label>Название курса</label>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => onUpdateField('title', e.target.value)}
            placeholder="Например: Python с нуля"
          />
        </div>
        <div className="field-group">
          <label>Короткий бейдж (тег)</label>
          <input
            type="text"
            maxLength={14}
            value={draft.badge}
            onChange={(e) => onUpdateField('badge', e.target.value.toUpperCase())}
            placeholder="PYTHON"
          />
        </div>
      </div>

      <div className="form-row-2">
        <div className="field-group">
          <label>Категория</label>
          <input
            type="text"
            value={draft.category || ''}
            onChange={(e) => onUpdateField('category', e.target.value)}
            placeholder="Программирование / Веб / Дизайн…"
          />
        </div>
        <div className="field-group">
          <label>Уровень сложности</label>
          <select
            value={draft.level || 'Начальный'}
            onChange={(e) => onUpdateField('level', e.target.value)}
          >
            <option>Начальный</option>
            <option>Средний</option>
            <option>Продвинутый</option>
            <option>С нуля до Pro</option>
          </select>
        </div>
      </div>

      <div className="field-group">
        <label>Описание</label>
        <textarea
          rows={3}
          value={draft.description || ''}
          onChange={(e) => onUpdateField('description', e.target.value)}
          placeholder="Коротко расскажите, чему научится студент…"
        />
      </div>

      <div className="form-row-2">
        <div className="field-group">
          <label>Режим рабочей области</label>
          <select
            value={draft.mode}
            onChange={(e) => onUpdateField('mode', e.target.value as CourseMode)}
          >
            {COURSE_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} — {m.desc}
              </option>
            ))}
          </select>
        </div>

        {draft.mode === 'code' && (
          <div className="field-group">
            <label>Подсветка синтаксиса в редакторе</label>
            <select
              value={draft.codeLang || 'javascript'}
              onChange={(e) => onUpdateField('codeLang', e.target.value)}
            >
              {CODE_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {draft.mode === 'language' && (
          <div className="field-group">
            <label>Изучаемый язык (для озвучки)</label>
            <select
              value={draft.targetLang || 'en-US'}
              onChange={(e) => onUpdateField('targetLang', e.target.value)}
            >
              {TARGET_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="field-group">
        <label>Цвет карточки курса</label>
        <div className="swatch-row">
          {ACCENT_SWATCHES.map((sw) => (
            <button
              key={sw.id}
              type="button"
              className={`swatch-btn ${draft.accent === sw.hex ? 'active' : ''}`}
              style={{ background: sw.hex }}
              onClick={() => onUpdateField('accent', sw.hex)}
              title={sw.label}
            />
          ))}
          <input
            type="color"
            className="swatch-picker"
            value={draft.accent || '#5865f2'}
            onChange={(e) => onUpdateField('accent', e.target.value)}
            title="Выбрать свой цвет"
          />
        </div>
      </div>

      <div className="field-group">
        <label>Источники / авторство</label>
        <input
          type="text"
          value={draft.sourcesLabel || ''}
          onChange={(e) => onUpdateField('sourcesLabel', e.target.value)}
          placeholder="Например: docs.python.org, авторские конспекты"
        />
      </div>
    </div>
  );
}

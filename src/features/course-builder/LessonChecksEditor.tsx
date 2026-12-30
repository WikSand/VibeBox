import { Plus, Trash2 } from 'lucide-react';
import type { LessonCheck } from '@/types';

const CHECK_TYPES = [
  { id: 'exists', label: 'HTML-элемент существует (CSS-селектор)' },
  { id: 'count', label: 'Минимум N элементов (CSS-селектор)' },
  { id: 'text', label: 'Текст внутри элемента содержит…' },
  { id: 'htmlRegex', label: 'Регулярное выражение в HTML' },
  { id: 'cssRegex', label: 'Регулярное выражение в CSS' },
  { id: 'jsRegex', label: 'Регулярное выражение в JS' },
  { id: 'consoleIncludes', label: 'Вывод console.log содержит…' },
  { id: 'codeRegex', label: 'Регулярное выражение в коде' },
];

export default function LessonChecksEditor({
  checks = [],
  onAdd,
  onUpdate,
  onRemove,
}: {
  checks?: LessonCheck[];
  onAdd: () => void;
  onUpdate: (idx: number, patch: Partial<LessonCheck>) => void;
  onRemove: (idx: number) => void;
}) {
  return (
    <>
      <div className="field-label-row">
        <h3>Автопроверки урока</h3>
        <button type="button" className="btn-secondary sm" onClick={onAdd}>
          <Plus size={13} /> Добавить проверку
        </button>
      </div>
      {checks.length === 0 && (
        <div className="empty-hint">
          Проверок пока нет — ученик сможет отметить урок пройденным вручную или проверить решение
          через ИИ.
        </div>
      )}
      {checks.map((chk, ci) => (
        <div key={chk.id || ci} className="builder-item-card">
          <div className="builder-item-head">
            <strong>Проверка #{ci + 1}</strong>
            <button type="button" className="icon-btn-sm" onClick={() => onRemove(ci)}>
              <Trash2 size={13} />
            </button>
          </div>
          <div className="form-row-2">
            <input
              type="text"
              value={chk.label}
              onChange={(e) => onUpdate(ci, { label: e.target.value })}
              placeholder="Описание для ученика"
            />
            <select
              value={chk.type || 'exists'}
              onChange={(e) => onUpdate(ci, { type: e.target.value })}
            >
              {CHECK_TYPES.map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {ct.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row-2">
            {['exists', 'count', 'text'].includes(chk.type || '') && (
              <input
                type="text"
                value={chk.selector || ''}
                onChange={(e) => onUpdate(ci, { selector: e.target.value })}
                placeholder="CSS-селектор, например: h1 или .card"
              />
            )}
            {chk.type === 'count' && (
              <input
                type="number"
                min="1"
                value={chk.min || 1}
                onChange={(e) => onUpdate(ci, { min: Number(e.target.value) || 1 })}
                placeholder="Минимум элементов"
              />
            )}
            {['text', 'consoleIncludes'].includes(chk.type || '') && (
              <input
                type="text"
                value={chk.includes || ''}
                onChange={(e) => onUpdate(ci, { includes: e.target.value })}
                placeholder="Искомый текст…"
              />
            )}
            {['htmlRegex', 'cssRegex', 'jsRegex', 'codeRegex'].includes(chk.type || '') && (
              <input
                type="text"
                value={chk.pattern || ''}
                onChange={(e) => onUpdate(ci, { pattern: e.target.value })}
                placeholder="RegExp паттерн, например: \bdef\s+greet\("
              />
            )}
            <input
              type="text"
              value={chk.hint || ''}
              onChange={(e) => onUpdate(ci, { hint: e.target.value })}
              placeholder="Подсказка при ошибке (необязательно)"
            />
          </div>
        </div>
      ))}
    </>
  );
}

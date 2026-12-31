import { Plus, Trash2, X } from 'lucide-react';
import type { QuizQuestion } from '@/types';

export default function LessonQuizEditor({
  quiz = [],
  onAdd,
  onUpdate,
  onRemove,
}: {
  quiz?: QuizQuestion[];
  onAdd: () => void;
  onUpdate: (idx: number, patch: Partial<QuizQuestion>) => void;
  onRemove: (idx: number) => void;
}) {
  return (
    <>
      <div className="field-label-row">
        <h3>Вопросы теста</h3>
        <button type="button" className="btn-secondary sm" onClick={onAdd}>
          <Plus size={13} /> Добавить вопрос
        </button>
      </div>
      {quiz.length === 0 && (
        <div className="empty-hint">
          Вопросов пока нет. Нажмите «Добавить вопрос», чтобы создать мини-тест.
        </div>
      )}
      {quiz.map((q, qi) => (
        <div key={qi} className="builder-item-card">
          <div className="builder-item-head">
            <strong>Вопрос #{qi + 1}</strong>
            <button type="button" className="icon-btn-sm" onClick={() => onRemove(qi)}>
              <Trash2 size={13} />
            </button>
          </div>
          <input
            type="text"
            value={q.q}
            onChange={(e) => onUpdate(qi, { q: e.target.value })}
            placeholder="Текст вопроса"
          />
          <div className="builder-opts">
            {(q.options || []).map((opt, oi) => (
              <div key={oi} className="builder-opt-row">
                <input
                  type="radio"
                  name={`q-${qi}`}
                  checked={q.answer === oi}
                  onChange={() => onUpdate(qi, { answer: oi })}
                  title="Правильный ответ"
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const nextOpts = [...q.options];
                    nextOpts[oi] = e.target.value;
                    onUpdate(qi, { options: nextOpts });
                  }}
                />
                {q.options.length > 2 && (
                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => {
                      const nextOpts = q.options.filter((_, k) => k !== oi);
                      const nextAns =
                        oi < q.answer
                          ? q.answer - 1
                          : oi === q.answer
                          ? Math.min(q.answer, nextOpts.length - 1)
                          : q.answer;
                      onUpdate(qi, {
                        options: nextOpts,
                        answer: Math.max(0, nextAns),
                      });
                    }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            ))}
            {q.options.length < 4 && (
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => onUpdate(qi, { options: [...q.options, 'Новый вариант'] })}
              >
                <Plus size={11} /> Вариант
              </button>
            )}
          </div>
          <input
            type="text"
            value={q.explanation || ''}
            onChange={(e) => onUpdate(qi, { explanation: e.target.value })}
            placeholder="Пояснение к правильному ответу"
          />
        </div>
      ))}
    </>
  );
}

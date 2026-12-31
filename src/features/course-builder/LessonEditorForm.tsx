import { useEffect, useState } from 'react';
import { BookOpen, CheckSquare, Code2, Eye, HelpCircle } from 'lucide-react';
import { MarkdownBlock } from '@/shared/RichText';
import type { Course, LemmaRecord, Lesson, LessonCheck, QuizQuestion } from '@/types';
import LessonChecksEditor from './LessonChecksEditor';
import LessonQuizEditor from './LessonQuizEditor';

type LessonSubTab = 'theory' | 'lemmas' | 'code' | 'checks' | 'quiz';

interface LessonEditorFormProps {
  draft: Course;
  lesson: Lesson;
  subTab: LessonSubTab;
  mdPreview: boolean;
  onSubTabChange: (tab: LessonSubTab) => void;
  onToggleMdPreview: () => void;
  onUpdateLesson: (lessonId: string, patch: Partial<Lesson>) => void;
  onAddCheck: () => void;
  onUpdateCheck: (idx: number, patch: Partial<LessonCheck>) => void;
  onRemoveCheck: (idx: number) => void;
  onAddQuizQ: () => void;
  onUpdateQuizQ: (idx: number, patch: Partial<QuizQuestion>) => void;
  onRemoveQuizQ: (idx: number) => void;
}

export default function LessonEditorForm({
  draft,
  lesson,
  subTab,
  mdPreview,
  onSubTabChange,
  onToggleMdPreview,
  onUpdateLesson,
  onAddCheck,
  onUpdateCheck,
  onRemoveCheck,
  onAddQuizQ,
  onUpdateQuizQ,
  onRemoveQuizQ,
}: LessonEditorFormProps) {
  const formatLemmas = (lemmas?: LemmaRecord[]) =>
    (lemmas || [])
      .map((w) =>
        [w.lemma, w.translation, w.ipa || '', w.pos || 'word', w.example || '']
          .join(' | ')
          .replace(/( \| )+$/, '')
      )
      .join('\n');

  const [keyTakeawaysText, setKeyTakeawaysText] = useState(() =>
    (lesson.keyTakeaways || []).join('\n')
  );
  const [hintsText, setHintsText] = useState(() => (lesson.hints || []).join('\n'));
  const [lemmasText, setLemmasText] = useState(() => formatLemmas(lesson.lemmas));

  useEffect(() => {
    setKeyTakeawaysText((lesson.keyTakeaways || []).join('\n'));
    setHintsText((lesson.hints || []).join('\n'));
    setLemmasText(formatLemmas(lesson.lemmas));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  return (
    <div className="builder-lesson-wrap">
      <div className="pane-tabs">
        <div className="pane-tabs-group">
          <button
            type="button"
            className={`pane-tab ${subTab === 'theory' ? 'active' : ''}`}
            onClick={() => onSubTabChange('theory')}
          >
            <BookOpen size={13} /> Теория
          </button>
          {draft.mode === 'language' && (
            <button
              type="button"
              className={`pane-tab ${subTab === 'lemmas' ? 'active' : ''}`}
              onClick={() => onSubTabChange('lemmas')}
            >
              <BookOpen size={13} /> Леммы ({lesson.lemmas?.length || 0})
            </button>
          )}
          {draft.mode !== 'theory' && draft.mode !== 'language' && (
            <button
              type="button"
              className={`pane-tab ${subTab === 'code' ? 'active' : ''}`}
              onClick={() => onSubTabChange('code')}
            >
              <Code2 size={13} /> Код и задание
            </button>
          )}
          {draft.mode !== 'theory' && draft.mode !== 'language' && (
            <button
              type="button"
              className={`pane-tab ${subTab === 'checks' ? 'active' : ''}`}
              onClick={() => onSubTabChange('checks')}
            >
              <CheckSquare size={13} /> Проверки ({lesson.checks?.length || 0})
            </button>
          )}
          <button
            type="button"
            className={`pane-tab ${subTab === 'quiz' ? 'active' : ''}`}
            onClick={() => onSubTabChange('quiz')}
          >
            <HelpCircle size={13} /> Тест ({lesson.quiz?.length || 0})
          </button>
        </div>
      </div>

      <div className="builder-form">
        {subTab === 'theory' && (
          <>
            <div className="form-row-2">
              <div className="field-group">
                <label>Название урока</label>
                <input
                  type="text"
                  value={lesson.title}
                  onChange={(e) => onUpdateLesson(lesson.id, { title: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label>Модуль</label>
                <select
                  value={lesson.moduleId}
                  onChange={(e) => onUpdateLesson(lesson.id, { moduleId: e.target.value })}
                >
                  {draft.modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-3">
              <div className="field-group">
                <label>Длительность</label>
                <input
                  type="text"
                  value={lesson.duration || ''}
                  onChange={(e) => onUpdateLesson(lesson.id, { duration: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label>Опыт (XP)</label>
                <input
                  type="number"
                  min="10"
                  max="500"
                  value={lesson.xp || 50}
                  onChange={(e) =>
                    onUpdateLesson(lesson.id, { xp: Number(e.target.value) || 50 })
                  }
                />
              </div>
              <div className="field-group">
                <label>Метка трека</label>
                <input
                  type="text"
                  value={lesson.track}
                  onChange={(e) => onUpdateLesson(lesson.id, { track: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group">
              <label>Краткое введение (summary)</label>
              <textarea
                rows={2}
                value={lesson.summary || ''}
                onChange={(e) => onUpdateLesson(lesson.id, { summary: e.target.value })}
              />
            </div>

            <div className="field-group">
              <div className="field-label-row">
                <label>Теория (Markdown)</label>
                <button type="button" className="btn-ghost-xs" onClick={onToggleMdPreview}>
                  <Eye size={12} /> {mdPreview ? 'Редактировать' : 'Предпросмотр'}
                </button>
              </div>
              {!mdPreview ? (
                <textarea
                  rows={11}
                  className="mono-textarea"
                  value={lesson.theoryMd || ''}
                  onChange={(e) => onUpdateLesson(lesson.id, { theoryMd: e.target.value })}
                  placeholder={`## Заголовок\n\nТекст с **жирным**, *курсивом* и \`кодом\`.\n\n\`\`\`python\nprint("Hello")\n\`\`\``}
                />
              ) : (
                <div className="md-preview-box">
                  <MarkdownBlock text={lesson.theoryMd || '_Пусто_'} />
                </div>
              )}
            </div>

            <div className="field-group">
              <label>Главные выводы (каждый с новой строки)</label>
              <textarea
                rows={3}
                value={keyTakeawaysText}
                onChange={(e) => {
                  const val = e.target.value;
                  setKeyTakeawaysText(val);
                  onUpdateLesson(lesson.id, {
                    keyTakeaways: val
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  });
                }}
              />
            </div>
          </>
        )}

        {subTab === 'code' && (
          <>
            <div className="field-group">
              <label>Текст практического задания</label>
              <textarea
                rows={3}
                value={lesson.taskIntro || ''}
                onChange={(e) => onUpdateLesson(lesson.id, { taskIntro: e.target.value })}
              />
            </div>

            {(draft.mode === 'html-css' || draft.mode === 'web-js') && (
              <>
                <div className="form-row-2">
                  <div className="field-group">
                    <label>Стартовый HTML</label>
                    <textarea
                      rows={7}
                      className="mono-textarea"
                      value={lesson.starterHtml || ''}
                      onChange={(e) => onUpdateLesson(lesson.id, { starterHtml: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Эталонный HTML</label>
                    <textarea
                      rows={7}
                      className="mono-textarea"
                      value={lesson.solutionHtml || ''}
                      onChange={(e) => onUpdateLesson(lesson.id, { solutionHtml: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="field-group">
                    <label>Стартовый CSS</label>
                    <textarea
                      rows={6}
                      className="mono-textarea"
                      value={lesson.starterCss || ''}
                      onChange={(e) => onUpdateLesson(lesson.id, { starterCss: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Эталонный CSS</label>
                    <textarea
                      rows={6}
                      className="mono-textarea"
                      value={lesson.solutionCss || ''}
                      onChange={(e) => onUpdateLesson(lesson.id, { solutionCss: e.target.value })}
                    />
                  </div>
                </div>
              </>
            )}

            {draft.mode === 'web-js' && (
              <div className="form-row-2">
                <div className="field-group">
                  <label>Стартовый JavaScript</label>
                  <textarea
                    rows={7}
                    className="mono-textarea"
                    value={lesson.starterJs || ''}
                    onChange={(e) => onUpdateLesson(lesson.id, { starterJs: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Эталонный JavaScript</label>
                  <textarea
                    rows={7}
                    className="mono-textarea"
                    value={lesson.solutionJs || ''}
                    onChange={(e) => onUpdateLesson(lesson.id, { solutionJs: e.target.value })}
                  />
                </div>
              </div>
            )}

            {draft.mode === 'code' && (
              <div className="form-row-2">
                <div className="field-group">
                  <label>Стартовый код ({draft.codeLang})</label>
                  <textarea
                    rows={10}
                    className="mono-textarea"
                    value={lesson.starterCode || ''}
                    onChange={(e) => onUpdateLesson(lesson.id, { starterCode: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Эталонное решение ({draft.codeLang})</label>
                  <textarea
                    rows={10}
                    className="mono-textarea"
                    value={lesson.solutionCode || ''}
                    onChange={(e) => onUpdateLesson(lesson.id, { solutionCode: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="field-group">
              <label>Подсказки (каждая с новой строки)</label>
              <textarea
                rows={3}
                value={hintsText}
                onChange={(e) => {
                  const val = e.target.value;
                  setHintsText(val);
                  onUpdateLesson(lesson.id, {
                    hints: val
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  });
                }}
              />
            </div>
          </>
        )}

        {subTab === 'checks' && (
          <LessonChecksEditor
            checks={lesson.checks}
            onAdd={onAddCheck}
            onUpdate={onUpdateCheck}
            onRemove={onRemoveCheck}
          />
        )}

        {subTab === 'lemmas' && (
          <div className="field-group">
            <label>
              Список лемм урока (формат строки: слово | перевод | /ipa/ | часть речи | пример)
            </label>
            <textarea
              rows={12}
              className="mono-textarea"
              value={lemmasText}
              onChange={(e) => {
                const val = e.target.value;
                setLemmasText(val);
                const parsed = val
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((line, i): LemmaRecord | null => {
                    const [lemma = '', translation = '', ipa = '', pos = 'word', example = ''] =
                      line.split('|').map((p) => p.trim());
                    if (!lemma || !translation) return null;
                    return {
                      id: `${lesson.id}-w-${i + 1}`,
                      lemma,
                      translation,
                      ipa,
                      pos: pos || 'word',
                      level: lesson.level || 'A1',
                      rank: i + 1,
                      example,
                      exampleRu: '',
                    };
                  })
                  .filter((x): x is LemmaRecord => x !== null);
                onUpdateLesson(lesson.id, { lemmas: parsed });
              }}
              placeholder={`achieve | достигать | /əˈtʃiːv/ | verb | We can achieve anything.\nreliable | надёжный | /rɪˈlaɪəbl/ | adj | Local tools are reliable.`}
            />
          </div>
        )}

        {subTab === 'quiz' && (
          <LessonQuizEditor
            quiz={lesson.quiz}
            onAdd={onAddQuizQ}
            onUpdate={onUpdateQuizQ}
            onRemove={onRemoveQuizQ}
          />
        )}
      </div>
    </div>
  );
}

import React from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Settings,
  Sparkles,
  Loader2,
  FolderPlus,
} from 'lucide-react';

export default function BuilderTree({
  draft,
  selected,
  activeLesson,
  isCloudReady,
  aiTopic,
  aiBusy,
  aiErr,
  onSelect,
  onAddModule,
  onRenameModule,
  onDeleteModule,
  onAddLesson,
  onMoveLesson,
  onDeleteLesson,
  onAiTopicChange,
  onGenerateLesson,
}) {
  const targetModId = activeLesson?.moduleId || draft.modules[draft.modules.length - 1]?.id;

  return (
    <aside className="builder-tree">
      <button
        type="button"
        className={`builder-tree-root ${selected === 'course' ? 'active' : ''}`}
        onClick={() => onSelect('course')}
      >
        <Settings size={14} />
        <span>Настройки курса</span>
      </button>

      <div className="builder-tree-head">
        <span>Модули и уроки ({draft.lessons.length})</span>
        <button
          type="button"
          className="icon-btn-sm"
          onClick={onAddModule}
          title="Добавить модуль"
        >
          <FolderPlus size={14} />
        </button>
      </div>

      <div className="builder-tree-scroll">
        {draft.modules.map((mod) => {
          const modLessons = draft.lessons.filter((l) => l.moduleId === mod.id);
          return (
            <div key={mod.id} className="builder-mod">
              <div className="builder-mod-row">
                <input
                  type="text"
                  value={mod.title}
                  onChange={(e) => onRenameModule(mod.id, e.target.value)}
                  aria-label="Название модуля"
                />
                <button
                  type="button"
                  className="icon-btn-sm"
                  onClick={() => onAddLesson(mod.id)}
                  title="Добавить урок в модуль"
                >
                  <Plus size={13} />
                </button>
                {draft.modules.length > 1 && (
                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => onDeleteModule(mod.id)}
                    title="Удалить модуль"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              <div className="builder-mod-lessons">
                {modLessons.map((l) => (
                  <div
                    key={l.id}
                    className={`builder-lesson-row ${selected === l.id ? 'active' : ''}`}
                  >
                    <button
                      type="button"
                      className="builder-lesson-pick"
                      onClick={() => onSelect(l.id)}
                    >
                      <span>{l.num}.</span> {l.title}
                    </button>
                    <div className="builder-lesson-ctrls">
                      <button type="button" onClick={() => onMoveLesson(l.id, -1)} title="Выше">
                        <ArrowUp size={11} />
                      </button>
                      <button type="button" onClick={() => onMoveLesson(l.id, 1)} title="Ниже">
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLesson(l.id)}
                        title="Удалить урок"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {isCloudReady && (
        <div className="builder-ai-box">
          <div className="builder-ai-label">
            <Sparkles size={12} className="accent-sky" /> Добавить урок через Gemini
          </div>
          <div className="builder-ai-row">
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => onAiTopicChange(e.target.value)}
              placeholder="Тема нового урока…"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onGenerateLesson(targetModId);
                }
              }}
            />
            <button
              type="button"
              className="btn-primary sm"
              disabled={aiBusy || !aiTopic.trim()}
              onClick={() => onGenerateLesson(targetModId)}
            >
              {aiBusy ? <Loader2 size={12} className="spin" /> : <Plus size={12} />}
            </button>
          </div>
          {aiErr && <div className="builder-ai-err">{aiErr}</div>}
        </div>
      )}
    </aside>
  );
}

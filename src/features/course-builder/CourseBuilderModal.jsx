import React, { useState } from 'react';
import { X, Save, Download } from 'lucide-react';
import { createBlankLesson, normalizeCourse } from '../../data/courses';
import { generateGeminiLesson, isCloudAiEnabled } from '../../services/ai';
import { exportCourseJson } from '../../services/exportService';
import BuilderTree from './BuilderTree';
import CourseSettingsForm from './CourseSettingsForm';
import LessonEditorForm from './LessonEditorForm';

export default function CourseBuilderModal({
  initialCourse,
  aiSettings,
  serverHealth,
  onSave,
  onClose,
}) {
  const [draft, setDraft] = useState(() => normalizeCourse(initialCourse, false));
  const [selected, setSelected] = useState('course');
  const [lessonSubTab, setLessonSubTab] = useState('theory');
  const [mdPreview, setMdPreview] = useState(false);

  const [aiTopic, setAiTopic] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');
  const [notice, setNotice] = useState('');

  const isCloudReady = isCloudAiEnabled(aiSettings, serverHealth);
  const activeLesson =
    selected !== 'course' ? draft.lessons.find((l) => l.id === selected) : null;

  const updateCourseField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateLesson = (lessonId, patch) => {
    setDraft((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)),
    }));
  };

  const addModule = () => {
    const idx = draft.modules.length + 1;
    const id = `mod-${Date.now().toString(36)}`;
    setDraft((prev) => ({
      ...prev,
      modules: [
        ...prev.modules,
        { id, title: `${idx}. Новый модуль`, subtitle: '', track: prev.badge },
      ],
    }));
  };

  const renameModule = (modId, title) => {
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.id === modId ? { ...m, title } : m)),
    }));
  };

  const deleteModule = (modId) => {
    if (draft.modules.length <= 1) {
      setNotice('В курсе должен остаться хотя бы один модуль.');
      return;
    }
    const fallbackId = draft.modules.find((m) => m.id !== modId).id;
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.filter((m) => m.id !== modId),
      lessons: prev.lessons.map((l) => (l.moduleId === modId ? { ...l, moduleId: fallbackId } : l)),
    }));
  };

  const addLesson = (moduleId) => {
    const nl = createBlankLesson(moduleId, draft.lessons.length + 1, draft.mode, draft.badge);
    setDraft((prev) => ({
      ...prev,
      lessons: [...prev.lessons, nl].map((l, i) => ({ ...l, num: i + 1 })),
    }));
    setSelected(nl.id);
    setLessonSubTab('theory');
  };

  const deleteLesson = (lessonId) => {
    if (draft.lessons.length <= 1) {
      setNotice('В курсе должен быть хотя бы один урок.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== lessonId).map((l, i) => ({ ...l, num: i + 1 })),
    }));
    if (selected === lessonId) setSelected('course');
  };

  const moveLesson = (lessonId, delta) => {
    setDraft((prev) => {
      const idx = prev.lessons.findIndex((l) => l.id === lessonId);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.lessons.length) return prev;
      const copy = [...prev.lessons];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return { ...prev, lessons: copy.map((l, i) => ({ ...l, num: i + 1 })) };
    });
  };

  const handleGenerateLesson = async (modId) => {
    if (!aiTopic.trim() || aiBusy) return;
    setAiBusy(true);
    setAiErr('');
    try {
      const generated = await generateGeminiLesson({
        settings: aiSettings,
        courseTitle: draft.title,
        mode: draft.mode,
        codeLang: draft.codeLang,
        topic: aiTopic.trim(),
        level: draft.level,
      });
      const base = createBlankLesson(modId, draft.lessons.length + 1, draft.mode, draft.badge);
      const merged = {
        ...base,
        ...generated,
        id: base.id,
        moduleId: modId,
        num: draft.lessons.length + 1,
        track: draft.badge,
      };
      setDraft((prev) => ({
        ...prev,
        lessons: [...prev.lessons, merged].map((l, i) => ({ ...l, num: i + 1 })),
      }));
      setSelected(merged.id);
      setAiTopic('');
    } catch (err) {
      setAiErr(err.message);
    } finally {
      setAiBusy(false);
    }
  };

  const handleSave = () => {
    const clean = normalizeCourse({ ...draft, shortTitle: draft.title.slice(0, 26) }, false);
    onSave(clean);
  };

  const addCheck = () => {
    if (!activeLesson) return;
    const defaultType =
      draft.mode === 'code' ? 'codeRegex' : draft.mode === 'web-js' ? 'jsRegex' : 'exists';
    const next = [
      ...(activeLesson.checks || []),
      {
        id: `c-${Date.now().toString(36)}`,
        label: 'Новая проверка',
        type: defaultType,
        selector: defaultType === 'exists' ? 'h1' : '',
        pattern: '',
        includes: '',
        hint: '',
      },
    ];
    updateLesson(activeLesson.id, { checks: next });
  };

  const updateCheck = (idx, patch) => {
    const next = (activeLesson.checks || []).map((c, i) => (i === idx ? { ...c, ...patch } : c));
    updateLesson(activeLesson.id, { checks: next });
  };

  const removeCheck = (idx) => {
    updateLesson(activeLesson.id, {
      checks: (activeLesson.checks || []).filter((_, i) => i !== idx),
    });
  };

  const addQuizQ = () => {
    if (!activeLesson) return;
    updateLesson(activeLesson.id, {
      quiz: [
        ...(activeLesson.quiz || []),
        {
          q: 'Новый вопрос?',
          options: ['Вариант A', 'Вариант B', 'Вариант C'],
          answer: 0,
          explanation: '',
        },
      ],
    });
  };

  const updateQuizQ = (idx, patch) => {
    updateLesson(activeLesson.id, {
      quiz: (activeLesson.quiz || []).map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    });
  };

  const removeQuizQ = (idx) => {
    updateLesson(activeLesson.id, {
      quiz: (activeLesson.quiz || []).filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="modal-backdrop builder-backdrop" onMouseDown={onClose}>
      <div
        className="builder-modal"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Конструктор курса"
      >
        <div className="builder-header">
          <div className="modal-title-row">
            <span
              className="builder-dot"
              style={{ background: draft.accent || 'var(--accent)' }}
            />
            <h2>Конструктор курса: {draft.title || 'Без названия'}</h2>
          </div>
          <div className="builder-header-actions">
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() => exportCourseJson(draft)}
            >
              <Download size={13} /> <span>Экспорт JSON</span>
            </button>
            <button type="button" className="btn-primary sm" onClick={handleSave}>
              <Save size={13} /> <span>Сохранить</span>
            </button>
            <button type="button" className="icon-btn-sm" onClick={onClose} aria-label="Закрыть">
              <X size={16} />
            </button>
          </div>
        </div>

        {notice && (
          <div className="status-box err" style={{ margin: '8px 18px 0' }}>
            <span>{notice}</span>
            <button
              type="button"
              className="icon-btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => setNotice('')}
              aria-label="Скрыть"
            >
              <X size={13} />
            </button>
          </div>
        )}

        <div className="builder-body">
          <BuilderTree
            draft={draft}
            selected={selected}
            activeLesson={activeLesson}
            isCloudReady={isCloudReady}
            aiTopic={aiTopic}
            aiBusy={aiBusy}
            aiErr={aiErr}
            onSelect={setSelected}
            onAddModule={addModule}
            onRenameModule={renameModule}
            onDeleteModule={deleteModule}
            onAddLesson={addLesson}
            onMoveLesson={moveLesson}
            onDeleteLesson={deleteLesson}
            onAiTopicChange={setAiTopic}
            onGenerateLesson={handleGenerateLesson}
          />

          <div className="builder-editor">
            {selected === 'course' && (
              <CourseSettingsForm draft={draft} onUpdateField={updateCourseField} />
            )}

            {activeLesson && (
              <LessonEditorForm
                draft={draft}
                lesson={activeLesson}
                subTab={lessonSubTab}
                mdPreview={mdPreview}
                onSubTabChange={setLessonSubTab}
                onToggleMdPreview={() => setMdPreview((p) => !p)}
                onUpdateLesson={updateLesson}
                onAddCheck={addCheck}
                onUpdateCheck={updateCheck}
                onRemoveCheck={removeCheck}
                onAddQuizQ={addQuizQ}
                onUpdateQuizQ={updateQuizQ}
                onRemoveQuizQ={removeQuizQ}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

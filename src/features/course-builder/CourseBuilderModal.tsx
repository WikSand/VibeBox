import { useEffect, useState } from 'react';
import { Download, Save, X } from 'lucide-react';
import { createBlankLesson, normalizeCourse } from '@/content/courses';
import { generateGeminiLesson, isCloudAiEnabled } from '@/services/ai';
import { exportCourseJson } from '@/services/exportService';
import type { AiSettings, Course, Lesson, LessonCheck, QuizQuestion, ServerHealth } from '@/types';
import BuilderTree from './BuilderTree';
import CourseSettingsForm from './CourseSettingsForm';
import LessonEditorForm from './LessonEditorForm';

interface CourseBuilderModalProps {
  initialCourse: Course;
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  onSave: (course: Course) => void;
  onClose: () => void;
}

export default function CourseBuilderModal({
  initialCourse,
  aiSettings,
  serverHealth,
  onSave,
  onClose,
}: CourseBuilderModalProps) {
  const [draft, setDraft] = useState<Course>(() => normalizeCourse(initialCourse, false));
  const [selected, setSelected] = useState<string>('course');
  const [lessonSubTab, setLessonSubTab] = useState<
    'theory' | 'lemmas' | 'code' | 'checks' | 'quiz'
  >('theory');
  const [mdPreview, setMdPreview] = useState(false);

  const [aiTopic, setAiTopic] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');
  const [notice, setNotice] = useState('');

  const isCloudReady = isCloudAiEnabled(aiSettings, serverHealth);
  const activeLesson =
    selected !== 'course' ? draft.lessons.find((l) => l.id === selected) || null : null;

  useEffect(() => {
    if (draft.mode === 'language' && (lessonSubTab === 'code' || lessonSubTab === 'checks')) {
      setLessonSubTab('theory');
    } else if (draft.mode === 'theory' && lessonSubTab !== 'theory' && lessonSubTab !== 'quiz') {
      setLessonSubTab('theory');
    } else if (draft.mode !== 'language' && lessonSubTab === 'lemmas') {
      setLessonSubTab('theory');
    }
  }, [draft.mode, lessonSubTab]);

  const updateCourseField = <K extends keyof Course>(key: K, value: Course[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateLesson = (lessonId: string, patch: Partial<Lesson>) => {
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

  const renameModule = (modId: string, title: string) => {
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.id === modId ? { ...m, title } : m)),
    }));
  };

  const deleteModule = (modId: string) => {
    if (draft.modules.length <= 1) {
      setNotice('В курсе должен остаться хотя бы один модуль.');
      return;
    }
    const fallback = draft.modules.find((m) => m.id !== modId);
    if (!fallback) return;
    setDraft((prev) => ({
      ...prev,
      modules: prev.modules.filter((m) => m.id !== modId),
      lessons: prev.lessons.map((l) =>
        l.moduleId === modId ? { ...l, moduleId: fallback.id } : l
      ),
    }));
  };

  const renumberByModules = (lessons: Lesson[], modules: Course['modules']) => {
    const ordered: Lesson[] = [];
    const seen = new Set<string>();
    for (const mod of modules) {
      for (const l of lessons) {
        if (l.moduleId === mod.id && !seen.has(l.id)) {
          ordered.push(l);
          seen.add(l.id);
        }
      }
    }
    for (const l of lessons) {
      if (!seen.has(l.id)) ordered.push(l);
    }
    return ordered.map((l, i) => ({ ...l, num: i + 1 }));
  };

  const addLesson = (moduleId: string) => {
    const nl = createBlankLesson(moduleId, draft.lessons.length + 1, draft.mode, draft.badge);
    setDraft((prev) => ({
      ...prev,
      lessons: renumberByModules([...prev.lessons, nl], prev.modules),
    }));
    setSelected(nl.id);
    setLessonSubTab('theory');
  };

  const deleteLesson = (lessonId: string) => {
    if (draft.lessons.length <= 1) {
      setNotice('В курсе должен быть хотя бы один урок.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      lessons: renumberByModules(
        prev.lessons.filter((l) => l.id !== lessonId),
        prev.modules
      ),
    }));
    if (selected === lessonId) setSelected('course');
  };

  const moveLesson = (lessonId: string, delta: number) => {
    setDraft((prev) => {
      const target = prev.lessons.find((l) => l.id === lessonId);
      if (!target) return prev;
      const modIndices = prev.lessons
        .map((l, i) => (l.moduleId === target.moduleId ? i : -1))
        .filter((i) => i >= 0);
      const curPos = modIndices.findIndex((i) => prev.lessons[i].id === lessonId);
      const nextPos = curPos + delta;
      if (curPos < 0 || nextPos < 0 || nextPos >= modIndices.length) return prev;
      const copy = [...prev.lessons];
      const idxA = modIndices[curPos];
      const idxB = modIndices[nextPos];
      [copy[idxA], copy[idxB]] = [copy[idxB], copy[idxA]];
      return { ...prev, lessons: renumberByModules(copy, prev.modules) };
    });
  };

  const handleGenerateLesson = async (modId: string) => {
    if (!aiTopic.trim() || aiBusy) return;
    setAiBusy(true);
    setAiErr('');
    try {
      const generated = (await generateGeminiLesson({
        settings: aiSettings,
        courseTitle: draft.title,
        mode: draft.mode,
        codeLang: draft.codeLang,
        topic: aiTopic.trim(),
        level: draft.level,
      })) as Record<string, any>;
      const base = createBlankLesson(modId, draft.lessons.length + 1, draft.mode, draft.badge);
      const mergedRaw: Record<string, any> = {
        ...base,
        ...generated,
        id: base.id,
        moduleId: modId,
        num: draft.lessons.length + 1,
        track: draft.badge,
        keyTakeaways: Array.isArray(generated.keyTakeaways)
          ? generated.keyTakeaways.map(String)
          : base.keyTakeaways,
        hints: Array.isArray(generated.hints) ? generated.hints.map(String) : base.hints,
        checks: Array.isArray(generated.checks) ? generated.checks : [],
        quiz: Array.isArray(generated.quiz) ? generated.quiz : [],
        lemmas: Array.isArray(generated.lemmas) ? generated.lemmas : [],
      };
      const normalizedContainer = normalizeCourse(
        { ...draft, lessons: [mergedRaw] },
        false
      );
      const merged = normalizedContainer.lessons[0] || base;
      setDraft((prev) => ({
        ...prev,
        lessons: renumberByModules([...prev.lessons, merged], prev.modules),
      }));
      setSelected(merged.id);
      setAiTopic('');
    } catch (err) {
      setAiErr(err instanceof Error ? err.message : 'Ошибка генерации урока.');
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
    const next: LessonCheck[] = [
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

  const updateCheck = (idx: number, patch: Partial<LessonCheck>) => {
    if (!activeLesson) return;
    const next = (activeLesson.checks || []).map((c, i) => (i === idx ? { ...c, ...patch } : c));
    updateLesson(activeLesson.id, { checks: next });
  };

  const removeCheck = (idx: number) => {
    if (!activeLesson) return;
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

  const updateQuizQ = (idx: number, patch: Partial<QuizQuestion>) => {
    if (!activeLesson) return;
    updateLesson(activeLesson.id, {
      quiz: (activeLesson.quiz || []).map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    });
  };

  const removeQuizQ = (idx: number) => {
    if (!activeLesson) return;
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

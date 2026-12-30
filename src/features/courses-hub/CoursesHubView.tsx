import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Copy,
  Download,
  FileJson,
  FileText,
  Languages,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CODE_LANGUAGES,
  COURSE_MODES,
  getCourseJsonTemplate,
  normalizeCourse,
  serializeCourseForExport,
} from '@/content/courses';
import { generateGeminiCourse, isCloudAiEnabled } from '@/services/ai';
import { platform } from '@/platform';
import type { AiSettings, Course, CourseMode, ServerHealth, SettingsTabId } from '@/types';

function ModeIcon({ mode }: { mode: CourseMode }) {
  if (mode === 'web-js') return <Terminal size={13} />;
  if (mode === 'code') return <Code2 size={13} />;
  if (mode === 'language') return <Languages size={13} />;
  if (mode === 'theory') return <FileText size={13} />;
  return <BookOpen size={13} />;
}

function modeLabel(mode: CourseMode, codeLang?: string): string {
  if (mode === 'html-css') return 'HTML + CSS';
  if (mode === 'web-js') return 'HTML + CSS + JS';
  if (mode === 'language') return 'Иностранный язык';
  if (mode === 'theory') return 'Теория + Тест';
  const lang = CODE_LANGUAGES.find((l) => l.id === codeLang);
  return lang ? `Код (${lang.label})` : 'Код';
}

function downloadJson(filename: string, obj: unknown) {
  platform.downloadTextFile(JSON.stringify(obj, null, 2), filename, 'application/json;charset=utf-8');
}

interface CoursesHubViewProps {
  courses: Course[];
  activeCourseId: string;
  completedLessons: string[];
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  onOpenCourse: (id: string) => void;
  onCreateCourse: () => void;
  onEditCourse: (id: string) => void;
  onDuplicateCourse: (id: string) => void;
  onDeleteCourse: (id: string) => void;
  onImportCourse: (course: Course, openImmediately?: boolean) => void;
  onOpenSettings: (tab?: SettingsTabId) => void;
}

export default function CoursesHubView({
  courses,
  activeCourseId,
  completedLessons,
  aiSettings,
  serverHealth,
  onOpenCourse,
  onCreateCourse,
  onEditCourse,
  onDuplicateCourse,
  onDeleteCourse,
  onImportCourse,
  onOpenSettings,
}: CoursesHubViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiLevel, setAiLevel] = useState('Начальный');
  const [aiCount, setAiCount] = useState(4);
  const [aiMode, setAiMode] = useState<CourseMode>('code');
  const [aiLang, setAiLang] = useState('python');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);
  const isCloudReady = isCloudAiEnabled(aiSettings, serverHealth);

  const categories = useMemo(() => {
    const s = new Set(courses.map((c) => c.category || 'Другое'));
    return ['ALL', ...Array.from(s)];
  }, [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (category !== 'ALL' && (c.category || 'Другое') !== category) return false;
      if (q) {
        return `${c.title} ${c.badge} ${c.category} ${c.description}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [courses, category, query]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportError('');
      try {
        const parsed = JSON.parse(String(reader.result)) as Record<string, unknown>;
        if (!parsed || typeof parsed !== 'object') throw new Error('Пустой JSON');
        if (Array.isArray(parsed.courses)) {
          parsed.courses.forEach((raw) =>
            onImportCourse(normalizeCourse(raw as Record<string, unknown>, true))
          );
        } else {
          onImportCourse(normalizeCourse(parsed, true));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
        setImportError(`Не удалось импортировать курс: ${msg}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleGenerateAiCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    try {
      const raw = await generateGeminiCourse({
        settings: aiSettings,
        topic: aiTopic.trim(),
        level: aiLevel,
        lessonCount: aiCount,
        mode: aiMode,
        codeLang: aiLang,
      });
      const course = normalizeCourse(raw, true);
      onImportCourse(course, true);
      setAiModalOpen(false);
      setAiTopic('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Ошибка генерации курса.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="hub-shell"
      onClick={() => {
        if (menuOpenId) {
          setMenuOpenId(null);
          setConfirmDeleteId(null);
        }
      }}
    >
      <div className="hub-container">
        <header className="hub-header">
          <div>
            <h1>Курсы</h1>
            <p>
              Учитесь по встроенным программам, добавляйте свои курсы в конструкторе, импортируйте
              из JSON или генерируйте с помощью Gemini.
            </p>
          </div>
          <div className="hub-actions">
            <button type="button" className="btn-primary" onClick={onCreateCourse}>
              <Plus size={15} />
              <span>Создать курс</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setAiError('');
                setAiModalOpen(true);
              }}
            >
              <Sparkles size={14} />
              <span>Создать с ИИ</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              <span>Импорт JSON</span>
            </button>
            <input ref={fileInputRef} type="file" accept=".json" hidden onChange={handleFileChange} />
          </div>
        </header>

        {importError && (
          <div className="status-box err" style={{ marginBottom: 14 }}>
            <span>{importError}</span>
            <button
              type="button"
              className="icon-btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => setImportError('')}
              aria-label="Скрыть ошибку"
            >
              <X size={13} />
            </button>
          </div>
        )}

        <div className="hub-toolbar">
          <div className="search-box lg">
            <Search size={14} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск курса по названию или теме…"
            />
          </div>

          {categories.length > 2 && (
            <div className="filter-pills">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'ALL' ? 'Все' : cat}
                </button>
              ))}
            </div>
          )}

          <div className="hub-toolbar-right">
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() =>
                downloadJson('markuplab-course-template.json', getCourseJsonTemplate())
              }
              title="Скачать пример JSON для создания курса в текстовом редакторе"
            >
              <FileJson size={13} />
              <span>Шаблон JSON</span>
            </button>
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() => onOpenSettings('appearance')}
              title="Настроить тему, цвета, шрифты и компоновку"
            >
              <SlidersHorizontal size={13} />
              <span>Оформление</span>
            </button>
          </div>
        </div>

        <div className="courses-grid">
          {filtered.map((course) => {
            const total = course.lessons.length;
            const done = course.lessons.filter((l) => completedSet.has(l.id)).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const isActive = course.id === activeCourseId;
            const menuOpen = menuOpenId === course.id;

            return (
              <article
                key={course.id}
                className={`course-card ${isActive ? 'active' : ''}`}
                style={{ '--card-accent': course.accent || 'var(--accent)' } as React.CSSProperties}
              >
                <div className="course-card-bar" />
                <div className="course-card-top">
                  <span className="course-badge">{course.badge}</span>
                  <div className="course-card-top-right">
                    <span className="course-origin">
                      {course.builtIn ? 'Встроенный' : 'Мой курс'}
                    </span>
                    <div className="card-menu-wrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="icon-btn-sm"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setMenuOpenId(menuOpen ? null : course.id);
                        }}
                        aria-label="Действия с курсом"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                      {menuOpen && (
                        <div className="card-dropdown">
                          {!course.builtIn && (
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onEditCourse(course.id);
                              }}
                            >
                              <Pencil size={13} /> Редактировать
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null);
                              onDuplicateCourse(course.id);
                            }}
                          >
                            <Copy size={13} />{' '}
                            {course.builtIn ? 'Создать копию для правки' : 'Дублировать'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null);
                              downloadJson(`${course.id}.json`, serializeCourseForExport(course));
                            }}
                          >
                            <Download size={13} /> Экспорт JSON
                          </button>
                          {!course.builtIn &&
                            (confirmDeleteId !== course.id ? (
                              <button
                                type="button"
                                className="danger"
                                onClick={() => setConfirmDeleteId(course.id)}
                              >
                                <Trash2 size={13} /> Удалить
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="danger"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  setMenuOpenId(null);
                                  onDeleteCourse(course.id);
                                }}
                              >
                                <Trash2 size={13} /> Точно удалить?
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <h2 className="course-card-title">{course.title}</h2>
                <p className="course-card-desc">
                  {course.description || 'Интерактивный курс с теорией и практикой.'}
                </p>

                <div className="course-card-meta">
                  <span>
                    <ModeIcon mode={course.mode} /> {modeLabel(course.mode, course.codeLang)}
                  </span>
                  <span>·</span>
                  <span>{course.modules.length} мод.</span>
                  <span>·</span>
                  <span>{total} ур.</span>
                  <span>·</span>
                  <span>{course.level}</span>
                </div>

                <div className="course-card-prog">
                  <div className="course-prog-row">
                    <span>
                      Пройдено {done} из {total}
                    </span>
                    <strong>{pct}%</strong>
                  </div>
                  <div className="prog-bar">
                    <div
                      className="prog-fill"
                      style={{ width: `${pct}%`, background: course.accent || 'var(--accent)' }}
                    />
                  </div>
                </div>

                <div className="course-card-footer">
                  <button
                    type="button"
                    className="btn-primary sm"
                    onClick={() => onOpenCourse(course.id)}
                  >
                    <span>
                      {done === 0 ? 'Начать курс' : done === total ? 'Повторить' : 'Продолжить'}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                  {!course.builtIn && (
                    <button
                      type="button"
                      className="btn-ghost-xs"
                      onClick={() => onEditCourse(course.id)}
                    >
                      <Pencil size={12} /> Редактор
                    </button>
                  )}
                </div>
              </article>
            );
          })}

          <button type="button" className="course-add-card" onClick={onCreateCourse}>
            <Plus size={22} />
            <strong>Добавить свой курс</strong>
            <span>HTML/CSS, JavaScript, Python, SQL или любой предмет</span>
          </button>
        </div>

        {filtered.length === 0 && (
          <div className="empty-hint lg">По запросу «{query}» курсы не найдены.</div>
        )}
      </div>

      {aiModalOpen && (
        <div className="modal-backdrop" onMouseDown={() => !aiLoading && setAiModalOpen(false)}>
          <div
            className="modal-card"
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Сгенерировать курс с Gemini"
          >
            <div className="modal-header">
              <div className="modal-title-row">
                <Sparkles size={17} className="accent-sky" />
                <h2>Сгенерировать курс с Gemini</h2>
              </div>
              <button
                type="button"
                className="icon-btn-sm"
                onClick={() => !aiLoading && setAiModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {!isCloudReady ? (
              <div className="modal-body">
                <p className="field-hint" style={{ fontSize: '13.5px' }}>
                  Для автоматической генерации курсов подключите API-ключ{' '}
                  <strong>Google Gemini</strong>. После этого вы сможете создать курс по любой теме
                  за 10–20 секунд и при желании отредактировать его вручную.
                </p>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setAiModalOpen(false)}
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setAiModalOpen(false);
                      onOpenSettings('gemini');
                    }}
                  >
                    <Settings size={14} /> Подключить Gemini
                  </button>
                </div>
              </div>
            ) : (
              <form className="modal-body" onSubmit={handleGenerateAiCourse}>
                <div className="field-group">
                  <label htmlFor="ai-course-topic">Тема курса</label>
                  <input
                    id="ai-course-topic"
                    type="text"
                    required
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="Например: Основы Python, SQL SELECT и JOIN, Tailwind CSS, Git для начинающих…"
                    autoFocus
                  />
                </div>

                <div className="form-row-2">
                  <div className="field-group">
                    <label>Формат практики</label>
                    <select
                      value={aiMode}
                      onChange={(e) => setAiMode(e.target.value as CourseMode)}
                    >
                      {COURSE_MODES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {aiMode === 'code' && (
                    <div className="field-group">
                      <label>Язык редактора</label>
                      <select value={aiLang} onChange={(e) => setAiLang(e.target.value)}>
                        {CODE_LANGUAGES.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="form-row-2">
                  <div className="field-group">
                    <label>Уровень</label>
                    <select value={aiLevel} onChange={(e) => setAiLevel(e.target.value)}>
                      <option>Начальный</option>
                      <option>Средний</option>
                      <option>Продвинутый</option>
                    </select>
                  </div>
                  <div className="field-group">
                    <label>Количество уроков ({aiCount})</label>
                    <input
                      type="range"
                      min="2"
                      max="8"
                      value={aiCount}
                      onChange={(e) => setAiCount(+e.target.value)}
                    />
                  </div>
                </div>

                {aiError && <div className="status-box err">{aiError}</div>}

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={aiLoading}
                    onClick={() => setAiModalOpen(false)}
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={aiLoading || !aiTopic.trim()}
                  >
                    {aiLoading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
                    <span>{aiLoading ? 'Генерирую курс…' : 'Сгенерировать'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

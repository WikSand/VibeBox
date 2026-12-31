import { useEffect, useState, useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Flame,
  GitBranch,
  Layers,
  Pencil,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import type { Course } from '@/types';

interface CourseSidebarProps {
  course: Course;
  currentLessonId: string;
  completedLessons: string[];
  xp?: number;
  streakDays?: number;
  onSelectLesson: (id: string) => void;
  onOpenCatalog: () => void;
  onEditCourse?: (() => void) | null;
  onClose?: () => void;
  isDrawer?: boolean;
}

export default function CourseSidebar({
  course,
  currentLessonId,
  completedLessons,
  xp = 0,
  streakDays = 1,
  onSelectLesson,
  onOpenCatalog,
  onEditCourse,
  onClose,
  isDrawer = false,
}: CourseSidebarProps) {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setQuery('');
    setTrackFilter('ALL');
  }, [course?.id]);

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const lessons = course?.lessons || [];
  const modules = course?.modules || [];

  const uniqueTracks = useMemo(() => {
    const s = new Set(lessons.map((l) => l.track).filter(Boolean));
    return Array.from(s);
  }, [lessons]);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules
      .map((mod) => {
        const modLessons = lessons.filter((l) => {
          if (l.moduleId !== mod.id) return false;
          if (trackFilter !== 'ALL' && l.track !== trackFilter) return false;
          if (q) {
            return `${l.num} ${l.title} ${l.summary}`.toLowerCase().includes(q);
          }
          return true;
        });
        return { ...mod, lessons: modLessons };
      })
      .filter((m) => m.lessons.length > 0);
  }, [modules, lessons, query, trackFilter]);

  const toggleMod = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const courseDone = lessons.filter((l) => completedSet.has(l.id)).length;
  const totalPct = lessons.length > 0 ? Math.round((courseDone / lessons.length) * 100) : 0;

  return (
    <aside className={`course-sidebar ${isDrawer ? 'drawer' : ''}`} aria-label="Программа курса">
      <div className="sidebar-top">
        <div className="sidebar-head-row">
          <button
            type="button"
            className="sidebar-back-btn"
            onClick={onOpenCatalog}
            title="Перейти к каталогу курсов"
          >
            <ArrowLeft size={13} />
            <span>Все курсы</span>
          </button>
          <div className="sidebar-head-actions">
            {onEditCourse && !course?.builtIn && (
              <button
                type="button"
                className="icon-btn-sm"
                onClick={onEditCourse}
                title="Редактировать курс"
              >
                <Pencil size={13} />
              </button>
            )}
            {onClose && (
              <button
                type="button"
                className="icon-btn-sm"
                onClick={onClose}
                title="Закрыть"
                aria-label="Закрыть"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        <strong className="sidebar-course-title">{course?.title}</strong>

        <div className="sidebar-prog-head">
          <span>
            {courseDone} из {lessons.length} ({totalPct}%)
          </span>
          <span className="sidebar-xp">
            <Flame size={11} className="accent-orange" /> {streakDays} дн · {xp} XP
          </span>
        </div>
        <div className="prog-bar">
          <div
            className="prog-fill"
            style={{ width: `${totalPct}%`, background: course?.accent || undefined }}
          />
        </div>

        <div className="search-box">
          <Search size={13} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Найти урок…"
          />
        </div>

        {uniqueTracks.length > 1 && (
          <div className="filter-pills">
            <button
              type="button"
              className={`pill-btn ${trackFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => setTrackFilter('ALL')}
            >
              Все
            </button>
            {uniqueTracks.map((tr) => (
              <button
                key={tr}
                type="button"
                className={`pill-btn ${trackFilter === tr ? 'active' : ''}`}
                onClick={() => setTrackFilter(tr)}
              >
                {tr === 'PROJECT'
                  ? 'Проекты'
                  : tr === 'THEORY'
                  ? 'Теория'
                  : tr === 'SYNTAX'
                  ? 'Синтаксис'
                  : tr}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-tree">
        {filteredModules.map((mod) => {
          const isOpen = query.trim().length > 0 || !collapsed[mod.id];
          const modAll = lessons.filter((l) => l.moduleId === mod.id);
          const modDone = modAll.filter((l) => completedSet.has(l.id)).length;

          return (
            <div key={mod.id} className="mod-group">
              <button type="button" className="mod-header" onClick={() => toggleMod(mod.id)}>
                <span className="mod-chev">
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </span>
                <span className="mod-title">{mod.title}</span>
                <span
                  className={`mod-count ${
                    modDone === modAll.length && modAll.length > 0 ? 'done' : ''
                  }`}
                >
                  {modDone}/{modAll.length}
                </span>
              </button>

              {isOpen && (
                <div className="mod-lessons">
                  {mod.lessons.map((lesson) => {
                    const active = lesson.id === currentLessonId;
                    const done = completedSet.has(lesson.id);
                    const isProj = lesson.track === 'PROJECT' || Boolean(lesson.projectId);
                    const isCardsOnly = Boolean(lesson.theoryOnly && lesson.cards?.length);
                    const isContinuation = Boolean(lesson.continuesFrom);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className={`lesson-item ${active ? 'active' : ''} ${done ? 'done' : ''} ${
                          isContinuation ? 'branch-step' : ''
                        }`}
                        onClick={() => onSelectLesson(lesson.id)}
                      >
                        <span className="lesson-status-icon">
                          {done ? (
                            <CheckCircle2 size={14} className="ok-icon" />
                          ) : lesson.isProjectFinal ? (
                            <Trophy size={13} className="proj-icon" />
                          ) : isProj ? (
                            <GitBranch size={13} className="proj-icon" />
                          ) : isCardsOnly ? (
                            <Layers size={13} />
                          ) : (
                            <Circle size={13} />
                          )}
                        </span>
                        <span className="lesson-item-title">
                          <span className="lesson-num">{lesson.num}.</span> {lesson.title}
                        </span>
                        {lesson.projectStep && (
                          <span className="lesson-step-pill">
                            {lesson.projectStep}/{lesson.projectTotalSteps || '?'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {filteredModules.length === 0 && (
          <div className="empty-hint">Ничего не найдено по запросу «{query}».</div>
        )}
      </div>
    </aside>
  );
}

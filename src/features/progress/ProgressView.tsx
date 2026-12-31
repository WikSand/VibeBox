import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crosshair,
  Download,
  Dumbbell,
  Flame,
  Languages,
  Layers,
  RotateCcw,
  Trophy,
  Upload,
} from 'lucide-react';
import { getLevelInfo, isValidProgressBackup } from '@/services/storage';
import { exportProgressBackup } from '@/services/exportService';
import { computeProgressStats } from '@/services/progressStats';
import type { Course, LemmaSummary, ProgressStats, UserProgress } from '@/types';

interface ProgressViewProps {
  courses: Course[];
  progress: UserProgress;
  stats?: ProgressStats;
  lemmaSummary?: Partial<LemmaSummary>;
  onOpenLesson: (courseId: string, lessonId: string) => void;
  onImportProgress: (imported: Partial<UserProgress>) => void;
  onResetProgress: () => void;
}

export default function ProgressView({
  courses,
  progress,
  stats: propStats,
  lemmaSummary = { total: 96, goal: 42000 },
  onOpenLesson,
  onImportProgress,
  onResetProgress,
}: ProgressViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importErr, setImportErr] = useState('');

  const stats = propStats || computeProgressStats(progress, courses, progress?.activeCourseId);
  const doneSet = stats.completedLessonSet;
  const levelInfo = getLevelInfo(stats.xp);

  const activeLessons = (stats.activeCourse?.lessons || []).map((l) => ({
    ...l,
    courseId: stats.activeCourse!.id,
  }));
  const allLessons = courses.flatMap((c) => c.lessons.map((l) => ({ ...l, courseId: c.id })));
  const nextRecommended =
    activeLessons.find((l) => !doneSet.has(l.id)) ||
    allLessons.find((l) => !doneSet.has(l.id)) ||
    allLessons[0];

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportErr('');
      try {
        const parsed = JSON.parse(String(reader.result));
        if (isValidProgressBackup(parsed)) {
          onImportProgress(parsed as Partial<UserProgress>);
        } else {
          setImportErr('Файл не является корректной резервной копией прогресса.');
        }
      } catch {
        setImportErr('Не удалось прочитать JSON-файл резервной копии.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const { lessonsXp, drillsXp, selectorsXp, flashcardsXp, quizzesXp, lemmasXp } =
    stats.xpBreakdown;

  return (
    <div className="prog-shell">
      <div className="prog-hero">
        <div>
          <span className="level-badge">
            Уровень {levelInfo.level} · {levelInfo.name}
          </span>
          <h1>Общий прогресс обучения</h1>
          <div className="xp-bar-wrap">
            <div className="xp-bar-labels">
              <strong>{stats.xp} XP</strong>
              <span>
                {levelInfo.next
                  ? `До «${levelInfo.next.name}»: ${Math.max(0, levelInfo.next.min - stats.xp)} XP`
                  : 'Максимальный уровень'}
              </span>
            </div>
            <div className="prog-bar lg">
              <div className="prog-fill" style={{ width: `${levelInfo.pct}%` }} />
            </div>
          </div>
          {stats.xp > 0 && (
            <div className="xp-breakdown">
              {lessonsXp > 0 && <span>Уроки: +{lessonsXp}</span>}
              {drillsXp > 0 && <span>Задачи: +{drillsXp}</span>}
              {selectorsXp > 0 && <span>Селекторы: +{selectorsXp}</span>}
              {flashcardsXp > 0 && <span>Карточки: +{flashcardsXp}</span>}
              {quizzesXp > 0 && <span>Тесты: +{quizzesXp}</span>}
              {lemmasXp > 0 && <span>Леммы: +{lemmasXp}</span>}
            </div>
          )}
        </div>

        {nextRecommended && (
          <button
            type="button"
            className="btn-primary lg"
            onClick={() => onOpenLesson(nextRecommended.courseId, nextRecommended.id)}
          >
            <span>Продолжить: Урок {nextRecommended.num}</span>
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <BookOpen size={18} className="accent-sky" />
          <div className="kpi-val">
            {stats.activeCourseDone} / {stats.activeCourseTotal}
          </div>
          <div className="kpi-label">
            Текущий курс ({stats.activeCoursePct}%)
            {courses.length > 1 && (
              <span className="kpi-sub">
                Всего по {courses.length} курсам: {stats.totalLessonsDone}/{stats.totalLessons}
              </span>
            )}
          </div>
        </div>
        <div className="kpi-card">
          <Flame size={18} className="accent-orange" />
          <div className="kpi-val">{stats.streakDays} дн.</div>
          <div className="kpi-label">
            Серия занятий
            <span className="kpi-sub">
              {stats.streakDays === 0 ? 'Засчитывается за задания' : 'Активные дни подряд'}
            </span>
          </div>
        </div>
        <div className="kpi-card">
          <Dumbbell size={18} className="accent-emerald" />
          <div className="kpi-val">
            {stats.drillsDone} / {stats.drillsTotal}
          </div>
          <div className="kpi-label">Задач в тренажёре</div>
        </div>
        <div className="kpi-card">
          <Crosshair size={18} className="accent-sky" />
          <div className="kpi-val">
            {stats.selectorsDone} / {stats.selectorsTotal}
          </div>
          <div className="kpi-label">CSS-селекторов</div>
        </div>
        <div className="kpi-card">
          <Layers size={18} className="accent-emerald" />
          <div className="kpi-val">
            {stats.flashcardsDone} / {stats.flashcardsTotal}
          </div>
          <div className="kpi-label">Флеш-карточек изучено</div>
        </div>
        <div className="kpi-card">
          <Languages size={18} className="accent-sky" />
          <div className="kpi-val">
            {stats.lemmasMastered} / {(lemmaSummary?.total || 96).toLocaleString('ru-RU')}
          </div>
          <div className="kpi-label">
            Лемм закреплено (SRS)
            <span className="kpi-sub">
              Цель: {(lemmaSummary?.goal || 42000).toLocaleString('ru-RU')} · На сегодня:{' '}
              {stats.lemmasDue}
            </span>
          </div>
        </div>
        <div className="kpi-card">
          <Trophy size={18} className="accent-orange" />
          <div className="kpi-val">{stats.quizCount ? `${stats.quizPct}%` : '—'}</div>
          <div className="kpi-label">
            Точность в тестах
            {stats.quizCount > 0 && (
              <span className="kpi-sub">
                {stats.quizBestSum}/{stats.quizTotalSum} верных ({stats.quizCount} тест.)
              </span>
            )}
          </div>
        </div>
      </div>

      {courses.map((course) => {
        const cDone = course.lessons.filter((l) => doneSet.has(l.id)).length;
        const cPct =
          course.lessons.length > 0 ? Math.round((cDone / course.lessons.length) * 100) : 0;

        return (
          <section key={course.id} className="prog-course-section">
            <div className="prog-course-head">
              <div>
                <span
                  className="course-badge"
                  style={{ '--card-accent': course.accent || 'var(--accent)' } as React.CSSProperties}
                >
                  {course.badge}
                </span>
                <h2>{course.title}</h2>
              </div>
              <span className="mod-pct">
                {cDone} / {course.lessons.length} ({cPct}%)
              </span>
            </div>

            <div className="modules-grid">
              {course.modules.map((mod) => {
                const ls = course.lessons.filter((l) => l.moduleId === mod.id);
                const done = ls.filter((l) => doneSet.has(l.id)).length;
                const pct = ls.length > 0 ? Math.round((done / ls.length) * 100) : 0;
                return (
                  <div key={mod.id} className="mod-card">
                    <div className="mod-card-head">
                      <h3>{mod.title}</h3>
                      <span className="mod-pct">
                        {done}/{ls.length}
                      </span>
                    </div>
                    {mod.subtitle && <p>{mod.subtitle}</p>}
                    <div className="prog-bar">
                      <div
                        className="prog-fill"
                        style={{
                          width: `${pct}%`,
                          background: course.accent || 'var(--accent)',
                        }}
                      />
                    </div>
                    <div className="mod-card-links">
                      {ls.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          className={`mini-lesson-chip ${doneSet.has(l.id) ? 'done' : ''}`}
                          onClick={() => onOpenLesson(course.id, l.id)}
                          title={l.title}
                        >
                          {doneSet.has(l.id) && <CheckCircle2 size={10} />}
                          <span>Урок {l.num}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="backup-bar">
        <div>
          <strong>Резервная копия данных</strong>
          <p>Сохраняет прогресс, настройки оформления, проекты и все ваши курсы в JSON.</p>
          {importErr && (
            <div className="status-box err mt-6">
              <span>{importErr}</span>
            </div>
          )}
        </div>
        <div className="backup-actions">
          <button
            type="button"
            className="btn-secondary sm"
            onClick={() => exportProgressBackup(progress)}
          >
            <Download size={13} /> Экспорт JSON
          </button>
          <button
            type="button"
            className="btn-secondary sm"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={13} /> Импорт JSON
          </button>
          <input ref={fileRef} type="file" accept=".json" hidden onChange={handleImportFile} />
          {!confirmReset ? (
            <button
              type="button"
              className="btn-danger-xs"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={13} /> Сбросить прогресс
            </button>
          ) : (
            <div className="confirm-inline">
              <span>Сбросить прогресс?</span>
              <button
                type="button"
                className="btn-danger-xs"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Да
              </button>
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setConfirmReset(false)}
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

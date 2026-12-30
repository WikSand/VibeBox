import type React from 'react';
import {
  ArrowRight,
  BookMarked,
  Clock,
  Code2,
  Dumbbell,
  Flame,
  Languages,
  LayoutGrid,
  MessageSquare,
  Play,
  Plus,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getCourseDomain } from '@/content/courses';
import { LEMMA_TARGET_GOAL } from '@/services/lemmaDb';
import type {
  AppView,
  Course,
  CourseDomain,
  LemmaSummary,
  Lesson,
  ProgressStats,
  UserProfile,
} from '@/types';

function getGreeting(name?: string): string {
  const hour = new Date().getHours();
  const base =
    hour < 6
      ? 'Доброй ночи'
      : hour < 12
      ? 'Доброе утро'
      : hour < 18
      ? 'Добрый день'
      : 'Добрый вечер';
  return name ? `${base}, ${name}` : base;
}

interface HomeViewProps {
  brandName?: string;
  profile?: Partial<UserProfile>;
  activeDomain?: CourseDomain;
  activeCourse?: Course;
  currentLesson?: Lesson;
  courses?: Course[];
  stats: ProgressStats;
  lemmaSummary?: Partial<LemmaSummary>;
  onContinueLesson: () => void;
  onSelectDomain: (domain: CourseDomain, targetView?: AppView) => void;
  onNavigate: (view: AppView) => void;
  onCreateCourse: () => void;
}

export default function HomeView({
  brandName = 'VibeBox',
  profile = {},
  activeDomain = 'code',
  activeCourse,
  currentLesson,
  courses = [],
  stats,
  lemmaSummary = { total: 96, goal: LEMMA_TARGET_GOAL },
  onContinueLesson,
  onSelectDomain,
  onNavigate,
  onCreateCourse,
}: HomeViewProps) {
  const codeCourses = courses.filter((c) => getCourseDomain(c) === 'code');
  const langCourses = courses.filter((c) => getCourseDomain(c) === 'language');

  const codeLessonsTotal = codeCourses.reduce((s, c) => s + (c.lessons?.length || 0), 0);
  const codeLessonsDone = codeCourses.reduce(
    (s, c) => s + (c.lessons || []).filter((l) => stats.completedLessonSet.has(l.id)).length,
    0
  );

  const langLessonsTotal = langCourses.reduce((s, c) => s + (c.lessons?.length || 0), 0);
  const langLessonsDone = langCourses.reduce(
    (s, c) => s + (c.lessons || []).filter((l) => stats.completedLessonSet.has(l.id)).length,
    0
  );

  const dailyGoalMin = profile?.dailyGoalMin || 15;
  const activeIsLang = getCourseDomain(activeCourse) === 'language';
  const lemmaTotal = lemmaSummary?.total || 96;
  const lemmaGoal = lemmaSummary?.goal || LEMMA_TARGET_GOAL;

  return (
    <div className="home-shell">
      <div className="home-container">
        <header className="home-header">
          <div>
            <span className="home-kicker">
              <Sparkles size={13} /> {brandName} · Главная
            </span>
            <h1>{getGreeting(profile?.name)}</h1>
          </div>
          <div className="home-status-pills">
            <div className="home-stat-pill">
              <Flame size={15} className="accent-orange" />
              <span>
                <strong>{stats.streakDays}</strong> дн. подряд
              </span>
            </div>
            <div className="home-stat-pill">
              <Clock size={15} className="accent-sky" />
              <span>
                Цель: <strong>{dailyGoalMin} мин</strong>
              </span>
            </div>
            <div className="home-stat-pill">
              <Sparkles size={15} className="accent-emerald" />
              <span>
                <strong>{stats.xp}</strong> XP
              </span>
            </div>
          </div>
        </header>

        {activeCourse && currentLesson && (
          <section className="home-hero-card">
            <div className="home-hero-glow" aria-hidden="true" />
            <div className="home-hero-main">
              <div className="home-hero-badges">
                <span
                  className="course-badge"
                  style={{ '--card-accent': activeCourse.accent } as React.CSSProperties}
                >
                  {activeCourse.badge}
                </span>
                <span className="home-hero-meta">
                  {activeIsLang ? 'Иностранные языки' : 'Разработка и вёрстка'} · Урок{' '}
                  {currentLesson.num} из {activeCourse.lessons.length}
                </span>
              </div>
              <h2>{currentLesson.title}</h2>
              <p>{currentLesson.summary || activeCourse.description}</p>
              <div className="home-hero-prog">
                <div className="prog-bar lg">
                  <div
                    className="prog-fill"
                    style={{
                      width: `${stats.activeCoursePct}%`,
                      background: activeCourse.accent || 'var(--accent)',
                    }}
                  />
                </div>
                <span>
                  {stats.activeCourseDone}/{stats.activeCourseTotal} ({stats.activeCoursePct}%)
                </span>
              </div>
            </div>

            <div className="home-hero-cta">
              <button type="button" className="btn-primary lg" onClick={onContinueLesson}>
                <Play size={16} />
                <span>Продолжить обучение</span>
              </button>
              <button type="button" className="btn-secondary" onClick={() => onNavigate('courses')}>
                <LayoutGrid size={14} />
                <span>Все курсы ({courses.length})</span>
              </button>
            </div>
          </section>
        )}

        <section className="home-section">
          <div className="home-section-head">
            <h3>Направления обучения</h3>
            <span>Выберите пространство — меню и инструменты подстроятся автоматически</span>
          </div>

          <div className="home-hub-grid">
            <article
              className={`home-hub-card code ${activeDomain === 'code' ? 'active' : ''}`}
              onClick={() => onSelectDomain('code', 'learn')}
            >
              <div className="home-hub-top">
                <span className="home-hub-icon code">
                  <Code2 size={22} />
                </span>
                <span className="home-hub-tag">
                  {codeCourses.length} курс. · {codeLessonsDone}/{codeLessonsTotal} ур.
                </span>
              </div>
              <h2>Разработка и вёрстка</h2>
              <p>
                HTML5, CSS3, JavaScript, Python и кастомные курсы: редактор кода, живое превью,
                тренажёр селекторов и песочница.
              </p>
              <div className="home-hub-footer">
                <span className="home-hub-link">
                  Открыть направление <ArrowRight size={14} />
                </span>
                <div className="home-hub-mini-btns" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => onSelectDomain('code', 'practice')}
                  >
                    Тренажёр
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => onSelectDomain('code', 'playground')}
                  >
                    Песочница
                  </button>
                </div>
              </div>
            </article>

            <article
              className={`home-hub-card lang ${activeDomain === 'language' ? 'active' : ''}`}
              onClick={() => onSelectDomain('language', 'learn')}
            >
              <div className="home-hub-top">
                <span className="home-hub-icon lang">
                  <Languages size={22} />
                </span>
                <span className="home-hub-tag">
                  {lemmaTotal.toLocaleString('ru-RU')} / {lemmaGoal.toLocaleString('ru-RU')} лемм
                </span>
              </div>
              <h2>Иностранные языки · 42 000 лемм</h2>
              <p>
                Английский A1–A2 и расширяемый словарь на 42 000 лемм (IndexedDB), интервальное
                повторение SRS, офлайн-озвучка и ИИ-диалоги.
              </p>
              <div className="home-hub-footer">
                <span className="home-hub-link">
                  {langLessonsDone}/{langLessonsTotal} уроков · Открыть <ArrowRight size={14} />
                </span>
                <div className="home-hub-mini-btns" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => onSelectDomain('language', 'dictionary')}
                  >
                    Словарь {stats.lemmasDue > 0 ? `(${stats.lemmasDue})` : ''}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => onSelectDomain('language', 'dialogue')}
                  >
                    ИИ-диалог
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="home-section">
          <div className="home-section-head">
            <h3>Быстрый старт</h3>
          </div>
          <div className="home-bento-row">
            <button
              type="button"
              className="bento-tile"
              onClick={() => onSelectDomain('language', 'dictionary')}
            >
              <BookMarked size={18} className="accent-sky" />
              <strong>Словарь и SRS</strong>
              <span>
                {stats.lemmasDue > 0
                  ? `На сегодня к повторению: ${stats.lemmasDue}`
                  : `В базе ${lemmaTotal.toLocaleString('ru-RU')} лемм · импорт до 42 000`}
              </span>
            </button>

            <button
              type="button"
              className="bento-tile"
              onClick={() => onSelectDomain('language', 'lang-practice')}
            >
              <Dumbbell size={18} className="accent-emerald" />
              <strong>Практика языка</strong>
              <span>Перевод, сборка фраз и пропуски с озвучкой</span>
            </button>

            <button
              type="button"
              className="bento-tile"
              onClick={() => onSelectDomain('language', 'dialogue')}
            >
              <MessageSquare size={18} className="accent-orange" />
              <strong>ИИ-диалоги</strong>
              <span>5 ролевых сцен + разбор ошибок</span>
            </button>

            <button
              type="button"
              className="bento-tile"
              onClick={() => onSelectDomain('code', 'playground')}
            >
              <Terminal size={18} className="accent-sky" />
              <strong>Песочница кода</strong>
              <span>Свободная вёрстка HTML и CSS с превью</span>
            </button>

            <button type="button" className="bento-tile" onClick={onCreateCourse}>
              <Plus size={18} className="accent-emerald" />
              <strong>Конструктор курсов</strong>
              <span>Создать курс по коду или языкам</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

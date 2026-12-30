import {
  BookMarked,
  BookOpen,
  Code2,
  Dumbbell,
  Languages,
  LayoutGrid,
  Library,
  MessageSquare,
  Moon,
  PanelLeft,
  Pencil,
  Settings,
  Sparkles,
  Sun,
  BarChart3,
} from 'lucide-react';
import type { AppView, Course, CourseDomain, ThemeMode } from '@/types';

interface NavItem {
  id: AppView;
  label: string;
  icon: typeof BookOpen;
}

const CODE_NAV_ITEMS: NavItem[] = [
  { id: 'courses', label: 'Курсы', icon: LayoutGrid },
  { id: 'learn', label: 'Урок', icon: BookOpen },
  { id: 'practice', label: 'Тренажёр', icon: Dumbbell },
  { id: 'playground', label: 'Песочница', icon: Code2 },
  { id: 'reference', label: 'Справочник', icon: Library },
  { id: 'progress', label: 'Прогресс', icon: BarChart3 },
];

const LANG_NAV_ITEMS: NavItem[] = [
  { id: 'courses', label: 'Курсы', icon: LayoutGrid },
  { id: 'learn', label: 'Урок', icon: BookOpen },
  { id: 'dictionary', label: 'Словарь', icon: BookMarked },
  { id: 'lang-practice', label: 'Практика', icon: Dumbbell },
  { id: 'dialogue', label: 'ИИ-диалог', icon: MessageSquare },
  { id: 'progress', label: 'Прогресс', icon: BarChart3 },
];

export interface TopbarProps {
  view: AppView;
  activeDomain?: CourseDomain;
  brandLabel?: string;
  activeCourse?: Course;
  sidebarOpen: boolean;
  aiOpen: boolean;
  isCloudAi: boolean;
  themeMode: ThemeMode;
  lemmasDue?: number;
  onToggleSidebar: () => void;
  onGoHome: () => void;
  onSelectDomain: (domain: CourseDomain) => void;
  onSelectView: (view: AppView) => void;
  onEditCourse: () => void;
  onToggleAi: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export default function Topbar({
  view,
  activeDomain = 'code',
  brandLabel = 'VibeBox',
  activeCourse,
  sidebarOpen,
  aiOpen,
  isCloudAi,
  themeMode,
  lemmasDue = 0,
  onToggleSidebar,
  onGoHome,
  onSelectDomain,
  onSelectView,
  onEditCourse,
  onToggleAi,
  onToggleTheme,
  onOpenSettings,
}: TopbarProps) {
  const navItems = activeDomain === 'language' ? LANG_NAV_ITEMS : CODE_NAV_ITEMS;

  return (
    <header className="topbar vb-topbar">
      <div className="topbar-left">
        {view === 'learn' && (
          <button
            type="button"
            className={`icon-btn ${sidebarOpen ? 'active' : ''}`}
            onClick={onToggleSidebar}
            title="Программа курса (Ctrl+B)"
            aria-label="Программа курса"
          >
            <PanelLeft size={16} />
          </button>
        )}

        <button
          type="button"
          className={`brand vb-brand ${view === 'home' ? 'active' : ''}`}
          onClick={onGoHome}
          title="На главную страницу"
        >
          <span className="vb-brand-mark">VB</span>
          <span className="brand-name">{brandLabel}</span>
        </button>

        <div className="vb-domain-switch" role="group" aria-label="Направление обучения">
          <button
            type="button"
            className={activeDomain === 'code' ? 'active' : ''}
            onClick={() => onSelectDomain('code')}
            title="Направление: Разработка и вёрстка"
          >
            <Code2 size={13} />
            <span>Код</span>
          </button>
          <button
            type="button"
            className={activeDomain === 'language' ? 'active' : ''}
            onClick={() => onSelectDomain('language')}
            title="Направление: Иностранные языки"
          >
            <Languages size={13} />
            <span>Языки</span>
          </button>
        </div>
      </div>

      <nav className="top-nav vb-top-nav" aria-label="Разделы">
        {navItems.map((item) => {
          const Icon = item.icon;
          const showDueBadge = item.id === 'dictionary' && lemmasDue > 0;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn vb-nav-btn ${view === item.id ? 'active' : ''}`}
              onClick={() => onSelectView(item.id)}
            >
              <Icon size={15} />
              <span>{item.label}</span>
              {showDueBadge && <span className="vb-nav-badge">{lemmasDue}</span>}
            </button>
          );
        })}
      </nav>

      <div className="topbar-right">
        {view === 'learn' && activeCourse && !activeCourse.builtIn && (
          <button
            type="button"
            className="icon-btn"
            onClick={onEditCourse}
            title="Редактировать текущий курс"
            aria-label="Редактировать курс"
          >
            <Pencil size={15} />
          </button>
        )}

        <button
          type="button"
          className={`ai-pill ${aiOpen ? 'active' : ''}`}
          onClick={onToggleAi}
          title="Открыть ИИ-наставника"
        >
          <span className={`ai-dot ${isCloudAi ? 'cloud' : ''}`} />
          <Sparkles size={14} />
          <span>ИИ</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={themeMode === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          aria-label="Переключить тему"
        >
          {themeMode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          title="Настройки, оформление и Gemini API"
          aria-label="Настройки"
        >
          <Settings size={15} />
        </button>
      </div>
    </header>
  );
}

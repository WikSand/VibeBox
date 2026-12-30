import { ShieldCheck } from 'lucide-react';

export interface StatusbarProps {
  courseBadge: string;
  completedCount: number;
  totalInCourse: number;
  xp: number;
  isCloudAi: boolean;
  model: string;
  appVersion?: string;
  isPatched?: boolean;
  onOpenCourses: () => void;
  onOpenGeminiSettings: () => void;
  onOpenUpdates: () => void;
}

export default function Statusbar({
  courseBadge,
  completedCount,
  totalInCourse,
  xp,
  isCloudAi,
  model,
  appVersion,
  isPatched,
  onOpenCourses,
  onOpenGeminiSettings,
  onOpenUpdates,
}: StatusbarProps) {
  return (
    <footer className="statusbar">
      <div className="status-left">
        <button
          type="button"
          className="status-course-btn"
          onClick={onOpenCourses}
          title="Сменить курс"
        >
          {courseBadge} · {completedCount}/{totalInCourse}
        </button>
        <span className="status-sep">·</span>
        <span>{xp} XP</span>
      </div>
      <div className="status-right">
        {appVersion && (
          <>
            <button
              type="button"
              className="status-course-btn"
              onClick={onOpenUpdates}
              title="Версия и обновление приложения"
            >
              v{appVersion}
              {isPatched ? ' · патч' : ''}
            </button>
            <span className="status-sep">·</span>
          </>
        )}
        <button
          type="button"
          className={`status-course-btn status-net-btn ${isCloudAi ? 'online' : 'offline'}`}
          onClick={onOpenGeminiSettings}
          title="Настройки автономного режима и облачного ИИ"
        >
          <ShieldCheck size={12} />
          <span>{isCloudAi ? `Gemini (по запросу) · ${model}` : 'Локально · без сети'}</span>
        </button>
      </div>
    </footer>
  );
}

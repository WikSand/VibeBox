import { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import { InlineMd } from '@/shared/RichText';
import type { CheckResult, Lesson } from '@/types';

interface TasksTabProps {
  lesson: Lesson;
  checkResults: CheckResult[];
  isCompleted: boolean;
  allPassed: boolean;
  availableHints: string[];
  onRunChecks: () => void;
  onToggleComplete: () => void;
  onResetCode: () => void;
  onApplySolution: () => void;
  onAskAi: (prompt: string) => void;
}

export default function TasksTab({
  lesson,
  checkResults,
  isCompleted,
  allPassed,
  availableHints,
  onRunChecks,
  onToggleComplete,
  onResetCode,
  onApplySolution,
  onAskAi,
}: TasksTabProps) {
  const [revealedHints, setRevealedHints] = useState(0);
  const [confirmSol, setConfirmSol] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setRevealedHints(0);
    setConfirmSol(false);
    setConfirmReset(false);
  }, [lesson.id]);

  const totalChecks = lesson.checks?.length || 0;

  return (
    <div className="tasks-body">
      <div className="task-brief">
        <h3>Практическое задание</h3>
        <p>
          <InlineMd text={lesson.taskIntro} />
        </p>
      </div>

      {allPassed && (
        <div className="success-banner">
          <Award size={19} />
          <div>
            <strong>
              {lesson.isProjectFinal
                ? `Проект «${lesson.projectTitle || lesson.title}» готов на 100%!`
                : 'Урок выполнен на 100%'}
            </strong>
            <span>
              {lesson.isProjectFinal
                ? `Все проверки пройдены (+${lesson.xp} XP). Скачайте готовый проект себе на ПК кнопкой выше или переходите к следующей ветке.`
                : `Все проверки пройдены (+${lesson.xp} XP). Закрепите тему мини-тестом или переходите к следующему уроку.`}
            </span>
          </div>
        </div>
      )}

      <div className="checks-list">
        {(lesson.checks || []).map((check) => {
          const res = checkResults.find((r) => r.id === check.id);
          const state = res ? (res.passed ? 'pass' : 'fail') : 'idle';
          return (
            <div key={check.id} className={`check-row ${state}`}>
              <span className="check-icon">
                {state === 'pass' ? (
                  <CheckCircle2 size={16} />
                ) : state === 'fail' ? (
                  <XCircle size={16} />
                ) : (
                  <Circle size={16} />
                )}
              </span>
              <div className="check-text">
                <div>{check.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="task-actions">
        {totalChecks > 0 ? (
          <button type="button" className="btn-primary" onClick={onRunChecks}>
            <Play size={14} />
            <span>Проверить код</span>
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onToggleComplete}>
            <CheckCircle2 size={14} />
            <span>{isCompleted ? 'Урок пройден' : 'Отметить выполненным'}</span>
          </button>
        )}
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            onAskAi('Проверь мой код, найди ошибки и подскажи, как улучшить решение.')
          }
        >
          <Sparkles size={14} />
          <span>Проверить с ИИ</span>
        </button>
      </div>

      {availableHints.length > 0 && (
        <div className="hints-box">
          <div className="hints-head">
            <span>
              <Lightbulb size={14} /> Подсказки ({revealedHints}/{availableHints.length})
            </span>
            {revealedHints < availableHints.length && (
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setRevealedHints((h) => h + 1)}
              >
                Показать #{revealedHints + 1}
              </button>
            )}
          </div>
          {revealedHints > 0 && (
            <ol className="hints-list">
              {availableHints.slice(0, revealedHints).map((h, i) => (
                <li key={i}>
                  <InlineMd text={h} />
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {lesson.bonusChallenge && (
        <div className="bonus-box">
          <strong>
            <Star size={12} /> Бонус-челлендж
          </strong>
          <p>
            <InlineMd text={lesson.bonusChallenge} />
          </p>
        </div>
      )}

      <div className="task-util-row">
        {!confirmReset ? (
          <button
            type="button"
            className="btn-ghost-xs"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={12} />
            <span>Сбросить код</span>
          </button>
        ) : (
          <div className="confirm-inline">
            <span>Сбросить к шаблону?</span>
            <button
              type="button"
              className="btn-danger-xs"
              onClick={() => {
                onResetCode();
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
        {!confirmSol ? (
          <button
            type="button"
            className="btn-ghost-xs"
            onClick={() => setConfirmSol(true)}
          >
            <Eye size={12} />
            <span>Показать решение</span>
          </button>
        ) : (
          <div className="confirm-inline">
            <span>Заменить ваш код?</span>
            <button
              type="button"
              className="btn-danger-xs"
              onClick={() => {
                onApplySolution();
                setConfirmSol(false);
              }}
            >
              Да
            </button>
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() => setConfirmSol(false)}
            >
              Отмена
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

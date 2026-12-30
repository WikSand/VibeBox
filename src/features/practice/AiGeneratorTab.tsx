import { useState } from 'react';
import { ArrowUpRight, Eye, Lightbulb, Loader2, Settings, Sparkles } from 'lucide-react';
import { generateGeminiChallenge, isCloudAiEnabled } from '@/services/ai';
import { InlineMd } from '@/shared/RichText';
import type { AiSettings, ServerHealth } from '@/types';

interface GeneratedChallenge {
  title: string;
  difficulty?: string;
  topic?: string;
  description: string;
  requirements?: string[];
  starterHtml: string;
  starterCss?: string;
  solutionHtml: string;
  solutionCss?: string;
  hint?: string;
}

export default function AiGeneratorTab({
  aiSettings,
  serverHealth,
  onOpenSettings,
  onOpenInPlayground,
}: {
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  onOpenSettings: () => void;
  onOpenInPlayground: (snippet: { name: string; html: string; css: string }) => void;
}) {
  const [topic, setTopic] = useState('Flexbox и выравнивание');
  const [difficulty, setDifficulty] = useState('Средний');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [challenge, setChallenge] = useState<GeneratedChallenge | null>(null);
  const [showSol, setShowSol] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const isCloudReady = isCloudAiEnabled(aiSettings, serverHealth);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setShowSol(false);
    setShowHint(false);
    try {
      const ch = (await generateGeminiChallenge({
        settings: aiSettings,
        topic,
        difficulty,
      })) as GeneratedChallenge;
      setChallenge(ch);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка генерации задачи.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="aigen-wrap">
      <div className="aigen-card">
        <div className="aigen-head">
          <Sparkles size={20} className="accent-sky" />
          <div>
            <h2>Бесконечный генератор задач от Google Gemini</h2>
            <p>
              Выберите любую тему HTML/CSS и сложность — Gemini создаст уникальное практическое
              задание со стартовым кодом, требованиями и эталонным решением.
            </p>
          </div>
        </div>

        {!isCloudReady ? (
          <div className="aigen-locked">
            <p>
              Для генерации бесконечных новых задач подключите бесплатный API-ключ{' '}
              <strong>Google Gemini</strong>.
            </p>
            <button type="button" className="btn-primary" onClick={onOpenSettings}>
              <Settings size={14} /> Подключить Gemini API
            </button>
          </div>
        ) : (
          <div className="aigen-controls">
            <label>
              Тема
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option>Семантика HTML5</option>
                <option>HTML-формы и валидация</option>
                <option>Таблицы и доступность</option>
                <option>CSS-селекторы и псевдоэлементы</option>
                <option>Box Model и карточки</option>
                <option>Flexbox и выравнивание</option>
                <option>CSS Grid и Bento-сетки</option>
                <option>Позиционирование и бейджи</option>
                <option>Адаптивный дизайн (@media)</option>
                <option>CSS-переменные и тёмная тема</option>
                <option>CSS-анимации (@keyframes)</option>
              </select>
            </label>
            <label>
              Сложность
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option>Лёгкий</option>
                <option>Средний</option>
                <option>Сложный</option>
              </select>
            </label>
            <button type="button" className="btn-primary" onClick={handleGenerate} disabled={loading}>
              {loading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
              <span>{loading ? 'Gemini создаёт задачу…' : 'Сгенерировать задачу'}</span>
            </button>
          </div>
        )}

        {error && <div className="status-box err">{error}</div>}
      </div>

      {challenge && (
        <div className="aigen-result">
          <div className="lesson-badges">
            <span className="track-pill css">{challenge.topic || topic}</span>
            <span className="meta-pill">{challenge.difficulty || difficulty}</span>
          </div>
          <h3>{challenge.title}</h3>
          <p>{challenge.description}</p>
          {(challenge.requirements?.length || 0) > 0 && (
            <ul className="theory-list">
              {challenge.requirements!.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
          {challenge.hint && showHint && (
            <div className="sel-hint">
              💡 <strong>Подсказка:</strong> <InlineMd text={challenge.hint} />
            </div>
          )}
          <div className="theory-cta-row">
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                onOpenInPlayground({
                  name: challenge.title,
                  html: challenge.starterHtml,
                  css: challenge.starterCss || '',
                })
              }
            >
              <ArrowUpRight size={15} /> Решать в Песочнице
            </button>
            {challenge.hint && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowHint((s) => !s)}
              >
                <Lightbulb size={14} /> {showHint ? 'Скрыть подсказку' : 'Показать подсказку'}
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowSol((s) => !s)}
            >
              <Eye size={14} /> {showSol ? 'Скрыть решение' : 'Открыть решение'}
            </button>
          </div>
          {showSol && (
            <div className="aigen-sol">
              <pre>
                <code>{`<!-- HTML -->
${challenge.solutionHtml}

/* CSS */
${challenge.solutionCss || ''}`}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

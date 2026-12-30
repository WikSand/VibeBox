import { useState } from 'react';
import { ArrowRight, Check, Clock, Code2, Languages, Sparkles } from 'lucide-react';
import type { UserProfile } from '@/types';

const GOALS = [
  { min: 10, label: '10 мин / день', desc: 'Спокойный ритм без выгорания' },
  { min: 20, label: '20 мин / день', desc: 'Оптимальный прогресс каждый день' },
  { min: 30, label: '30 мин / день', desc: 'Уверенный темп к большой цели' },
];

interface OnboardingModalProps {
  brandName?: string;
  onComplete: (profileData: Partial<UserProfile>) => void;
  onSkip: () => void;
}

export default function OnboardingModal({
  brandName = 'VibeBox',
  onComplete,
  onSkip,
}: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [preferredDomain, setPreferredDomain] = useState<UserProfile['preferredDomain']>('both');
  const [dailyGoalMin, setDailyGoalMin] = useState(20);

  const finish = () => {
    onComplete({
      name: name.trim(),
      preferredDomain,
      dailyGoalMin,
      onboardingDone: true,
    });
  };

  return (
    <div className="modal-backdrop onb-backdrop">
      <div className="onb-card" role="dialog" aria-modal="true" aria-label="Добро пожаловать">
        <div className="onb-glow" aria-hidden="true" />
        <div className="onb-top">
          <span className="onb-badge">
            <Sparkles size={13} /> {brandName} 2.0
          </span>
          <button type="button" className="btn-ghost-xs" onClick={onSkip}>
            Пропустить
          </button>
        </div>

        {step === 1 ? (
          <div className="onb-body">
            <h1>Добро пожаловать в {brandName}</h1>
            <p className="onb-sub">
              Локальная платформа для изучения программирования и иностранных языков — без лишнего
              шума, с умными повторениями и вашими собственными курсами.
            </p>

            <div className="field-group">
              <label htmlFor="onb-name">Как к вам обращаться? (необязательно)</label>
              <input
                id="onb-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Алекс"
                autoFocus
              />
            </div>

            <div className="field-group">
              <label>С какого направления начнём?</label>
              <div className="onb-domain-grid">
                {[
                  {
                    id: 'code' as const,
                    title: 'Разработка',
                    desc: 'HTML, CSS, JS, Python, песочница',
                    icon: Code2,
                  },
                  {
                    id: 'language' as const,
                    title: 'Языки',
                    desc: 'Английский, база 42 000 лемм, SRS',
                    icon: Languages,
                  },
                  {
                    id: 'both' as const,
                    title: 'Оба сразу',
                    desc: 'Быстрое переключение в 1 клик',
                    icon: Sparkles,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = preferredDomain === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`onb-choice-card ${active ? 'active' : ''}`}
                      onClick={() => setPreferredDomain(opt.id)}
                    >
                      <span className="onb-choice-icon">
                        <Icon size={18} />
                      </span>
                      <strong>{opt.title}</strong>
                      <span>{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-footer">
              <div className="onb-dots">
                <i className="active" />
                <i />
              </div>
              <button type="button" className="btn-primary" onClick={() => setStep(2)}>
                <span>Далее</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        ) : (
          <div className="onb-body">
            <h1>Выберите комфортный темп</h1>
            <p className="onb-sub">
              Дневная цель помогает держать серию занятий без давления — её всегда можно изменить.
            </p>

            <div className="onb-goal-list">
              {GOALS.map((g) => (
                <button
                  key={g.min}
                  type="button"
                  className={`onb-goal-row ${dailyGoalMin === g.min ? 'active' : ''}`}
                  onClick={() => setDailyGoalMin(g.min)}
                >
                  <Clock size={16} />
                  <div>
                    <strong>{g.label}</strong>
                    <span>{g.desc}</span>
                  </div>
                  {dailyGoalMin === g.min && <Check size={16} className="ok-icon" />}
                </button>
              ))}
            </div>

            <div className="onb-footer">
              <button type="button" className="btn-ghost" onClick={() => setStep(1)}>
                Назад
              </button>
              <button type="button" className="btn-primary" onClick={finish}>
                <span>Начать обучение</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

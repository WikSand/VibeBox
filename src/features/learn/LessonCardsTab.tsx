import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Eye,
  Layers,
  ListChecks,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { InlineMd } from '@/shared/RichText';
import type { Lesson, LessonCard } from '@/types';

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface CardChoiceOption {
  text: string;
  isCorrect: boolean;
}

type ExtendedCard = LessonCard & {
  tag?: string;
  explain?: string;
  options?: string[];
  correctIdx?: number;
  snippet?: string | { name?: string; html?: string; css?: string };
};

interface LessonCardsTabProps {
  lesson: Lesson;
  masteredIds?: string[];
  isLessonCompleted?: boolean;
  onMasterCard?: (lessonId: string, cardId: string) => void;
  onCompleteAllCards?: (lessonId: string) => void;
  onTrySnippet?: (snippet: string | { name?: string; html?: string; css?: string }) => void;
  onGoToQuiz?: () => void;
  hasQuiz?: boolean;
}

export default function LessonCardsTab({
  lesson,
  masteredIds = [],
  isLessonCompleted = false,
  onMasterCard,
  onCompleteAllCards,
  onTrySnippet,
  onGoToQuiz,
  hasQuiz = false,
}: LessonCardsTabProps) {
  const cards = (lesson.cards || []) as ExtendedCard[];
  const [mode, setMode] = useState<'choice' | 'flip'>('choice');
  const [queue, setQueue] = useState<string[]>(() => cards.map((c) => c.id));
  const [flipped, setFlipped] = useState(false);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [roundDone, setRoundDone] = useState(false);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  useEffect(() => {
    const remaining = cards.filter((c) => !masteredSet.has(c.id)).map((c) => c.id);
    setQueue(remaining.length > 0 ? remaining : cards.map((c) => c.id));
    setFlipped(false);
    setPickedOpt(null);
    setRoundDone(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const currentId = queue[0] || null;
  const currentCard = useMemo(
    () => cards.find((c) => c.id === currentId) || null,
    [cards, currentId]
  );

  const choiceOptions = useMemo<CardChoiceOption[]>(() => {
    if (!currentCard) return [];
    if (Array.isArray(currentCard.options) && currentCard.options.length >= 2) {
      return deterministicShuffle(
        currentCard.options.map((text, idx) => ({
          text,
          isCorrect: idx === (currentCard.correctIdx ?? 0),
        })),
        `${lesson.id}:${currentCard.id}`
      );
    }
    const others = cards
      .filter((c) => c.id !== currentCard.id && c.back !== currentCard.back)
      .map((c) => String(c.back || ''));
    const distractors = deterministicShuffle(others, `dist:${lesson.id}:${currentCard.id}`).slice(
      0,
      3
    );
    const allOpts: CardChoiceOption[] = [
      { text: String(currentCard.back || ''), isCorrect: true },
      ...distractors.map((t) => ({ text: t, isCorrect: false })),
    ];
    return deterministicShuffle(allOpts, `opt:${lesson.id}:${currentCard.id}`);
  }, [cards, currentCard, lesson.id]);

  const masteredCount = cards.filter((c) => masteredSet.has(c.id)).length;
  const allMastered = cards.length > 0 && masteredCount >= cards.length;
  const pct = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

  const advanceQueue = useCallback(
    (wasCorrect: boolean) => {
      if (!currentCard) return;
      if (wasCorrect) {
        onMasterCard?.(lesson.id, currentCard.id);
        const nextCount = masteredSet.has(currentCard.id) ? masteredCount : masteredCount + 1;
        if (nextCount >= cards.length) {
          onCompleteAllCards?.(lesson.id);
        }
      }
      setPickedOpt(null);
      setFlipped(false);
      const isLastCard = wasCorrect && queue.length <= 1;
      setQueue((prev) => {
        const rest = prev.slice(1);
        if (!wasCorrect) {
          const insertAt = Math.min(rest.length, 2);
          return [...rest.slice(0, insertAt), currentCard.id, ...rest.slice(insertAt)];
        }
        return rest;
      });
      if (isLastCard) {
        setRoundDone(true);
      }
    },
    [
      currentCard,
      queue.length,
      lesson.id,
      masteredSet,
      masteredCount,
      cards.length,
      onMasterCard,
      onCompleteAllCards,
    ]
  );

  const handlePickOption = useCallback(
    (idx: number) => {
      if (pickedOpt !== null || !choiceOptions[idx] || !currentCard) return;
      setPickedOpt(idx);
      if (choiceOptions[idx].isCorrect) {
        onMasterCard?.(lesson.id, currentCard.id);
        const nextCount = masteredSet.has(currentCard.id) ? masteredCount : masteredCount + 1;
        if (nextCount >= cards.length) {
          onCompleteAllCards?.(lesson.id);
        }
      }
    },
    [
      pickedOpt,
      choiceOptions,
      lesson.id,
      currentCard,
      masteredSet,
      masteredCount,
      cards.length,
      onMasterCard,
      onCompleteAllCards,
    ]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target as HTMLElement | null)?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!currentCard || roundDone) return;

      if (mode === 'choice') {
        if (pickedOpt === null && ['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx < choiceOptions.length) {
            e.preventDefault();
            handlePickOption(idx);
          }
        } else if (pickedOpt !== null && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          advanceQueue(Boolean(choiceOptions[pickedOpt]?.isCorrect));
        }
      } else if (mode === 'flip') {
        if (!flipped && e.key === ' ') {
          e.preventDefault();
          setFlipped(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    mode,
    currentCard,
    roundDone,
    pickedOpt,
    choiceOptions,
    flipped,
    handlePickOption,
    advanceQueue,
  ]);

  const handleRestartDeck = () => {
    setQueue(cards.map((c) => c.id));
    setPickedOpt(null);
    setFlipped(false);
    setRoundDone(false);
  };

  if (cards.length === 0) {
    return <div className="empty-hint lg">В этом уроке пока нет интерактивных карточек.</div>;
  }

  return (
    <div className="lcards-root">
      <div className="lcards-header">
        <div className="lcards-prog-meta">
          <strong>
            Закрепление синтаксиса: {masteredCount} из {cards.length} ({pct}%)
          </strong>
          <div className="prog-bar" style={{ maxWidth: 260 }}>
            <div className="prog-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="lcards-mode-switch" role="tablist">
          <button
            type="button"
            className={mode === 'choice' ? 'active' : ''}
            onClick={() => {
              setMode('choice');
              setPickedOpt(null);
              setFlipped(false);
            }}
          >
            <ListChecks size={13} />
            <span>Выбор (1–4)</span>
          </button>
          <button
            type="button"
            className={mode === 'flip' ? 'active' : ''}
            onClick={() => {
              setMode('flip');
              setPickedOpt(null);
              setFlipped(false);
            }}
          >
            <Layers size={13} />
            <span>Переворот</span>
          </button>
        </div>
      </div>

      {allMastered && (
        <div className="success-banner">
          <Sparkles size={18} />
          <div>
            <strong>Все карточки урока освоены!</strong>
            <span>
              {isLessonCompleted
                ? `Урок засчитан (+${lesson.xp} XP). Можно закрепить тему мини-тестом или идти дальше.`
                : 'Отличная работа! Все карточки пройдены.'}
            </span>
          </div>
        </div>
      )}

      {roundDone || !currentCard ? (
        <div className="lcards-done-box">
          <CheckCircle2 size={30} className="accent-emerald" />
          <h3>Колода урока пройдена!</h3>
          <p>
            Вы разобрали все {cards.length} карточек по теме «{lesson.title}».
          </p>
          <div className="lcards-done-actions">
            <button type="button" className="btn-secondary" onClick={handleRestartDeck}>
              <RotateCcw size={14} /> Повторить колоду
            </button>
            {hasQuiz && onGoToQuiz && (
              <button type="button" className="btn-primary" onClick={onGoToQuiz}>
                Перейти к тесту <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="lcards-stage">
          <div className="lcards-card">
            <div className="lcards-card-top">
              <span className="lcards-tag">{currentCard.tag || lesson.track}</span>
              <span className="lcards-counter">Осталось в раунде: {queue.length}</span>
            </div>

            <div className="lcards-prompt">
              <InlineMd text={currentCard.front} />
            </div>

            {currentCard.code && (
              <pre className="lcards-code">
                <code>{currentCard.code}</code>
              </pre>
            )}

            {mode === 'choice' && (
              <div className="lcards-options">
                {choiceOptions.map((opt, oi) => {
                  const answered = pickedOpt !== null;
                  let cls = 'lcards-opt';
                  if (answered) {
                    if (opt.isCorrect) cls += ' correct';
                    else if (oi === pickedOpt) cls += ' wrong';
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={cls}
                      disabled={answered}
                      onClick={() => handlePickOption(oi)}
                    >
                      <span className="opt-letter">{oi + 1}</span>
                      <span className="lcards-opt-text">
                        <InlineMd text={opt.text} />
                      </span>
                      {answered && opt.isCorrect && (
                        <CheckCircle2 size={15} className="lcards-res-ic ok" />
                      )}
                      {answered && !opt.isCorrect && oi === pickedOpt && (
                        <XCircle size={15} className="lcards-res-ic bad" />
                      )}
                    </button>
                  );
                })}

                {pickedOpt !== null && (
                  <div className="lcards-feedback">
                    <div
                      className={`quiz-exp ${choiceOptions[pickedOpt]?.isCorrect ? 'ok' : 'bad'}`}
                    >
                      <strong>
                        {choiceOptions[pickedOpt]?.isCorrect ? 'Точно! ' : 'Запомним: '}
                      </strong>
                      <InlineMd text={currentCard.explain || currentCard.back} />
                    </div>

                    <div className="lcards-next-row">
                      {currentCard.snippet && onTrySnippet && (
                        <button
                          type="button"
                          className="btn-ghost-xs"
                          onClick={() => onTrySnippet(currentCard.snippet!)}
                        >
                          <Code2 size={12} /> Открыть пример в песочнице
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-primary sm"
                        style={{ marginLeft: 'auto' }}
                        onClick={() => advanceQueue(Boolean(choiceOptions[pickedOpt]?.isCorrect))}
                      >
                        <span>
                          {choiceOptions[pickedOpt]?.isCorrect
                            ? 'Следующая карточка'
                            : 'Повторить позже →'}
                        </span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === 'flip' && (
              <div className="lcards-flip-area">
                {!flipped ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setFlipped(true)}
                  >
                    <Eye size={15} /> Показать ответ (Пробел)
                  </button>
                ) : (
                  <>
                    <div className="lcards-answer-box">
                      <div className="lcards-answer-main">
                        <InlineMd text={currentCard.back} />
                      </div>
                      {currentCard.explain && (
                        <p className="lcards-answer-exp">
                          <InlineMd text={currentCard.explain} />
                        </p>
                      )}
                    </div>
                    <div className="lcards-flip-btns">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => advanceQueue(false)}
                      >
                        <RotateCcw size={14} /> Повторить позже
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => advanceQueue(true)}
                      >
                        <CheckCircle2 size={14} /> Знаю!
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { FLASHCARDS } from '@/content/drills';
import { InlineMd } from '@/shared/RichText';

interface RawFlashcard {
  id: string;
  tag: string;
  front: string;
  back: string;
}

const CARDS = FLASHCARDS as unknown as RawFlashcard[];

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface FlashOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

function buildOptionsForCard(card: RawFlashcard, seed: number): FlashOption[] {
  const sameTag = CARDS.filter((c) => c.id !== card.id && c.tag === card.tag);
  const others = CARDS.filter((c) => c.id !== card.id && c.tag !== card.tag);
  const pool = [...seededShuffle(sameTag, seed + 17), ...seededShuffle(others, seed + 31)];
  const distractors: FlashOption[] = pool.slice(0, 3).map((c) => ({
    id: c.id,
    text: c.back,
    isCorrect: false,
  }));
  const all: FlashOption[] = [{ id: card.id, text: card.back, isCorrect: true }, ...distractors];
  return seededShuffle(all, seed + 73);
}

export default function FlashcardsTab({
  completedFlashcards = [],
  onCompleteFlashcard,
}: {
  completedFlashcards?: string[];
  onCompleteFlashcard?: (id: string) => void;
}) {
  const [filter, setFilter] = useState<'ALL' | 'TODO' | 'HTML' | 'CSS'>('ALL');
  const [mode, setMode] = useState<'quiz' | 'classic'>('quiz');
  const [roundSeed, setRoundSeed] = useState(1);
  const [orderShuffled, setOrderShuffled] = useState(false);
  const [idx, setIdx] = useState(0);

  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [answeredCard, setAnsweredCard] = useState<RawFlashcard | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ right: 0, wrong: 0 });

  const doneSet = useMemo(() => new Set(completedFlashcards), [completedFlashcards]);

  const cards = useMemo(() => {
    const filtered = CARDS.filter((c) => {
      if (filter === 'TODO') return !doneSet.has(c.id);
      if (filter === 'HTML' || filter === 'CSS') return c.tag === filter;
      return true;
    });
    return orderShuffled ? seededShuffle(filtered, roundSeed * 97 + 13) : filtered;
  }, [filter, doneSet, orderShuffled, roundSeed]);

  const safeIdx = cards.length > 0 ? idx % cards.length : 0;
  const card = (answeredCard && selectedOptId !== null ? answeredCard : cards[safeIdx]) || null;

  const options = useMemo(() => {
    if (!card) return [];
    const numericId = parseInt(String(card.id).replace(/\D+/g, ''), 10) || 1;
    return buildOptionsForCard(card, numericId * 37 + roundSeed * 101);
  }, [card, roundSeed]);

  const answered = selectedOptId !== null;
  const isRight = answered && selectedOptId === card?.id;
  const isMastered = card ? doneSet.has(card.id) : false;

  const resetCardState = useCallback(() => {
    setSelectedOptId(null);
    setAnsweredCard(null);
    setFlipped(false);
  }, []);

  const move = useCallback(
    (delta: number) => {
      const wasRemovedFromTodo =
        filter === 'TODO' && answeredCard && !cards.some((c) => c.id === answeredCard.id);
      resetCardState();
      if (cards.length === 0) {
        setIdx(0);
        return;
      }
      const step = wasRemovedFromTodo && delta > 0 ? delta - 1 : delta;
      setIdx((prev) => (prev + step + cards.length) % cards.length);
    },
    [cards, filter, answeredCard, resetCardState]
  );

  const handleChooseOption = useCallback(
    (opt: FlashOption) => {
      if (!card || answered) return;
      setAnsweredCard(card);
      setSelectedOptId(opt.id);
      if (opt.isCorrect) {
        setSessionStats((s) => ({ ...s, right: s.right + 1 }));
        onCompleteFlashcard?.(card.id);
      } else {
        setSessionStats((s) => ({ ...s, wrong: s.wrong + 1 }));
      }
    },
    [card, answered, onCompleteFlashcard]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target as HTMLElement | null)?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (mode === 'quiz' && !answered && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          handleChooseOption(opt);
        }
      } else if ((e.key === 'Enter' || e.key === 'ArrowRight') && (answered || mode === 'classic')) {
        e.preventDefault();
        move(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        move(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, answered, options, handleChooseOption, move]);

  const handleShuffle = () => {
    setOrderShuffled(true);
    setRoundSeed((s) => s + 1);
    setIdx(0);
    resetCardState();
  };

  return (
    <div className="flash-wrap">
      <div className="flash-toolbar">
        <div className="filter-pills">
          {(
            [
              { id: 'ALL', label: `Все (${CARDS.length})` },
              { id: 'TODO', label: `Неизученные (${Math.max(0, CARDS.length - doneSet.size)})` },
              { id: 'HTML', label: 'HTML' },
              { id: 'CSS', label: 'CSS' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              className={`pill-btn ${filter === f.id ? 'active' : ''}`}
              onClick={() => {
                setFilter(f.id);
                setIdx(0);
                resetCardState();
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flash-toolbar-right">
          <div className="seg-control flash-mode-seg">
            <button
              type="button"
              className={mode === 'quiz' ? 'active' : ''}
              onClick={() => {
                setMode('quiz');
                resetCardState();
              }}
            >
              Выбор ответа
            </button>
            <button
              type="button"
              className={mode === 'classic' ? 'active' : ''}
              onClick={() => {
                setMode('classic');
                resetCardState();
              }}
            >
              Переворот
            </button>
          </div>
          <button
            type="button"
            className="btn-ghost-xs"
            onClick={handleShuffle}
            title="Перемешать карточки и варианты"
          >
            <Shuffle size={13} /> Перемешать
          </button>
        </div>
      </div>

      <div className="flash-meta-strip">
        <span>
          Изучено: <strong>{doneSet.size}/{CARDS.length}</strong>
        </span>
        {(sessionStats.right > 0 || sessionStats.wrong > 0) && (
          <>
            <span className="eyebrow-dot">·</span>
            <span className="ok-text">Верно: {sessionStats.right}</span>
            <span className="eyebrow-dot">·</span>
            <span className="err-text">Ошибки: {sessionStats.wrong}</span>
          </>
        )}
      </div>

      {!card ? (
        <div className="flash-done-box">
          <Sparkles size={28} className="accent-emerald" />
          <h3>Все флеш-карточки в этой категории изучены!</h3>
          <p>Отличная работа — переключите фильтр на «Все», чтобы повторить материал.</p>
          <button
            type="button"
            className="btn-primary sm"
            onClick={() => {
              setFilter('ALL');
              setIdx(0);
              resetCardState();
            }}
          >
            Показать все карточки
          </button>
        </div>
      ) : mode === 'quiz' ? (
        <div className="flash-quiz-shell">
          <div className={`flash-prompt-card ${answered ? (isRight ? 'ok' : 'bad') : ''}`}>
            <div className="flash-prompt-top">
              <span className={`track-pill ${card.tag.toLowerCase()}`}>{card.tag}</span>
              <span className="flash-counter">
                {safeIdx + 1} / {cards.length}
                {isMastered && (
                  <span className="flash-mastered-pill">
                    <CheckCircle2 size={11} /> Изучено
                  </span>
                )}
              </span>
            </div>

            <div className="flash-term">{card.front}</div>
            <div className="flash-sub">
              {!answered
                ? 'Выберите правильное объяснение (клавиши 1–4):'
                : isRight
                ? 'Верно! Отличное знание материала (+15 XP за новую карточку).'
                : 'Неверно — правильный вариант подсвечен зелёным ниже.'}
            </div>
          </div>

          <div className="flash-options-grid">
            {options.map((opt, oi) => {
              let cls = 'flash-opt-btn';
              if (answered) {
                if (opt.isCorrect) cls += ' correct';
                else if (opt.id === selectedOptId) cls += ' wrong';
                else cls += ' dimmed';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={cls}
                  disabled={answered}
                  onClick={() => handleChooseOption(opt)}
                >
                  <span className="flash-opt-key">{oi + 1}</span>
                  <span className="flash-opt-text">
                    <InlineMd text={opt.text} />
                  </span>
                  {answered && opt.isCorrect && (
                    <CheckCircle2 size={16} className="flash-opt-icon ok" />
                  )}
                  {answered && !opt.isCorrect && opt.id === selectedOptId && (
                    <XCircle size={16} className="flash-opt-icon bad" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flash-nav">
            <button type="button" className="btn-secondary" onClick={() => move(-1)}>
              <ChevronLeft size={16} /> Предыдущая
            </button>
            {answered && !isRight && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setRoundSeed((s) => s + 1);
                  resetCardState();
                }}
              >
                <RotateCcw size={14} /> Попробовать ещё раз
              </button>
            )}
            <button
              type="button"
              className={answered ? 'btn-primary' : 'btn-secondary'}
              onClick={() => move(1)}
            >
              {answered ? 'Следующая карточка' : 'Пропустить'} <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            className={`flash-card ${flipped ? 'flipped' : ''}`}
            onClick={() => setFlipped((s) => !s)}
          >
            <span className={`track-pill ${card.tag.toLowerCase()}`}>{card.tag}</span>
            <div className="flash-content">
              {!flipped ? (
                <>
                  <div className="flash-term">{card.front}</div>
                  <div className="flash-sub">Нажмите на карточку, чтобы увидеть объяснение</div>
                </>
              ) : (
                <div className="flash-answer">
                  <InlineMd text={card.back} />
                </div>
              )}
            </div>
            <div className="flash-counter">
              {safeIdx + 1} / {cards.length}
            </div>
          </button>

          <div className="flash-nav">
            <button type="button" className="btn-secondary" onClick={() => move(-1)}>
              <ChevronLeft size={16} /> Предыдущая
            </button>
            <button type="button" className="btn-primary" onClick={() => setFlipped((s) => !s)}>
              <Eye size={14} /> {flipped ? 'Скрыть ответ' : 'Перевернуть'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => move(1)}>
              Следующая <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

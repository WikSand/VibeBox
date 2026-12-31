import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Languages,
  Lightbulb,
  PenTool,
  Puzzle,
  RotateCcw,
  Shuffle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getAllLemmasFast, type NormalizedLemma } from '@/services/lemmaDb';
import { ENGLISH_CORE_LESSONS } from '@/content/courses/englishCore';
import { speakText, stopSpeech } from '@/services/tts';
import type { LanguageExercise } from '@/types';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function norm(s = ''): string {
  return String(s)
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/[.,!?;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function LanguagePracticeView({
  onReviewLemma,
}: {
  onReviewLemma?: (lemmaId: string, quality: number) => void;
}) {
  const [mode, setMode] = useState<'translate' | 'build' | 'fill'>('translate');
  const [lemmas, setLemmas] = useState<NormalizedLemma[]>([]);
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [score, setScore] = useState({ ok: 0, fail: 0 });
  const [roundKey, setRoundKey] = useState(1);

  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const [pickedChips, setPickedChips] = useState<Array<{ uid: string; word: string }>>([]);
  const [fillVal, setFillVal] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    getAllLemmasFast().then(setLemmas).catch(() => {});
  }, []);

  const pool = useMemo(() => {
    const list = lemmas.filter((w) => levelFilter === 'ALL' || w.level === levelFilter);
    return list.length >= 4 ? list : lemmas;
  }, [lemmas, levelFilter]);

  const translateTask = useMemo(() => {
    if (pool.length < 4) return null;
    const picked = shuffle(pool);
    const target = picked[0];
    const distractors = picked.slice(1, 4);
    const options = shuffle([
      { id: target.id, text: target.translation, ok: true },
      ...distractors.map((d) => ({ id: d.id, text: d.translation, ok: false })),
    ]);
    return { target, options };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, roundKey]);

  const buildPool = useMemo(() => {
    const items: Array<{
      id: string;
      prompt: string;
      target: string;
      words: string[];
      hint?: string;
    }> = [];
    (ENGLISH_CORE_LESSONS as Array<{ exercises?: LanguageExercise[] }>).forEach((l) => {
      (l.exercises || []).forEach((ex) => {
        if (ex.type === 'build' && ex.target && ex.words) {
          items.push({
            id: ex.id,
            prompt: ex.prompt,
            target: ex.target,
            words: ex.words,
            hint: ex.hint,
          });
        }
      });
    });
    pool.forEach((w) => {
      if (w.example && w.exampleRu) {
        const cleanWords = w.example.replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean);
        if (cleanWords.length >= 3 && cleanWords.length <= 8) {
          items.push({
            id: `b-${w.id}`,
            prompt: `Соберите фразу: «${w.exampleRu}»`,
            target: cleanWords.join(' '),
            words: shuffle(cleanWords),
            hint: `Ключевое слово: «${w.lemma}» (${w.translation}).`,
          });
        }
      }
    });
    return items;
  }, [pool]);

  const buildTask = useMemo(() => {
    if (buildPool.length === 0) return null;
    const chosen = buildPool[Math.floor(Math.random() * buildPool.length)];
    return { ...chosen, words: shuffle(chosen.words) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildPool, roundKey]);

  const fillPool = useMemo(() => {
    const items: Array<{
      id: string;
      lemmaObj: NormalizedLemma;
      sentence: string;
      translation: string;
      answer: string;
      hint: string;
    }> = [];
    pool.forEach((w) => {
      if (!w.example) return;
      const escaped = w.lemma.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(`\\b${escaped}\\b`, 'i');
      if (rx.test(w.example)) {
        items.push({
          id: `f-${w.id}`,
          lemmaObj: w,
          sentence: w.example.replace(rx, '___'),
          translation: w.exampleRu || `Перевод слова: ${w.translation}`,
          answer: w.lemma,
          hint: `Слово «${w.translation}» начинается на «${w.lemma.slice(0, 2)}…» (${w.lemma.length} букв).`,
        });
      }
    });
    return items;
  }, [pool]);

  const fillTask = useMemo(() => {
    if (fillPool.length === 0) return null;
    return fillPool[Math.floor(Math.random() * fillPool.length)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fillPool, roundKey]);

  const nextRound = useCallback(() => {
    setPickedChoice(null);
    setPickedChips([]);
    setFillVal('');
    setFeedback(null);
    setShowHint(false);
    setRoundKey((k) => k + 1);
  }, []);

  const handlePickTranslate = useCallback(
    (opt: { id: string; text: string; ok: boolean }) => {
      if (!translateTask || pickedChoice !== null) return;
      setPickedChoice(opt.id);
      if (opt.ok) {
        setScore((s) => ({ ...s, ok: s.ok + 1 }));
        setFeedback({ ok: true, msg: 'Верно!' });
        onReviewLemma?.(translateTask.target.id, 2);
      } else {
        setScore((s) => ({ ...s, fail: s.fail + 1 }));
        setFeedback({
          ok: false,
          msg: `Правильный перевод: «${translateTask.target.translation}».`,
        });
        onReviewLemma?.(translateTask.target.id, 0);
      }
    },
    [translateTask, pickedChoice, onReviewLemma]
  );

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target as HTMLElement | null)?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (mode === 'translate' && pickedChoice === null && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = translateTask?.options?.[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          handlePickTranslate(opt);
        }
      } else if (e.key === 'Enter' && feedback && (mode !== 'build' || feedback.ok)) {
        e.preventDefault();
        nextRound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, pickedChoice, translateTask, feedback, handlePickTranslate, nextRound]);

  const handleCheckBuild = () => {
    if (!buildTask || feedback?.ok) return;
    const userText = pickedChips.map((c) => c.word).join(' ');
    if (norm(userText) === norm(buildTask.target)) {
      setScore((s) => ({ ...s, ok: s.ok + 1 }));
      setFeedback({ ok: true, msg: 'Отлично! Порядок слов верный.' });
      speakText(buildTask.target, { lang: 'en-US' });
    } else {
      setScore((s) => ({ ...s, fail: s.fail + 1 }));
      setFeedback({ ok: false, msg: 'Порядок не совпадает — попробуйте ещё раз.' });
    }
  };

  const handleCheckFill = () => {
    if (!fillTask || !fillVal.trim() || feedback?.ok) return;
    if (norm(fillVal) === norm(fillTask.answer)) {
      setScore((s) => ({ ...s, ok: s.ok + 1 }));
      setFeedback({ ok: true, msg: `Верно! Полное предложение: «${fillTask.lemmaObj.example}»` });
      speakText(fillTask.lemmaObj.example, { lang: 'en-US' });
      onReviewLemma?.(fillTask.lemmaObj.id, 2);
    } else {
      setScore((s) => ({ ...s, fail: s.fail + 1 }));
      setFeedback({ ok: false, msg: 'Не то слово — откройте подсказку или попробуйте снова.' });
    }
  };

  return (
    <div className="view-shell">
      <div className="subnav-bar">
        <button
          type="button"
          className={`subnav-btn ${mode === 'translate' ? 'active' : ''}`}
          onClick={() => {
            setMode('translate');
            nextRound();
          }}
        >
          <Languages size={14} /> <span>Выбор перевода</span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${mode === 'build' ? 'active' : ''}`}
          onClick={() => {
            setMode('build');
            nextRound();
          }}
        >
          <Puzzle size={14} /> <span>Сборка фразы</span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${mode === 'fill' ? 'active' : ''}`}
          onClick={() => {
            setMode('fill');
            nextRound();
          }}
        >
          <PenTool size={14} /> <span>Заполнение пропуска</span>
        </button>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            className="dict-select sm"
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value);
              nextRound();
            }}
          >
            <option value="ALL">Все уровни</option>
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
              <option key={lv} value={lv}>
                {lv}
              </option>
            ))}
          </select>
          <span className="field-hint">
            <strong className="ok-text">{score.ok}</strong> /{' '}
            <strong className="err-text">{score.fail}</strong>
          </span>
        </div>
      </div>

      <div className="flash-wrap">
        {((mode === 'translate' && !translateTask) ||
          (mode === 'build' && !buildTask) ||
          (mode === 'fill' && !fillTask)) && (
          <div className="flash-done-box">
            <h3>Нет заданий для выбранного уровня ({levelFilter})</h3>
            <p>Загрузите базу слов или выберите «Все уровни» для продолжения практики.</p>
          </div>
        )}
        {mode === 'translate' && translateTask && (
          <div className="flash-quiz-shell">
            <div className={`flash-prompt-card ${feedback ? (feedback.ok ? 'ok' : 'bad') : ''}`}>
              <div className="flash-prompt-top">
                <span className={`cefr-pill ${translateTask.target.level.toLowerCase()}`}>
                  {translateTask.target.level} · {translateTask.target.pos}
                </span>
                <button
                  type="button"
                  className="btn-ghost-xs"
                  onClick={() => speakText(translateTask.target.lemma, { lang: 'en-US' })}
                >
                  <Volume2 size={13} /> Озвучить
                </button>
              </div>
              <div className="flash-term">{translateTask.target.lemma}</div>
              {translateTask.target.ipa && (
                <div className="flash-sub">{translateTask.target.ipa}</div>
              )}
            </div>

            <div className="flash-options-grid">
              {translateTask.options.map((opt, oi) => {
                let cls = 'flash-opt-btn';
                if (pickedChoice !== null) {
                  if (opt.ok) cls += ' correct';
                  else if (opt.id === pickedChoice) cls += ' wrong';
                  else cls += ' dimmed';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={cls}
                    disabled={pickedChoice !== null}
                    onClick={() => handlePickTranslate(opt)}
                  >
                    <span className="flash-opt-key">{oi + 1}</span>
                    <span className="flash-opt-text">{opt.text}</span>
                    {pickedChoice !== null && opt.ok && (
                      <CheckCircle2 size={16} className="flash-opt-icon ok" />
                    )}
                    {pickedChoice !== null && !opt.ok && opt.id === pickedChoice && (
                      <XCircle size={16} className="flash-opt-icon bad" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flash-nav">
              <button type="button" className="btn-primary" onClick={nextRound}>
                <Shuffle size={14} /> {feedback ? 'Следующее слово' : 'Другое слово'}{' '}
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}

        {mode === 'build' && buildTask && (
          <div className="flash-quiz-shell">
            <div className="lang-ex-card">
              <div className="lang-ex-body">
                <div className="lang-ex-head">
                  <span className="track-pill css">Сборка фразы</span>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => speakText(buildTask.target, { lang: 'en-US', rate: 0.85 })}
                  >
                    <Volume2 size={13} /> Прослушать фразу
                  </button>
                </div>
                <h3>{buildTask.prompt}</h3>

                <div className="word-builder">
                  <div className="word-dropzone">
                    {pickedChips.length === 0 ? (
                      <span className="field-hint">Кликайте по словам ниже…</span>
                    ) : (
                      pickedChips.map((item) => (
                        <button
                          key={item.uid}
                          type="button"
                          className="word-chip picked"
                          onClick={() => {
                            setPickedChips((prev) => prev.filter((p) => p.uid !== item.uid));
                            setFeedback(null);
                          }}
                        >
                          {item.word}
                        </button>
                      ))
                    )}
                  </div>
                  <div className="word-bank">
                    {buildTask.words.map((word, wi) => {
                      const uid = `${buildTask.id}-${wi}`;
                      const used = pickedChips.some((p) => p.uid === uid);
                      return (
                        <button
                          key={uid}
                          type="button"
                          className={`word-chip ${used ? 'used' : ''}`}
                          disabled={used}
                          onClick={() => {
                            setPickedChips((prev) => [...prev, { uid, word }]);
                            setFeedback(null);
                          }}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showHint && buildTask.hint && <div className="sel-hint">{buildTask.hint}</div>}
                {feedback && (
                  <div className={`status-box ${feedback.ok ? 'ok' : 'err'}`}>
                    {feedback.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    <span>{feedback.msg}</span>
                  </div>
                )}

                <div className="lang-ex-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={Boolean(feedback?.ok)}
                    onClick={handleCheckBuild}
                  >
                    Проверить
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => setShowHint((h) => !h)}
                  >
                    <Lightbulb size={13} /> Подсказка
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => {
                      setPickedChips([]);
                      setFeedback(null);
                    }}
                  >
                    <RotateCcw size={13} /> Очистить
                  </button>
                  <button
                    type="button"
                    className="btn-secondary sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={nextRound}
                  >
                    Дальше <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === 'fill' && fillTask && (
          <div className="flash-quiz-shell">
            <div className="lang-ex-card">
              <div className="lang-ex-body">
                <div className="lang-ex-head">
                  <span className="track-pill css">Заполнение пропуска</span>
                  <span className={`cefr-pill ${fillTask.lemmaObj.level.toLowerCase()}`}>
                    {fillTask.lemmaObj.level}
                  </span>
                </div>
                <h3>{fillTask.translation}</h3>
                <div className="fill-box">
                  <div className="fill-sentence">{fillTask.sentence}</div>
                  <input
                    type="text"
                    value={fillVal}
                    onChange={(e) => {
                      setFillVal(e.target.value);
                      setFeedback(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (feedback?.ok) nextRound();
                        else handleCheckFill();
                      }
                    }}
                    placeholder="Введите английское слово…"
                    spellCheck={false}
                    autoFocus
                  />
                </div>

                {showHint && <div className="sel-hint">{fillTask.hint}</div>}
                {feedback && (
                  <div className={`status-box ${feedback.ok ? 'ok' : 'err'}`}>
                    {feedback.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    <span>{feedback.msg}</span>
                  </div>
                )}

                <div className="lang-ex-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={Boolean(feedback?.ok)}
                    onClick={handleCheckFill}
                  >
                    Проверить
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() => setShowHint((h) => !h)}
                  >
                    <Lightbulb size={13} /> Подсказка
                  </button>
                  <button
                    type="button"
                    className="btn-secondary sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={nextRound}
                  >
                    Дальше <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

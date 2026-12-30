import React, { useState, useMemo, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SELECTOR_LEVELS } from '@/content/drills';
import { InlineMd } from '@/shared/RichText';

interface RawSelectorLevel {
  id: string;
  goal: string;
  html: string;
  targetSelector: string;
  answer: string;
  hint?: string;
}

const LEVELS = SELECTOR_LEVELS as unknown as RawSelectorLevel[];

function renderDomTree(
  node: ChildNode,
  targetSet: Set<Element>,
  matchedSet: Set<Element>,
  depth = 0,
  keyPrefix = 'n'
): React.ReactNode {
  if (node.nodeType === 3) {
    const txt = (node.textContent || '').trim();
    if (!txt) return null;
    return (
      <span key={keyPrefix} className="dom-text">
        {txt}
      </span>
    );
  }
  if (node.nodeType !== 1) return null;
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const isTarget = targetSet.has(el);
  const isMatched = matchedSet.has(el);
  let stateClass = '';
  if (isTarget && isMatched) stateClass = 'hit';
  else if (isTarget && !isMatched) stateClass = 'target';
  else if (!isTarget && isMatched) stateClass = 'wrong';

  const attrs = Array.from(el.attributes).map((a) =>
    a.value === '' ? ` ${a.name}` : ` ${a.name}="${a.value}"`
  );
  const children = Array.from(el.childNodes)
    .map((ch, idx) => renderDomTree(ch, targetSet, matchedSet, depth + 1, `${keyPrefix}-${idx}`))
    .filter(Boolean);

  const isVoid = ['input', 'img', 'br', 'hr'].includes(tag);

  return (
    <div key={keyPrefix} className={`dom-node ${stateClass}`} style={{ marginLeft: depth * 18 }}>
      <span className="dom-tag-line">
        <code>
          &lt;{tag}
          <span className="dom-attrs">{attrs.join('')}</span>
          {isVoid ? ' /&gt;' : '&gt;'}
        </code>
        {isTarget && !isMatched && <span className="dom-pill target">← цель</span>}
        {isTarget && isMatched && <span className="dom-pill hit">✓ попал!</span>}
        {!isTarget && isMatched && <span className="dom-pill wrong">✗ лишний</span>}
      </span>
      {!isVoid && children.length > 0 && <div className="dom-children">{children}</div>}
      {!isVoid && <code className="dom-close">&lt;/{tag}&gt;</code>}
    </div>
  );
}

export default function SelectorTrainerTab({
  completedSelectors = [],
  onCompleteSelector,
}: {
  completedSelectors?: string[];
  onCompleteSelector: (id: string) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);

  const level = LEVELS[idx];
  const doneSet = useMemo(() => new Set(completedSelectors), [completedSelectors]);

  useEffect(() => {
    setInput('');
    setShowHint(false);
  }, [idx]);

  const evalState = useMemo(() => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div id="__root">${level.html}</div>`, 'text/html');
    const root = doc.getElementById('__root');
    const targets = new Set<Element>(
      root ? Array.from(root.querySelectorAll(level.targetSelector)) : []
    );
    let matched = new Set<Element>();
    let error = '';
    const trimmed = input.trim();
    if (trimmed && root) {
      try {
        matched = new Set(Array.from(root.querySelectorAll(trimmed)));
      } catch {
        error = 'Некорректный синтаксис CSS-селектора';
      }
    }
    const solved =
      !error &&
      targets.size > 0 &&
      targets.size === matched.size &&
      Array.from(targets).every((t) => matched.has(t));
    return { root, targets, matched, error, solved };
  }, [level.html, level.targetSelector, input]);

  useEffect(() => {
    if (evalState.solved && !doneSet.has(level.id)) {
      onCompleteSelector(level.id);
    }
  }, [evalState.solved, level.id, doneSet, onCompleteSelector]);

  return (
    <div className="sel-trainer">
      <div className="sel-levels-strip">
        {LEVELS.map((lv, i) => (
          <button
            key={lv.id}
            type="button"
            className={`sel-lv-btn ${i === idx ? 'active' : ''} ${doneSet.has(lv.id) ? 'done' : ''}`}
            onClick={() => setIdx(i)}
          >
            {lv.id}
          </button>
        ))}
      </div>

      <div className="sel-card">
        <div className="sel-head">
          <span className="track-pill css">
            Уровень {level.id} из {LEVELS.length}
          </span>
          <h2>{level.goal}</h2>
        </div>

        <div className="sel-input-wrap">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && evalState.solved && idx < LEVELS.length - 1) {
                e.preventDefault();
                setIdx((i) => i + 1);
              }
            }}
            placeholder="Введите CSS-селектор, например: nav > a"
            spellCheck={false}
            autoFocus
          />
          <button type="button" className="btn-ghost-xs" onClick={() => setShowHint((h) => !h)}>
            {showHint ? 'Скрыть подсказку' : 'Подсказка'}
          </button>
          <button type="button" className="btn-ghost-xs" onClick={() => setInput(level.answer)}>
            Ответ
          </button>
        </div>

        {showHint && (
          <div className="sel-hint">
            💡 <InlineMd text={level.hint} />
          </div>
        )}
        {evalState.error && <div className="sel-err">{evalState.error}</div>}
        {evalState.solved && (
          <div className="success-banner compact">
            <CheckCircle2 size={18} />
            <div>
              <strong>Точно в цель! (+25 XP)</strong>
              <span>
                Селектор <code>{input.trim()}</code> выбрал ровно нужные элементы.
              </span>
            </div>
            {idx < LEVELS.length - 1 && (
              <button
                type="button"
                className="btn-primary sm"
                onClick={() => setIdx((i) => i + 1)}
              >
                Следующий →
              </button>
            )}
          </div>
        )}

        <div className="dom-box">
          <div className="dom-legend">
            <span>
              <i className="dot target" /> Нужно выбрать
            </span>
            <span>
              <i className="dot hit" /> Выбрано верно
            </span>
            <span>
              <i className="dot wrong" /> Лишний элемент
            </span>
          </div>
          {evalState.root &&
            Array.from(evalState.root.childNodes).map((ch, i) =>
              renderDomTree(ch, evalState.targets, evalState.matched, 0, `r-${i}`)
            )}
        </div>
      </div>
    </div>
  );
}

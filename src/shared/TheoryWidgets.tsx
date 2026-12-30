import { useState } from 'react';
import type React from 'react';

function BoxModelWidget() {
  const [width, setWidth] = useState(200);
  const [padding, setPadding] = useState(20);
  const [border, setBorder] = useState(4);
  const [margin, setMargin] = useState(16);
  const [sizing, setSizing] = useState<'content-box' | 'border-box'>('border-box');

  const totalWidth = sizing === 'border-box' ? width : width + padding * 2 + border * 2;
  const contentWidth =
    sizing === 'border-box' ? Math.max(40, width - padding * 2 - border * 2) : width;

  return (
    <div className="widget-box">
      <div className="widget-head">
        <span>Интерактивная схема Box Model</span>
        <div className="widget-seg">
          <button
            type="button"
            className={sizing === 'content-box' ? 'active' : ''}
            onClick={() => setSizing('content-box')}
          >
            content-box
          </button>
          <button
            type="button"
            className={sizing === 'border-box' ? 'active' : ''}
            onClick={() => setSizing('border-box')}
          >
            border-box
          </button>
        </div>
      </div>

      <div className="bm-visual">
        <div className="bm-margin" style={{ padding: `${Math.min(28, margin)}px` }}>
          <span className="bm-tag">margin: {margin}px</span>
          <div className="bm-border" style={{ padding: `${Math.max(4, border)}px` }}>
            <div className="bm-padding" style={{ padding: `${Math.min(28, padding)}px` }}>
              <span className="bm-tag">padding: {padding}px</span>
              <div className="bm-content">
                content: <strong>{contentWidth}px</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bm-summary">
        Задано <code>width: {width}px</code> → реальная ширина рамки:{' '}
        <strong className={totalWidth === width ? 'ok' : 'warn'}>{totalWidth}px</strong> (с margin:{' '}
        {totalWidth + margin * 2}px)
      </div>

      <div className="widget-sliders">
        <label>
          <span>width: {width}px</span>
          <input
            type="range"
            min="120"
            max="280"
            value={width}
            onChange={(e) => setWidth(+e.target.value)}
          />
        </label>
        <label>
          <span>padding: {padding}px</span>
          <input
            type="range"
            min="0"
            max="32"
            value={padding}
            onChange={(e) => setPadding(+e.target.value)}
          />
        </label>
        <label>
          <span>border: {border}px</span>
          <input
            type="range"
            min="0"
            max="14"
            value={border}
            onChange={(e) => setBorder(+e.target.value)}
          />
        </label>
        <label>
          <span>margin: {margin}px</span>
          <input
            type="range"
            min="0"
            max="32"
            value={margin}
            onChange={(e) => setMargin(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

function calcSpecificity(selector: string): [number, number, number] {
  const s = (selector || '').trim().split(',')[0] || '';
  if (!s) return [0, 0, 0];
  let cleaned = s.replace(/::[a-z-]+/gi, ' __PE__ ');
  const pseudoEls = (cleaned.match(/__PE__/g) || []).length;
  cleaned = cleaned.replace(/__PE__/g, '');
  const attrs = (cleaned.match(/\[[^\]]+\]/g) || []).length;
  cleaned = cleaned.replace(/\[[^\]]+\]/g, '');
  const ids = (cleaned.match(/#[a-z_-][a-z0-9_-]*/gi) || []).length;
  cleaned = cleaned.replace(/#[a-z_-][a-z0-9_-]*/gi, '');
  const classes = (cleaned.match(/\.[a-z_-][a-z0-9_-]*/gi) || []).length;
  cleaned = cleaned.replace(/\.[a-z_-][a-z0-9_-]*/gi, '');
  const pseudoClasses = (cleaned.match(/:[a-z-]+(\([^)]*\))?/gi) || []).length;
  cleaned = cleaned.replace(/:[a-z-]+(\([^)]*\))?/gi, '');
  cleaned = cleaned.replace(/[*>+~]/g, ' ');
  const tagsCount = cleaned
    .trim()
    .split(/\s+/)
    .filter((t) => /^[a-z][a-z0-9-]*$/i.test(t)).length;
  return [ids, classes + attrs + pseudoClasses, tagsCount + pseudoEls];
}

function SpecificityWidget() {
  const [selA, setSelA] = useState('#header .nav a:hover');
  const [selB, setSelB] = useState('header nav ul li.active a.link');
  const a = calcSpecificity(selA);
  const b = calcSpecificity(selB);

  let winner = 'Равны — победит тот, кто написан НИЖЕ в CSS!';
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) {
      winner = 'Победил Селектор A';
      break;
    }
    if (b[i] > a[i]) {
      winner = 'Победил Селектор B';
      break;
    }
  }

  return (
    <div className="widget-box">
      <div className="widget-head">
        <span>Калькулятор специфичности CSS</span>
      </div>
      <div className="spec-grid">
        <div className="spec-card">
          <label>Селектор A</label>
          <input value={selA} onChange={(e) => setSelA(e.target.value)} spellCheck={false} />
          <div className="spec-score">
            <span title="ID">{a[0]}</span>,
            <span title="Классы/атрибуты/псевдоклассы">{a[1]}</span>,
            <span title="Теги/псевдоэлементы">{a[2]}</span>
          </div>
        </div>
        <div className="spec-card">
          <label>Селектор B</label>
          <input value={selB} onChange={(e) => setSelB(e.target.value)} spellCheck={false} />
          <div className="spec-score">
            <span title="ID">{b[0]}</span>,
            <span title="Классы/атрибуты/псевдоклассы">{b[1]}</span>,
            <span title="Теги/псевдоэлементы">{b[2]}</span>
          </div>
        </div>
      </div>
      <div className="bm-summary">{winner}</div>
    </div>
  );
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}

function ColorWidget() {
  const [h, setH] = useState(200);
  const [s, setS] = useState(92);
  const [l, setL] = useState(44);
  const [a, setA] = useState(1);

  const [r, g, b] = hslToRgb(h, s, l);
  const hex = '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  const rgbaStr = a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
  const hslStr = a < 1 ? `hsla(${h}, ${s}%, ${l}%, ${a})` : `hsl(${h}, ${s}%, ${l}%)`;

  return (
    <div className="widget-box">
      <div className="widget-head">
        <span>Подборщик HEX / RGB / HSL</span>
      </div>
      <div className="color-preview-row">
        <div className="color-swatch-lg" style={{ background: rgbaStr }} />
        <div className="color-codes">
          <code>{hex}</code>
          <code>{rgbaStr}</code>
          <code>{hslStr}</code>
        </div>
      </div>
      <div className="widget-sliders">
        <label>
          <span>Hue (тон): {h}°</span>
          <input type="range" min="0" max="360" value={h} onChange={(e) => setH(+e.target.value)} />
        </label>
        <label>
          <span>Saturation: {s}%</span>
          <input type="range" min="0" max="100" value={s} onChange={(e) => setS(+e.target.value)} />
        </label>
        <label>
          <span>Lightness: {l}%</span>
          <input type="range" min="0" max="100" value={l} onChange={(e) => setL(+e.target.value)} />
        </label>
        <label>
          <span>Alpha: {a}</span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={a}
            onChange={(e) => setA(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

function FlexboxWidget() {
  const [dir, setDir] = useState<React.CSSProperties['flexDirection']>('row');
  const [jc, setJc] = useState<React.CSSProperties['justifyContent']>('space-between');
  const [ai, setAi] = useState<React.CSSProperties['alignItems']>('center');
  const [gap, setGap] = useState(10);

  return (
    <div className="widget-box">
      <div className="widget-head">
        <span>Интерактивный Flexbox-тренажёр</span>
      </div>
      <div
        className="flex-demo-stage"
        style={{
          display: 'flex',
          flexDirection: dir,
          justifyContent: jc,
          alignItems: ai,
          gap: `${gap}px`,
        }}
      >
        <div className="flex-demo-item i1">1</div>
        <div className="flex-demo-item i2">2</div>
        <div className="flex-demo-item i3">3</div>
      </div>
      <div className="widget-controls-row">
        <label>
          flex-direction
          <select
            value={dir}
            onChange={(e) => setDir(e.target.value as React.CSSProperties['flexDirection'])}
          >
            <option value="row">row</option>
            <option value="row-reverse">row-reverse</option>
            <option value="column">column</option>
          </select>
        </label>
        <label>
          justify-content
          <select
            value={jc}
            onChange={(e) => setJc(e.target.value as React.CSSProperties['justifyContent'])}
          >
            <option value="flex-start">flex-start</option>
            <option value="center">center</option>
            <option value="flex-end">flex-end</option>
            <option value="space-between">space-between</option>
            <option value="space-around">space-around</option>
            <option value="space-evenly">space-evenly</option>
          </select>
        </label>
        <label>
          align-items
          <select
            value={ai}
            onChange={(e) => setAi(e.target.value as React.CSSProperties['alignItems'])}
          >
            <option value="stretch">stretch</option>
            <option value="flex-start">flex-start</option>
            <option value="center">center</option>
            <option value="flex-end">flex-end</option>
          </select>
        </label>
        <label>
          gap: {gap}px
          <input
            type="range"
            min="0"
            max="24"
            value={gap}
            onChange={(e) => setGap(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

function GridWidget() {
  const [cols, setCols] = useState('repeat(3, 1fr)');
  const [gap, setGap] = useState(8);
  const [spanFirst, setSpanFirst] = useState(2);

  return (
    <div className="widget-box">
      <div className="widget-head">
        <span>Интерактивная сетка CSS Grid</span>
      </div>
      <div
        className="grid-demo-stage"
        style={{ display: 'grid', gridTemplateColumns: cols, gap: `${gap}px` }}
      >
        <div className="grid-demo-cell featured" style={{ gridColumn: `span ${spanFirst}` }}>
          1 (span {spanFirst})
        </div>
        <div className="grid-demo-cell">2</div>
        <div className="grid-demo-cell">3</div>
        <div className="grid-demo-cell">4</div>
        <div className="grid-demo-cell">5</div>
      </div>
      <div className="widget-controls-row">
        <label>
          grid-template-columns
          <select value={cols} onChange={(e) => setCols(e.target.value)}>
            <option value="repeat(3, 1fr)">repeat(3, 1fr)</option>
            <option value="1fr 2fr 1fr">1fr 2fr 1fr</option>
            <option value="repeat(2, 1fr)">repeat(2, 1fr)</option>
            <option value="80px 1fr 1fr">80px 1fr 1fr</option>
          </select>
        </label>
        <label>
          span 1-й ячейки: {spanFirst}
          <input
            type="range"
            min="1"
            max="3"
            value={spanFirst}
            onChange={(e) => setSpanFirst(+e.target.value)}
          />
        </label>
        <label>
          gap: {gap}px
          <input
            type="range"
            min="0"
            max="20"
            value={gap}
            onChange={(e) => setGap(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

export default function TheoryWidget({ type }: { type?: string }) {
  if (type === 'box-model') return <BoxModelWidget />;
  if (type === 'specificity') return <SpecificityWidget />;
  if (type === 'colors') return <ColorWidget />;
  if (type === 'flexbox') return <FlexboxWidget />;
  if (type === 'grid') return <GridWidget />;
  return null;
}

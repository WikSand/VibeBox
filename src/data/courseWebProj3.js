/**
 * Block 3 · Branch 3 — Project 3: «Письмо к Деду Морозу» (Lessons 32–36, 5 progressive steps).
 * Clean independent branch; steps 2–5 continue the student's code automatically.
 */
export const WEB_PROJ3_MODULE = {
  id: 'web-b3-proj3',
  track: 'PROJECT',
  title: 'Блок 3.3 · Проект 3: «Письмо к Деду Морозу»',
  subtitle: 'Сквозная ветка из 5 шагов: таймер до Нового года, 3 темы открытки, список желаний и запечатывание конверта',
};

const P3_HTML_COMPLETE = `<div class="santa-app" data-card-theme="night">
  <div class="snow-layer" aria-hidden="true">❄ ❅ ❆ ❄ ❅ ❆</div>

  <header class="santa-hero">
    <div>
      <span class="kicker">Почта Северного полюса</span>
      <h1>Письмо Деду Морозу</h1>
    </div>
    <div id="countdown" class="countdown" aria-label="Обратный отсчёт до Нового года">
      <div><strong id="cd-days">00</strong><span>дней</span></div>
      <div><strong id="cd-hours">00</strong><span>часов</span></div>
      <div><strong id="cd-mins">00</strong><span>мин</span></div>
      <div><strong id="cd-secs">00</strong><span>сек</span></div>
    </div>
  </header>

  <section class="theme-bar" aria-label="Выбор стиля открытки">
    <span>Оформление открытки:</span>
    <div id="theme-picker" class="theme-picker">
      <button type="button" class="theme-btn active" data-theme-btn="night">❄️ Северная ночь</button>
      <button type="button" class="theme-btn" data-theme-btn="gold">🎄 Золотая ёлка</button>
      <button type="button" class="theme-btn" data-theme-btn="crimson">📮 Красная почта</button>
    </div>
  </section>

  <main class="santa-grid">
    <section class="editor-card">
      <h2>Написать письмо</h2>
      <form id="letter-form" class="letter-form">
        <label for="child-name">Как тебя зовут?</label>
        <input id="child-name" name="name" type="text" required placeholder="Например: Саша" />

        <label for="child-city">Твой город</label>
        <input id="child-city" name="city" type="text" required placeholder="Например: Тюмень" />

        <label for="good-deeds">Мои добрые дела и успехи в этом году</label>
        <textarea id="good-deeds" name="deeds" rows="3" required placeholder="Выучил HTML, CSS и JS, помогал близким…"></textarea>
      </form>

      <div class="wish-box">
        <h3>Список желаний</h3>
        <div class="wish-add-row">
          <input id="wish-input" type="text" placeholder="Новое желание…" />
          <select id="wish-priority" aria-label="Приоритет желания">
            <option value="⭐ Мечта">⭐ Мечта</option>
            <option value="🎁 Очень хочу">🎁 Очень хочу</option>
            <option value="✨ Если успеешь">✨ Если успеешь</option>
          </select>
          <button id="add-wish-btn" type="button">Добавить</button>
        </div>
        <ul id="wish-list" class="wish-list"></ul>
      </div>

      <div class="send-actions">
        <button id="seal-btn" type="button" class="btn-seal">✉️ Запечатать и отправить</button>
        <button id="reset-letter-btn" type="button" class="btn-ghost">Написать заново</button>
      </div>
      <p id="send-status" class="send-status" aria-live="polite"></p>
    </section>

    <section id="letter-preview" class="letter-preview" aria-label="Предпросмотр открытки">
      <div class="postcard">
        <div class="stamp-badge" id="postal-stamp">ПОЧТА ДЕДА МОРОЗА</div>
        <div class="postcard-greeting">Дорогой Дедушка Мороз!</div>
        <p class="postcard-from">
          Пишет тебе <strong id="prev-name">Друг</strong> из города <strong id="prev-city">…</strong>.
        </p>
        <p id="prev-deeds" class="postcard-deeds">В этом году я очень старался и учился новому!</p>
        <div class="postcard-wishes-wrap">
          <strong>Мои заветные желания:</strong>
          <ul id="prev-wishes"></ul>
        </div>
        <div id="track-box" class="track-box" hidden>
          <span>Конверт запечатан! Трек-номер:</span>
          <strong id="track-code"></strong>
        </div>
      </div>
    </section>
  </main>
</div>`;

const P3_CSS_COMPLETE = `:root {
  --bg: #071326;
  --panel: #0f1f3a;
  --card-bg: #13284a;
  --text: #f8fafc;
  --muted: #94a3b8;
  --accent: #38bdf8;
  --gold: #fbbf24;
  --border: rgba(148, 163, 184, 0.25);
}

.santa-app[data-card-theme="gold"] {
  --bg: #0c1f17;
  --panel: #122e22;
  --card-bg: #173a2b;
  --accent: #fbbf24;
  --gold: #34d399;
}

.santa-app[data-card-theme="crimson"] {
  --bg: #260911;
  --panel: #3b0f1b;
  --card-bg: #4d1424;
  --accent: #fb7185;
  --gold: #fde047;
}

* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); }

@keyframes snowfall {
  0% { transform: translateY(-20px); opacity: 0.2; }
  50% { opacity: 0.75; }
  100% { transform: translateY(28px); opacity: 0.2; }
}

@keyframes sealPop {
  0% { transform: scale(1); }
  45% { transform: scale(0.95) rotate(-1.5deg); }
  100% { transform: scale(1) rotate(0deg); }
}

.santa-app {
  position: relative;
  min-height: 100vh;
  padding: 18px 16px 32px;
  background: radial-gradient(circle at top, rgba(255, 255, 255, 0.08), transparent 55%), var(--bg);
  color: var(--text);
  overflow: hidden;
  transition: background 0.3s ease;
}

.snow-layer {
  text-align: center;
  letter-spacing: 28px;
  font-size: 18px;
  color: rgba(255, 255, 255, 0.45);
  pointer-events: none;
  animation: snowfall 4.5s ease-in-out infinite alternate;
  margin-bottom: 6px;
}

.santa-hero {
  max-width: 940px;
  margin: 0 auto 14px;
  padding: 16px 20px;
  border-radius: 16px;
  background: var(--panel);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.kicker { font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--gold); }
.santa-hero h1 { margin: 4px 0 0; font-size: 24px; }

.countdown {
  display: flex;
  gap: 8px;
}
.countdown > div {
  min-width: 60px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.26);
  border: 1px solid var(--border);
  text-align: center;
}
.countdown strong { display: block; font-size: 20px; color: var(--gold); font-variant-numeric: tabular-nums; }
.countdown span { font-size: 11px; color: var(--muted); }

.theme-bar {
  max-width: 940px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--muted);
}
.theme-picker { display: flex; gap: 6px; flex-wrap: wrap; }
.theme-btn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--text);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.theme-btn.active { border-color: var(--gold); background: var(--accent); color: #0b0f19; }

.santa-grid {
  max-width: 940px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  align-items: start;
}

.editor-card {
  padding: 18px 20px;
  border-radius: 16px;
  background: var(--panel);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.editor-card h2, .editor-card h3 { margin: 0; font-size: 16.5px; }
.letter-form { display: flex; flex-direction: column; gap: 8px; }
.letter-form label { font-size: 12.5px; font-weight: 600; color: var(--muted); }
.letter-form input,
.letter-form textarea,
.wish-add-row input,
.wish-add-row select {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: rgba(0, 0, 0, 0.24);
  color: var(--text);
  font: inherit;
  font-size: 13.5px;
}

.wish-box { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid var(--border); }
.wish-add-row { display: flex; gap: 6px; flex-wrap: wrap; }
.wish-add-row input { flex: 1; min-width: 120px; }
#add-wish-btn {
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: var(--accent);
  color: #0b0f19;
  font-weight: 700;
  cursor: pointer;
}
.wish-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.wish-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.22);
  font-size: 13px;
}
.wish-list button { border: 0; background: rgba(244, 63, 94, 0.25); color: #fda4af; border-radius: 6px; padding: 2px 7px; cursor: pointer; }

.send-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
.btn-seal {
  flex: 1;
  padding: 10px 14px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(135deg, #ef4444, #f97316);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}
.btn-ghost {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text);
  cursor: pointer;
}
.send-status { margin: 0; font-size: 13px; font-weight: 600; color: var(--gold); }

.postcard {
  position: relative;
  padding: 24px 22px;
  border-radius: 18px;
  background: var(--card-bg);
  border: 2px dashed var(--gold);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
  transition: transform 0.3s ease, border-style 0.3s ease;
}
.letter-preview.sealed .postcard {
  border-style: solid;
  animation: sealPop 0.45s ease;
}
.stamp-badge {
  display: inline-block;
  padding: 4px 10px;
  margin-bottom: 12px;
  border-radius: 6px;
  border: 1.5px solid var(--gold);
  color: var(--gold);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
}
.postcard-greeting { font-size: 20px; font-weight: 800; margin-bottom: 10px; color: var(--gold); }
.postcard-from { margin: 0 0 10px; font-size: 14.5px; }
.postcard-deeds { margin: 0 0 14px; font-size: 14px; line-height: 1.55; color: #e2e8f0; white-space: pre-wrap; }
.postcard-wishes-wrap ul { margin: 8px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; font-size: 13.5px; }
.track-box {
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(52, 211, 153, 0.45);
  font-size: 13px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.track-box strong { font-size: 15px; color: #34d399; letter-spacing: 0.05em; }`;

const P3_JS_STEP3 = `const appRoot = document.querySelector('.santa-app');
const themePicker = document.querySelector('#theme-picker');
const dEl = document.querySelector('#cd-days');
const hEl = document.querySelector('#cd-hours');
const mEl = document.querySelector('#cd-mins');
const sEl = document.querySelector('#cd-secs');

// 1. Живой обратный отсчёт до ближайшего 1 января
function updateCountdown() {
  const now = new Date();
  const nextYear = now.getFullYear() + 1;
  const target = new Date(nextYear, 0, 1, 0, 0, 0);
  const diff = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const mins = Math.floor((diff / 60000) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  if (dEl) dEl.textContent = String(days).padStart(2, '0');
  if (hEl) hEl.textContent = String(hours).padStart(2, '0');
  if (mEl) mEl.textContent = String(mins).padStart(2, '0');
  if (sEl) sEl.textContent = String(secs).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

// 2. Переключение оформления открытки (night / gold / crimson)
if (themePicker && appRoot) {
  themePicker.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-btn]');
    if (!btn) return;
    appRoot.dataset.cardTheme = btn.dataset.themeBtn;
    themePicker.querySelectorAll('.theme-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });
}`;

const P3_JS_STEP4 = `${P3_JS_STEP3}

const DRAFT_KEY = 'vibe_santa_draft';
const nameInput = document.querySelector('#child-name');
const cityInput = document.querySelector('#child-city');
const deedsInput = document.querySelector('#good-deeds');
const wishInput = document.querySelector('#wish-input');
const wishPriority = document.querySelector('#wish-priority');
const addWishBtn = document.querySelector('#add-wish-btn');
const wishListEl = document.querySelector('#wish-list');

const prevName = document.querySelector('#prev-name');
const prevCity = document.querySelector('#prev-city');
const prevDeeds = document.querySelector('#prev-deeds');
const prevWishes = document.querySelector('#prev-wishes');

let state = {
  name: '',
  city: '',
  deeds: '',
  wishes: [{ text: 'Новый ноутбук для кодинга', priority: '⭐ Мечта' }],
};

try {
  const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    state = { ...state, ...saved, wishes: Array.isArray(saved.wishes) ? saved.wishes : state.wishes };
  }
} catch {}

if (nameInput) nameInput.value = state.name;
if (cityInput) cityInput.value = state.city;
if (deedsInput) deedsInput.value = state.deeds;

function saveDraft() {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch {}
}

function renderLetter() {
  if (prevName) prevName.textContent = state.name.trim() || 'Друг';
  if (prevCity) prevCity.textContent = state.city.trim() || '…';
  if (prevDeeds) prevDeeds.textContent = state.deeds.trim() || 'В этом году я очень старался и учился новому!';

  if (wishListEl) {
    wishListEl.innerHTML = '';
    state.wishes.forEach((w, idx) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = \`\${w.priority} — \${w.text}\`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.delWish = String(idx);
      btn.textContent = '×';
      li.append(span, btn);
      wishListEl.append(li);
    });
  }

  if (prevWishes) {
    prevWishes.innerHTML = '';
    if (state.wishes.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Пока список пуст…';
      prevWishes.append(li);
    } else {
      state.wishes.forEach((w) => {
        const li = document.createElement('li');
        li.textContent = \`\${w.text} (\${w.priority})\`;
        prevWishes.append(li);
      });
    }
  }
  saveDraft();
}

[nameInput, cityInput, deedsInput].forEach((el) => {
  el?.addEventListener('input', () => {
    state.name = nameInput?.value || '';
    state.city = cityInput?.value || '';
    state.deeds = deedsInput?.value || '';
    renderLetter();
  });
});

addWishBtn?.addEventListener('click', () => {
  const text = (wishInput?.value || '').trim();
  if (!text) return;
  state.wishes.push({ text, priority: wishPriority?.value || '⭐ Мечта' });
  if (wishInput) wishInput.value = '';
  renderLetter();
});

wishListEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-del-wish]');
  if (!btn) return;
  state.wishes.splice(Number(btn.dataset.delWish), 1);
  renderLetter();
});

renderLetter();`;

const P3_JS_STEP5 = `${P3_JS_STEP4}

const sealBtn = document.querySelector('#seal-btn');
const resetBtn = document.querySelector('#reset-letter-btn');
const sendStatus = document.querySelector('#send-status');
const previewBox = document.querySelector('#letter-preview');
const trackBox = document.querySelector('#track-box');
const trackCodeEl = document.querySelector('#track-code');
const stampEl = document.querySelector('#postal-stamp');

sealBtn?.addEventListener('click', () => {
  if (!state.name.trim() || !state.city.trim() || state.wishes.length === 0) {
    if (sendStatus) sendStatus.textContent = 'Укажите имя, город и хотя бы одно желание перед отправкой!';
    return;
  }
  const track = \`NP-\${new Date().getFullYear()}-\${Math.floor(10000 + Math.random() * 90000)}\`;
  previewBox?.classList.add('sealed');
  if (trackBox) trackBox.hidden = false;
  if (trackCodeEl) trackCodeEl.textContent = track;
  if (stampEl) stampEl.textContent = '✓ ПРИНЯТО НА СЕВЕРНЫЙ ПОЛЮС';
  if (sendStatus) sendStatus.textContent = \`Письмо отправлено! Трек-номер: \${track}\`;
});

resetBtn?.addEventListener('click', () => {
  state = { name: '', city: '', deeds: '', wishes: [] };
  if (nameInput) nameInput.value = '';
  if (cityInput) cityInput.value = '';
  if (deedsInput) deedsInput.value = '';
  previewBox?.classList.remove('sealed');
  if (trackBox) trackBox.hidden = true;
  if (stampEl) stampEl.textContent = 'ПОЧТА ДЕДА МОРОЗА';
  if (sendStatus) sendStatus.textContent = 'Черновик очищен — можно написать новое письмо.';
  renderLetter();
});`;

export const WEB_PROJ3_LESSONS = [
  // Lesson 32 — Project 3 Step 1 (NEW BRANCH)
  {
    id: 'web-b3-p3-s1',
    moduleId: 'web-b3-proj3',
    num: 32,
    track: 'PROJECT',
    projectId: 'santa-letter',
    projectTitle: 'Проект 3: «Письмо к Деду Морозу»',
    projectStep: 1,
    projectTotalSteps: 5,
    projectFilename: 'letter-to-santa',
    title: 'Проект 3 (Шаг 1/5): HTML-каркас новогоднего сайта',
    duration: '15 мин',
    xp: 95,
    level: 'Проект 3 · Шаг 1',
    summary: 'Открываем финальную 3-ю ветку! Создаём HTML-структуру сайта-конструктора письма Деду Морозу: шапка с таймером `#countdown`, выбор 3 тем открытки, форма письма, конструктор желаний и превью открытки `#letter-preview`.',
    theory: [
      {
        heading: 'Структура конструктора письма',
        bullets: [
          '**Шапка + таймер `#countdown`:** 4 счётчика `#cd-days`, `#cd-hours`, `#cd-mins`, `#cd-secs`.',
          '**Выбор палитры `#theme-picker`:** 3 кнопки `.theme-btn[data-theme-btn]` (`night`, `gold`, `crimson`).',
          '**Левая колонка (форма):** поля `#child-name`, `#child-city`, `#good-deeds`, блок желаний (`#wish-input`, `#wish-priority`, `#add-wish-btn`, `#wish-list`) и кнопка `#seal-btn`.',
          '**Правая колонка (`#letter-preview`):** живая открытка с `#prev-name`, `#prev-city`, `#prev-deeds`, `#prev-wishes` и скрытым `#track-box` (`#track-code`).',
        ],
      },
    ],
    keyTakeaways: [
      'Две колонки «Редактор слева ↔ Живая открытка справа» — популярный паттерн онлайн-конструкторов.',
    ],
    taskIntro:
      'Соберите HTML-каркас в `index.html`: контейнер `.santa-app`, таймер `#countdown` (`#cd-days/hours/mins/secs`), 3 кнопки тем `[data-theme-btn]`, форму `#letter-form` (`#child-name`, `#child-city`, `#good-deeds`), блок желаний (`#wish-input`, `#add-wish-btn`, `#wish-list`), кнопку `#seal-btn` и зону превью `#letter-preview` (`#prev-name`, `#prev-wishes`, `#track-code`).',
    hints: [
      'Добавьте вверху `<div class="snow-layer" aria-hidden="true">❄ ❅ ❆</div>` — на Шаге 2 он оживёт анимацией снега!',
    ],
    defaultTab: 'html',
    starterHtml: `<div class="santa-app" data-card-theme="night">
  <div class="snow-layer" aria-hidden="true">❄ ❅ ❆ ❄ ❅ ❆</div>
  <!-- 1. <header class="santa-hero">: <h1>Письмо Деду Морозу</h1> + #countdown (#cd-days, #cd-hours, #cd-mins, #cd-secs) -->
  <!-- 2. #theme-picker: 3 кнопки .theme-btn[data-theme-btn="night|gold|crimson"] -->
  <!-- 3. <main class="santa-grid">:
       - форма #letter-form (#child-name, #child-city, #good-deeds) + #wish-input, #wish-priority, #add-wish-btn, #wish-list + #seal-btn, #reset-letter-btn, #send-status
       - превью #letter-preview (#postal-stamp, #prev-name, #prev-city, #prev-deeds, #prev-wishes, #track-box/#track-code) -->
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 14px; background: #071326; color: #f8fafc; }`,
    starterJs: '',
    solutionHtml: P3_HTML_COMPLETE,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 14px; background: #071326; color: #f8fafc; }`,
    solutionJs: '',
    checks: [
      { id: 'p3s1-1', label: 'Есть таймер #countdown с #cd-days, #cd-hours, #cd-mins и #cd-secs', test: ({ doc }) => Boolean(doc.querySelector('#countdown #cd-days') && doc.querySelector('#countdown #cd-hours') && doc.querySelector('#countdown #cd-mins') && doc.querySelector('#countdown #cd-secs')), hint: 'Добавьте 4 элемента счётчика внутрь `#countdown`.' },
      { id: 'p3s1-2', label: 'Есть 3 кнопки выбора темы [data-theme-btn]', type: 'count', selector: '[data-theme-btn]', min: 3, hint: 'Добавьте 3 кнопки с `data-theme-btn="night"`, `"gold"` и `"crimson"`.' },
      { id: 'p3s1-3', label: 'Есть поля #child-name, #child-city, #good-deeds и блок желаний (#wish-input, #add-wish-btn, #wish-list)', test: ({ doc }) => Boolean(doc.querySelector('#child-name') && doc.querySelector('#child-city') && doc.querySelector('#good-deeds') && doc.querySelector('#wish-input') && doc.querySelector('#add-wish-btn') && doc.querySelector('#wish-list')), hint: 'Проверьте все ID формы и списка желаний.' },
      { id: 'p3s1-4', label: 'Есть зона превью #letter-preview (#prev-name, #prev-wishes, #track-code) и кнопка #seal-btn', test: ({ doc }) => Boolean(doc.querySelector('#letter-preview #prev-name') && doc.querySelector('#letter-preview #prev-wishes') && doc.querySelector('#letter-preview #track-code') && doc.querySelector('#seal-btn')), hint: 'Добавьте превью открытки и кнопку отправки `#seal-btn`.' },
    ],
  },

  // Lesson 33 — Project 3 Step 2
  {
    id: 'web-b3-p3-s2',
    moduleId: 'web-b3-proj3',
    num: 33,
    track: 'PROJECT',
    projectId: 'santa-letter',
    projectTitle: 'Проект 3: «Письмо к Деду Морозу»',
    projectStep: 2,
    projectTotalSteps: 5,
    continuesFrom: 'web-b3-p3-s1',
    projectFilename: 'letter-to-santa',
    title: 'Проект 3 (Шаг 2/5): Новогодний CSS — 3 темы, снег и конверт',
    duration: '15 мин',
    xp: 100,
    level: 'Проект 3 · Шаг 2',
    summary: 'Создаём праздничную атмосферу! Настраиваем 3 цветовые палитры через CSS-переменные (`night`, `gold`, `crimson`), сетку конструктора на Grid, декоративную рамку открытки и `@keyframes`-анимацию снега и запечатывания.',
    theory: [
      {
        heading: 'Праздничные палитры и @keyframes',
        bullets: [
          'Базовые переменные в `:root` (Северная ночь), переопределения в `[data-card-theme="gold"]` и `[data-card-theme="crimson"]`.',
          'Сетка `.santa-grid` на `grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))` аккуратно ставит форму и открытку рядом.',
          'Анимация `@keyframes snowfall` оживляет `.snow-layer`, а класс `.sealed` меняет рамку и запускает `@keyframes sealPop`.',
        ],
      },
    ],
    keyTakeaways: [
      'Комбинация переменных `:root` и `@keyframes` даёт богатый визуал без единой внешней картинки.',
    ],
    taskIntro:
      'Оформите новогодний сайт в **style.css**: 1) палитра в `:root` + темы `[data-card-theme="gold"]` и `[data-card-theme="crimson"]`; 2) сетка `.santa-grid` на CSS Grid; 3) анимация `@keyframes` для `.snow-layer` (`infinite`); 4) декоративная рамка `.postcard` и стиль для `.letter-preview.sealed`.',
    hints: [
      'Для `.snow-layer` добавьте `animation: snowfall 4.5s ease-in-out infinite alternate;`.',
    ],
    defaultTab: 'css',
    starterHtml: P3_HTML_COMPLETE,
    starterCss: `:root {
  --bg: #071326;
  --panel: #0f1f3a;
  --card-bg: #13284a;
  --text: #f8fafc;
  --accent: #38bdf8;
  --gold: #fbbf24;
}
/* Добавьте [data-card-theme="gold"], [data-card-theme="crimson"], .santa-grid (Grid), @keyframes для .snow-layer и .letter-preview.sealed */
`,
    starterJs: '',
    solutionHtml: P3_HTML_COMPLETE,
    solutionCss: P3_CSS_COMPLETE,
    solutionJs: '',
    checks: [
      { id: 'p3s2-1', label: 'Настроены CSS-переменные и обе дополнительные темы (gold и crimson)', test: ({ cleanCss }) => /:root\s*\{[^}]*--/i.test(cleanCss) && /data-card-theme\s*=\s*["']gold["']/i.test(cleanCss) && /data-card-theme\s*=\s*["']crimson["']/i.test(cleanCss), hint: 'Добавьте правила для `[data-card-theme="gold"]` и `[data-card-theme="crimson"]`.' },
      { id: 'p3s2-2', label: 'Конструктор .santa-grid использует CSS Grid', type: 'computed', selector: '.santa-grid', prop: 'display', equals: 'grid', hint: 'Задайте `display: grid;` для `.santa-grid`.' },
      { id: 'p3s2-3', label: 'К .snow-layer подключена бесконечная анимация @keyframes', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('.snow-layer');
        if (!el) return false;
        const cs = win.getComputedStyle(el);
        return /@keyframes\s+/i.test(cleanCss) && cs.animationName !== 'none' && cs.animationIterationCount === 'infinite';
      }, hint: 'Опишите `@keyframes snowfall` и подключите `animation: snowfall 4s infinite;` к `.snow-layer`.' },
      { id: 'p3s2-4', label: 'Оформлена открытка .postcard и состояние .sealed', test: ({ cleanCss }) => /\.postcard\s*\{[^}]*border/i.test(cleanCss) && /\.sealed/i.test(cleanCss), hint: 'Задайте рамку `.postcard` и стили для `.letter-preview.sealed`.' },
    ],
  },

  // Lesson 34 — Project 3 Step 3
  {
    id: 'web-b3-p3-s3',
    moduleId: 'web-b3-proj3',
    num: 34,
    track: 'PROJECT',
    projectId: 'santa-letter',
    projectTitle: 'Проект 3: «Письмо к Деду Морозу»',
    projectStep: 3,
    projectTotalSteps: 5,
    continuesFrom: 'web-b3-p3-s2',
    projectFilename: 'letter-to-santa',
    title: 'Проект 3 (Шаг 3/5): JS — таймер до Нового года и смена темы',
    duration: '14 мин',
    xp: 105,
    level: 'Проект 3 · Шаг 3',
    summary: 'Запускаем живые часы до Нового года на `Date` + `setInterval` и подключаем мгновенное переключение 3 праздничных палитр открытки.',
    theory: [
      {
        heading: 'Расчёт обратного отсчёта на Date',
        code: {
          lang: 'javascript',
          title: 'Сколько осталось до 1 января',
          snippet: 'const now = new Date();\nconst target = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);\nconst diff = Math.max(0, target - now);\nconst days = Math.floor(diff / 86400000);',
        },
      },
    ],
    keyTakeaways: [
      'Вызывайте `updateCountdown()` сразу при старте и затем каждую секунду через `setInterval(updateCountdown, 1000)` — тогда на экране не будет секундной паузы с `00`.',
    ],
    taskIntro:
      'В **script.js**: 1) напишите функцию `updateCountdown()` на `new Date()` и `setInterval(..., 1000)`, обновляющую `#cd-days`, `#cd-hours`, `#cd-mins`, `#cd-secs`; 2) подключите клик по `#theme-picker` (`closest("[data-theme-btn]")`), меняющий `appRoot.dataset.cardTheme` и класс `active` на кнопках.',
    hints: [
      '`String(hours).padStart(2, "0")` красиво дополняет однозначные числа нулём (`07`).',
    ],
    defaultTab: 'js',
    starterHtml: P3_HTML_COMPLETE,
    starterCss: P3_CSS_COMPLETE,
    starterJs: `const appRoot = document.querySelector('.santa-app');
const themePicker = document.querySelector('#theme-picker');

// 1. Напишите updateCountdown() на new Date() + setInterval(..., 1000)
// 2. Подключите переключение data-card-theme по клику на [data-theme-btn]
`,
    solutionHtml: P3_HTML_COMPLETE,
    solutionCss: P3_CSS_COMPLETE,
    solutionJs: P3_JS_STEP3,
    checks: [
      { id: 'p3s3-1', label: 'Таймер обновляет значения #cd-days / #cd-hours / #cd-mins / #cd-secs через Date и setInterval', test: ({ doc, cleanJs }) => {
        const vals = ['#cd-days', '#cd-hours', '#cd-mins', '#cd-secs'].map((s) => doc.querySelector(s)?.textContent.trim() || '');
        const anyNonZero = vals.some((v) => /^\d+$/.test(v) && Number(v) > 0);
        return /new\s+Date\s*\(/.test(cleanJs) && /setInterval\s*\(/.test(cleanJs) && anyNonZero;
      }, hint: 'Вызовите `updateCountdown()` сразу и запустите `setInterval(updateCountdown, 1000)`.' },
      { id: 'p3s3-2', label: 'Клик по [data-theme-btn="gold"] меняет data-card-theme на .santa-app', test: ({ doc }) => {
        const app = doc.querySelector('.santa-app');
        const gold = doc.querySelector('[data-theme-btn="gold"]');
        const crimson = doc.querySelector('[data-theme-btn="crimson"]');
        if (!app || !gold || !crimson) return false;
        gold.click();
        const ok1 = app.dataset.cardTheme === 'gold' && gold.classList.contains('active');
        crimson.click();
        const ok2 = app.dataset.cardTheme === 'crimson';
        return ok1 && ok2;
      }, hint: 'Обновляйте `appRoot.dataset.cardTheme = btn.dataset.themeBtn` и класс `.active`.' },
    ],
  },

  // Lesson 35 — Project 3 Step 4
  {
    id: 'web-b3-p3-s4',
    moduleId: 'web-b3-proj3',
    num: 35,
    track: 'PROJECT',
    projectId: 'santa-letter',
    projectTitle: 'Проект 3: «Письмо к Деду Морозу»',
    projectStep: 4,
    projectTotalSteps: 5,
    continuesFrom: 'web-b3-p3-s3',
    projectFilename: 'letter-to-santa',
    title: 'Проект 3 (Шаг 4/5): JS — список желаний, живое превью и автосохранение',
    duration: '16 мин',
    xp: 115,
    level: 'Проект 3 · Шаг 4',
    summary: 'Оживляем конструктор письма! Любой ввод имени, города или добрых дел мгновенно отображается на открытке справа, желания добавляются с приоритетом и удаляются через делегирование, а черновик автоматически сохраняется в `localStorage`.',
    theory: [
      {
        heading: 'Синхронизация формы, превью и localStorage',
        bullets: [
          'Храните черновик в одном объекте `state = { name, city, deeds, wishes: [...] }`.',
          'По событию `input` на полях и при добавлении/удалении желания вызывайте `renderLetter()` — она синхронно обновит открытку справа и запишет `JSON.stringify(state)` в `localStorage`.',
        ],
      },
    ],
    keyTakeaways: [
      'Единая функция `renderLetter()` держит форму, список желаний, открытку и `localStorage` в идеальной синхронизации.',
    ],
    taskIntro:
      'Дополните **script.js**: 1) ввод в `#child-name`, `#child-city`, `#good-deeds` мгновенно обновляет `#prev-name`, `#prev-city`, `#prev-deeds`; 2) клик по `#add-wish-btn` добавляет желание из `#wish-input` (+ приоритет `#wish-priority`) в `#wish-list` и `#prev-wishes`, а кнопка `[data-del-wish]` удаляет его; 3) черновик сохраняется и загружается через `localStorage` + `JSON`.',
    hints: [
      'Используйте `textContent` при создании элементов `<li>` для безопасности.',
    ],
    defaultTab: 'js',
    starterHtml: P3_HTML_COMPLETE,
    starterCss: P3_CSS_COMPLETE,
    starterJs: `${P3_JS_STEP3}

// Добавьте state черновика, живое превью открытки, добавление/удаление желаний и автосохранение в localStorage
`,
    solutionHtml: P3_HTML_COMPLETE,
    solutionCss: P3_CSS_COMPLETE,
    solutionJs: P3_JS_STEP4,
    checks: [
      { id: 'p3s4-1', label: 'Ввод в #child-name и #child-city мгновенно обновляет #prev-name и #prev-city', test: ({ doc, win }) => {
        const n = doc.querySelector('#child-name');
        const c = doc.querySelector('#child-city');
        const pn = doc.querySelector('#prev-name');
        const pc = doc.querySelector('#prev-city');
        if (!n || !c || !pn || !pc) return false;
        n.value = 'Дима';
        n.dispatchEvent(new win.Event('input', { bubbles: true }));
        c.value = 'Тюмень';
        c.dispatchEvent(new win.Event('input', { bubbles: true }));
        return pn.textContent.includes('Дима') && pc.textContent.includes('Тюмень');
      }, hint: 'Повесьте событие `input` на поля формы и обновляйте `#prev-name`, `#prev-city`, `#prev-deeds`.' },
      { id: 'p3s4-2', label: 'Добавление желания через #add-wish-btn обновляет #wish-list и #prev-wishes, а [data-del-wish] удаляет его', test: ({ doc }) => {
        const wi = doc.querySelector('#wish-input');
        const add = doc.querySelector('#add-wish-btn');
        const wl = doc.querySelector('#wish-list');
        const pw = doc.querySelector('#prev-wishes');
        if (!wi || !add || !wl || !pw) return false;
        const before = wl.querySelectorAll('li').length;
        wi.value = 'Гитарный комбоусилитель';
        add.click();
        const addedOk = wl.querySelectorAll('li').length === before + 1 && pw.textContent.includes('Гитарный комбоусилитель');
        const delBtn = wl.querySelector('[data-del-wish]');
        delBtn?.click();
        return addedOk && wl.querySelectorAll('li').length === before;
      }, hint: 'По `#add-wish-btn` добавляйте объект в `state.wishes`, а по `[data-del-wish]` удаляйте через делегирование.' },
      { id: 'p3s4-3', label: 'Черновик сохраняется в localStorage через JSON.stringify / JSON.parse', test: ({ cleanJs }) => /localStorage\.setItem/.test(cleanJs) && /JSON\.stringify/.test(cleanJs) && /JSON\.parse/.test(cleanJs), hint: 'Сохраняйте `state` через `localStorage.setItem("vibe_santa_draft", JSON.stringify(state))`.' },
    ],
  },

  // Lesson 36 — Project 3 Step 5 (COURSE FINAL!)
  {
    id: 'web-b3-p3-s5',
    moduleId: 'web-b3-proj3',
    num: 36,
    track: 'PROJECT',
    projectId: 'santa-letter',
    projectTitle: 'Проект 3: «Письмо к Деду Морозу»',
    projectStep: 5,
    projectTotalSteps: 5,
    continuesFrom: 'web-b3-p3-s4',
    isProjectFinal: true,
    projectFilename: 'letter-to-santa',
    title: 'Проект 3 (Финал 5/5): Запечатать конверт, трек-номер и выпуск!',
    duration: '15 мин',
    xp: 200,
    level: 'Проект 3 · Финал курса',
    summary: 'Финальный шаг всего курса! Добавляем проверку заполненности письма, анимацию запечатывания конверта (`.sealed`), генерацию уникального трек-номера Почты Северного полюса, кнопку сброса — и скачиваем 3-й готовый проект!',
    theory: [
      {
        heading: 'Запечатывание конверта и трек-номер',
        bullets: [
          'По клику на `#seal-btn`: проверьте, что заполнены имя, город и есть хотя бы 1 желание (если нет — выведите подсказку в `#send-status`).',
          'Если всё заполнено: сгенерируйте трек-номер `NP-2026-XXXXX`, добавьте класс `sealed` на `#letter-preview`, покажите `#track-box` (`hidden = false`), запишите номер в `#track-code` и обновите штамп `#postal-stamp`.',
          'По клику на `#reset-letter-btn`: очистите поля, желания, снимите класс `sealed` и скройте `#track-box`.',
        ],
      },
    ],
    keyTakeaways: [
      'Поздравляем с завершением полного курса HTML5 + CSS3 + JavaScript! Теперь у вас на руках 3 полноценных автономных проекта: «Карточка меня», «Сайт-маркетплейс» и «Письмо к Деду Морозу».',
    ],
    taskIntro:
      'Завершите **script.js**: 1) при клике на `#seal-btn` проверяйте заполненность письма, добавляйте класс `sealed` на `#letter-preview`, показывайте `#track-box` с трек-номером в `#track-code` и выводите статус в `#send-status`; 2) по `#reset-letter-btn` сбрасывайте черновик и снимайте `sealed`.',
    hints: [
      '`const track = \`NP-\${new Date().getFullYear()}-\${Math.floor(10000 + Math.random() * 90000)}\`;`',
      '`previewBox.classList.add("sealed"); trackBox.hidden = false; trackCodeEl.textContent = track;`',
    ],
    defaultTab: 'js',
    starterHtml: P3_HTML_COMPLETE,
    starterCss: P3_CSS_COMPLETE,
    starterJs: `${P3_JS_STEP4}

// Добавьте обработчик #seal-btn (валидация, .sealed, #track-box/#track-code, #send-status) и #reset-letter-btn
`,
    solutionHtml: P3_HTML_COMPLETE,
    solutionCss: P3_CSS_COMPLETE,
    solutionJs: P3_JS_STEP5,
    checks: [
      { id: 'p3s5-1', label: 'Клик по #seal-btn при заполненном письме запечатывает #letter-preview (.sealed) и выдаёт трек-номер', test: ({ doc, win }) => {
        const n = doc.querySelector('#child-name');
        const c = doc.querySelector('#child-city');
        const d = doc.querySelector('#good-deeds');
        const seal = doc.querySelector('#seal-btn');
        const prev = doc.querySelector('#letter-preview');
        const tbox = doc.querySelector('#track-box');
        const tcode = doc.querySelector('#track-code');
        if (!n || !c || !d || !seal || !prev || !tbox || !tcode) return false;
        n.value = 'Алиса'; n.dispatchEvent(new win.Event('input', { bubbles: true }));
        c.value = 'Москва'; c.dispatchEvent(new win.Event('input', { bubbles: true }));
        d.value = 'Прошла весь курс HTML/CSS/JS!'; d.dispatchEvent(new win.Event('input', { bubbles: true }));
        seal.click();
        return prev.classList.contains('sealed') && !tbox.hidden && tcode.textContent.trim().length >= 5;
      }, hint: 'Добавьте класс `sealed` на `#letter-preview`, сделайте `trackBox.hidden = false` и запишите номер в `#track-code`.' },
      { id: 'p3s5-2', label: 'Кнопка #reset-letter-btn снимает класс .sealed и очищает черновик', test: ({ doc }) => {
        const rst = doc.querySelector('#reset-letter-btn');
        const prev = doc.querySelector('#letter-preview');
        const n = doc.querySelector('#child-name');
        if (!rst || !prev || !n) return false;
        rst.click();
        return !prev.classList.contains('sealed') && n.value === '';
      }, hint: 'По `#reset-letter-btn` очистите `state`, поля ввода и уберите класс `sealed`.' },
    ],
  },
];

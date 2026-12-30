/**
 * Block 3 · Branch 2 — Project 2: «Сайт-маркетплейс» (Lessons 26–31, 6 progressive steps).
 * Starts a brand-new clean branch; steps 2–6 automatically inherit the user's code.
 */
export const WEB_PROJ2_MODULE = {
  id: 'web-b3-proj2',
  track: 'PROJECT',
  title: 'Блок 3.2 · Проект 2: «Сайт-маркетплейс»',
  subtitle: 'Сквозная ветка из 6 шагов: каталог, поиск, фильтры, сортировка, корзина и оформление заказа',
};

const P2_HTML_COMPLETE = `<div class="shop-app">
  <header class="shop-header">
    <strong class="shop-logo">⚡ VibeMarket</strong>
    <div class="search-wrap">
      <input id="search-input" type="search" placeholder="Поиск товаров…" aria-label="Поиск товаров" />
    </div>
    <button id="cart-toggle" type="button" class="cart-btn">
      🛒 Корзина <span id="cart-count" class="cart-badge">0</span>
    </button>
  </header>

  <section class="toolbar" aria-label="Фильтры и сортировка">
    <div id="category-filters" class="filter-group">
      <button type="button" class="cat-btn active" data-cat="all">Все</button>
      <button type="button" class="cat-btn" data-cat="audio">Аудио</button>
      <button type="button" class="cat-btn" data-cat="peripherals">Периферия</button>
      <button type="button" class="cat-btn" data-cat="desk">Рабочее место</button>
    </div>
    <select id="sort-select" aria-label="Сортировка">
      <option value="popular">По рейтингу</option>
      <option value="price-asc">Сначала дешевле</option>
      <option value="price-desc">Сначала дороже</option>
    </select>
  </section>

  <main>
    <div id="catalog" class="catalog-grid">
      <article class="product-card">
        <span class="sale-badge">Хит</span>
        <div class="prod-thumb">⌨️</div>
        <h3 class="prod-title">Механическая клавиатура</h3>
        <div class="prod-meta">★ 4.9 · Периферия</div>
        <div class="prod-foot">
          <strong class="prod-price">7 990 ₽</strong>
          <button type="button" class="add-btn" data-add="1">В корзину</button>
        </div>
      </article>
    </div>
    <p id="empty-state" class="empty-state" hidden>По вашему запросу товары не найдены.</p>
  </main>

  <aside id="cart-drawer" class="cart-drawer" aria-label="Корзина">
    <div class="cart-head">
      <h2>Корзина</h2>
      <button id="cart-close" type="button" aria-label="Закрыть корзину">✕</button>
    </div>
    <div id="cart-items" class="cart-items"></div>
    <div class="cart-summary">
      <span>Итого:</span>
      <strong id="cart-total">0 ₽</strong>
    </div>
    <form id="checkout-form" class="checkout-form">
      <input id="buyer-name" name="name" type="text" required minlength="2" placeholder="Ваше имя" />
      <input id="buyer-email" name="email" type="email" required placeholder="Email для чека" />
      <button type="submit" class="checkout-btn">Оформить заказ</button>
      <p id="order-status" class="order-status" aria-live="polite"></p>
    </form>
  </aside>
</div>`;

const P2_CSS_COMPLETE = `:root {
  --bg: #f8fafc;
  --surface: #ffffff;
  --text: #0f172a;
  --muted: #64748b;
  --border: #e2e8f0;
  --accent: #4f46e5;
  --accent-hover: #4338ca;
  --badge: #f97316;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); }
.shop-app { max-width: 980px; margin: 0 auto; padding: 14px; position: relative; }

.shop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-radius: 14px;
  background: #0f172a;
  color: #fff;
}
.shop-logo { font-size: 18px; letter-spacing: -0.02em; }
.search-wrap { flex: 1; min-width: 180px; max-width: 360px; }
#search-input {
  width: 100%;
  padding: 8px 12px;
  border-radius: 9px;
  border: 1px solid #334155;
  background: #1e293b;
  color: #f8fafc;
  font-size: 13.5px;
}
.cart-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}
.cart-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: #fbbf24;
  color: #0f172a;
  font-size: 12px;
  font-weight: 800;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin: 14px 0 16px;
}
.filter-group { display: flex; gap: 6px; flex-wrap: wrap; }
.cat-btn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 12.8px;
  font-weight: 600;
  cursor: pointer;
}
.cat-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
#sort-select {
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 13px;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 16px;
}
.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.product-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
}
.sale-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--badge);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}
.prod-thumb {
  height: 88px;
  border-radius: 10px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  margin-bottom: 12px;
}
.prod-title { margin: 0 0 6px; font-size: 15.5px; }
.prod-meta { font-size: 12.5px; color: var(--muted); margin-bottom: 14px; }
.prod-foot {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
}
.prod-price { font-size: 15.5px; }
.add-btn {
  padding: 7px 12px;
  border: 0;
  border-radius: 8px;
  background: #0f172a;
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.add-btn:hover { background: var(--accent); }
.empty-state { text-align: center; padding: 32px; color: var(--muted); font-weight: 600; }

.cart-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 340px;
  max-width: 92vw;
  background: var(--surface);
  border-left: 1px solid var(--border);
  box-shadow: -12px 0 36px rgba(15, 23, 42, 0.18);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transform: translateX(105%);
  transition: transform 0.22s ease;
  z-index: 50;
}
.cart-drawer.open { transform: translateX(0); }
.cart-head { display: flex; align-items: center; justify-content: space-between; }
.cart-head h2 { margin: 0; font-size: 18px; }
.cart-head button { border: 0; background: #f1f5f9; border-radius: 7px; padding: 5px 9px; cursor: pointer; font-weight: 700; }
.cart-items { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
.cart-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid var(--border);
  font-size: 13px;
}
.cart-qty { display: inline-flex; align-items: center; gap: 6px; }
.cart-qty button { width: 24px; height: 24px; border: 1px solid var(--border); border-radius: 6px; background: #fff; cursor: pointer; font-weight: 700; }
.cart-summary { display: flex; justify-content: space-between; font-size: 16px; padding-top: 10px; border-top: 1px solid var(--border); }
.checkout-form { display: flex; flex-direction: column; gap: 8px; }
.checkout-form input { padding: 8px 10px; border: 1px solid var(--border); border-radius: 8px; font-size: 13px; }
.checkout-btn { padding: 10px; border: 0; border-radius: 9px; background: #10b981; color: #fff; font-weight: 700; cursor: pointer; }
.order-status { margin: 0; font-size: 12.5px; color: #059669; font-weight: 600; }`;

const P2_JS_STEP3 = `const PRODUCTS = [
  { id: 1, title: 'Механическая клавиатура', category: 'peripherals', price: 7990, rating: 4.9, badge: 'Хит', icon: '⌨️' },
  { id: 2, title: 'Беспроводная мышь Pro', category: 'peripherals', price: 4290, rating: 4.8, badge: '−15%', icon: '🖱️' },
  { id: 3, title: 'Студийные наушники', category: 'audio', price: 11500, rating: 4.9, badge: 'Топ', icon: '🎧' },
  { id: 4, title: 'USB-микрофон для стримов', category: 'audio', price: 6400, rating: 4.7, badge: '', icon: '🎙️' },
  { id: 5, title: 'LED-лампа на монитор', category: 'desk', price: 3200, rating: 4.6, badge: 'Новинка', icon: '💡' },
  { id: 6, title: 'Коврик XXL из войлока', category: 'desk', price: 1850, rating: 4.8, badge: '', icon: '🧩' },
];

const catalogEl = document.querySelector('#catalog');
const emptyEl = document.querySelector('#empty-state');

function formatRub(n) {
  return \`\${Number(n).toLocaleString('ru-RU')} ₽\`;
}

function renderCatalog(list = PRODUCTS) {
  if (!catalogEl) return;
  if (list.length === 0) {
    catalogEl.innerHTML = '';
    if (emptyEl) emptyEl.hidden = false;
    return;
  }
  if (emptyEl) emptyEl.hidden = true;
  catalogEl.innerHTML = list
    .map(
      (p) => \`
      <article class="product-card">
        \${p.badge ? \`<span class="sale-badge">\${p.badge}</span>\` : ''}
        <div class="prod-thumb">\${p.icon}</div>
        <h3 class="prod-title">\${p.title}</h3>
        <div class="prod-meta">★ \${p.rating} · \${p.category}</div>
        <div class="prod-foot">
          <strong class="prod-price">\${formatRub(p.price)}</strong>
          <button type="button" class="add-btn" data-add="\${p.id}">В корзину</button>
        </div>
      </article>\`
    )
    .join('');
}

renderCatalog(PRODUCTS);`;

const P2_JS_STEP4 = `${P2_JS_STEP3.replace('renderCatalog(PRODUCTS);', '')}
const searchInput = document.querySelector('#search-input');
const filtersWrap = document.querySelector('#category-filters');
const sortSelect = document.querySelector('#sort-select');

let activeCategory = 'all';
let searchQuery = '';
let sortBy = 'popular';

function getVisibleProducts() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = PRODUCTS.filter((p) => {
    if (activeCategory !== 'all' && p.category !== activeCategory) return false;
    if (q && !p.title.toLowerCase().includes(q)) return false;
    return true;
  });
  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return b.rating - a.rating;
  });
}

function updateCatalogView() {
  renderCatalog(getVisibleProducts());
}

if (searchInput) {
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    updateCatalogView();
  });
}

if (filtersWrap) {
  filtersWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn[data-cat]');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    filtersWrap.querySelectorAll('.cat-btn').forEach((b) => b.classList.toggle('active', b === btn));
    updateCatalogView();
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', () => {
    sortBy = sortSelect.value;
    updateCatalogView();
  });
}

updateCatalogView();`;

const P2_JS_STEP5 = `${P2_JS_STEP4}

const cartDrawer = document.querySelector('#cart-drawer');
const cartToggle = document.querySelector('#cart-toggle');
const cartClose = document.querySelector('#cart-close');
const cartItemsEl = document.querySelector('#cart-items');
const cartCountEl = document.querySelector('#cart-count');
const cartTotalEl = document.querySelector('#cart-total');

let cart = [];

function renderCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (cartCountEl) cartCountEl.textContent = String(totalQty);
  if (cartTotalEl) cartTotalEl.textContent = formatRub(totalSum);
  if (!cartItemsEl) return;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-state">Корзина пока пуста</p>';
    return;
  }
  cartItemsEl.innerHTML = cart
    .map(
      (item) => \`
      <div class="cart-row">
        <div>
          <strong>\${item.title}</strong>
          <div>\${formatRub(item.price * item.qty)}</div>
        </div>
        <div class="cart-qty">
          <button type="button" data-dec="\${item.id}">−</button>
          <span>\${item.qty}</span>
          <button type="button" data-inc="\${item.id}">+</button>
          <button type="button" data-del="\${item.id}" title="Удалить">×</button>
        </div>
      </div>\`
    )
    .join('');
}

function addToCart(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const existing = cart.find((c) => c.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ id: prod.id, title: prod.title, price: prod.price, qty: 1 });
  renderCart();
}

if (catalogEl) {
  catalogEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    addToCart(Number(btn.dataset.add));
  });
}

if (cartItemsEl) {
  cartItemsEl.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    const del = e.target.closest('[data-del]');
    if (inc) {
      const it = cart.find((c) => c.id === Number(inc.dataset.inc));
      if (it) it.qty += 1;
      renderCart();
    } else if (dec) {
      const id = Number(dec.dataset.dec);
      const it = cart.find((c) => c.id === id);
      if (it) {
        it.qty -= 1;
        if (it.qty <= 0) cart = cart.filter((c) => c.id !== id);
      }
      renderCart();
    } else if (del) {
      cart = cart.filter((c) => c.id !== Number(del.dataset.del));
      renderCart();
    }
  });
}

cartToggle?.addEventListener('click', () => cartDrawer?.classList.toggle('open'));
cartClose?.addEventListener('click', () => cartDrawer?.classList.remove('open'));
renderCart();`;

const P2_JS_STEP6 = P2_JS_STEP5.replace(
  'let cart = [];',
  `const CART_STORAGE_KEY = 'vibe_market_cart';
let cart = [];
try {
  const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
  if (Array.isArray(saved)) cart = saved;
} catch {}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {}
}`
).replace(
  'function renderCart() {',
  'function renderCart() {\n  saveCart();'
) + `

const checkoutForm = document.querySelector('#checkout-form');
const orderStatus = document.querySelector('#order-status');

if (checkoutForm) {
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      if (orderStatus) orderStatus.textContent = 'Сначала добавьте товары в корзину.';
      return;
    }
    const data = Object.fromEntries(new FormData(checkoutForm));
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    cart = [];
    renderCart();
    checkoutForm.reset();
    if (orderStatus) {
      orderStatus.textContent = \`Заказ #\${orderNum} на \${formatRub(total)} оформлен для \${data.name || 'покупателя'}!\`;
    }
  });
}`;

export const WEB_PROJ2_LESSONS = [
  // Lesson 26 — Project 2 Step 1 (NEW BRANCH)
  {
    id: 'web-b3-p2-s1',
    moduleId: 'web-b3-proj2',
    num: 26,
    track: 'PROJECT',
    projectId: 'marketplace',
    projectTitle: 'Проект 2: «Сайт-маркетплейс»',
    projectStep: 1,
    projectTotalSteps: 6,
    projectFilename: 'vibe-marketplace',
    title: 'Проект 2 (Шаг 1/6): HTML-каркас маркетплейса',
    duration: '15 мин',
    xp: 95,
    level: 'Проект 2 · Шаг 1',
    summary: 'Старт новой ветки! Собираем HTML-структуру маркетплейса: шапка с поиском `#search-input` и кнопкой корзины `#cart-toggle`, фильтры категорий, сортировка `#sort-select`, контейнер каталога `#catalog` и панель корзины `#cart-drawer`.',
    theory: [
      {
        heading: 'Архитектура витрины маркетплейса',
        bullets: [
          '**Шапка `<header class="shop-header">`:** логотип, поиск `<input id="search-input" type="search">` и кнопка `#cart-toggle` со счётчиком `<span id="cart-count">0</span>`.',
          '**Тулбар `.toolbar`:** кнопки фильтров `.cat-btn[data-cat]` (`all`, `audio`, `peripherals`, `desk`) и выпадающий `<select id="sort-select">`.',
          '**Каталог `<div id="catalog">`:** здесь JS будет рендерить карточки (на Шаге 1 добавьте 1 демонстрационную карточку `.product-card`).',
          '**Корзина `<aside id="cart-drawer">`:** список `#cart-items`, сумма `#cart-total` и форма `#checkout-form`.',
        ],
      },
    ],
    keyTakeaways: [
      'Новая проектная ветка начинается с чистого листа — код из Проекта 1 сюда не переносится.',
    ],
    taskIntro:
      'Соберите HTML-каркас маркетплейса в `index.html`: шапка с `#search-input` и `#cart-toggle` (`#cart-count`), группа кнопок `.cat-btn[data-cat]` (от 3 шт.), `#sort-select`, контейнер `#catalog` (минимум 1 `.product-card`) и боковая корзина `#cart-drawer` с `#cart-items`, `#cart-total` и `#checkout-form`.',
    hints: [
      'Не забудьте `<p id="empty-state" hidden>` под `#catalog` — он пригодится на Шаге 4 при пустом поиске.',
    ],
    defaultTab: 'html',
    starterHtml: `<div class="shop-app">
  <!-- 1. <header class="shop-header">: логотип, #search-input, #cart-toggle с #cart-count -->

  <!-- 2. <section class="toolbar">: #category-filters (кнопки .cat-btn[data-cat]) и #sort-select -->

  <!-- 3. <main>: #catalog (1 тестовая .product-card с .sale-badge и .prod-foot) и #empty-state -->

  <!-- 4. <aside id="cart-drawer">: #cart-close, #cart-items, #cart-total, #checkout-form -->
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 14px; color: #0f172a; }`,
    starterJs: '',
    solutionHtml: P2_HTML_COMPLETE,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 14px; color: #0f172a; }`,
    solutionJs: '',
    checks: [
      { id: 'p2s1-1', label: 'В шапке есть поиск #search-input и кнопка корзины #cart-toggle с #cart-count', test: ({ doc }) => Boolean(doc.querySelector('header #search-input') && doc.querySelector('header #cart-toggle #cart-count')), hint: 'Поместите `#search-input` и `#cart-toggle` (с `<span id="cart-count">0</span>`) внутрь `<header>`.' },
      { id: 'p2s1-2', label: 'Есть минимум 3 кнопки категорий .cat-btn[data-cat] и список #sort-select', test: ({ doc }) => doc.querySelectorAll('.cat-btn[data-cat]').length >= 3 && Boolean(doc.querySelector('select#sort-select')), hint: 'Добавьте кнопки `.cat-btn[data-cat="..."]` и `<select id="sort-select">`.' },
      { id: 'p2s1-3', label: 'Есть контейнер #catalog с демо-карточкой .product-card', test: ({ doc }) => Boolean(doc.querySelector('#catalog .product-card')), hint: 'Добавьте `<div id="catalog">` с одной `.product-card` внутри.' },
      { id: 'p2s1-4', label: 'Есть панель корзины #cart-drawer с #cart-items, #cart-total и формой #checkout-form', test: ({ doc }) => Boolean(doc.querySelector('#cart-drawer #cart-items') && doc.querySelector('#cart-drawer #cart-total') && doc.querySelector('#cart-drawer form#checkout-form')), hint: 'Проверьте структуру `#cart-drawer`.' },
    ],
  },

  // Lesson 27 — Project 2 Step 2
  {
    id: 'web-b3-p2-s2',
    moduleId: 'web-b3-proj2',
    num: 27,
    track: 'PROJECT',
    projectId: 'marketplace',
    projectTitle: 'Проект 2: «Сайт-маркетплейс»',
    projectStep: 2,
    projectTotalSteps: 6,
    continuesFrom: 'web-b3-p2-s1',
    projectFilename: 'vibe-marketplace',
    title: 'Проект 2 (Шаг 2/6): CSS-сетка каталога и выдвижная корзина',
    duration: '15 мин',
    xp: 95,
    level: 'Проект 2 · Шаг 2',
    summary: 'Оформляем витрину из Шага 1: адаптивный CSS Grid (`auto-fit + minmax`), карточки с абсолютным бейджем `.sale-badge`, прижатой ценой/кнопкой и выдвижной панелью `.cart-drawer` (`position: fixed`).',
    theory: [
      {
        heading: 'Выдвижная панель корзины без магии',
        code: {
          lang: 'css',
          title: 'Выезд справа по классу .open',
          snippet: '.cart-drawer {\n  position: fixed; top: 0; right: 0; bottom: 0; width: 340px;\n  transform: translateX(105%);\n  transition: transform 0.22s ease;\n}\n.cart-drawer.open { transform: translateX(0); }',
        },
      },
    ],
    keyTakeaways: [
      '`position: fixed` + `transform: translateX(105%)` плавно прячет корзину за правый край экрана на 60 FPS.',
    ],
    taskIntro:
      'Стилизуйте маркетплейс в **style.css**: 1) `.shop-header` на Flexbox; 2) `.catalog-grid` на CSS Grid (`repeat(auto-fit, minmax(210px, 1fr))` + `gap`); 3) `.product-card` с `position: relative`, `display: flex`, `flex-direction: column`, `.sale-badge` (`position: absolute`) и `.prod-foot` (`margin-top: auto`); 4) `.cart-drawer` (`position: fixed`) с состоянием `.cart-drawer.open`.',
    hints: [
      'Убедитесь, что у `#catalog` стоит класс `catalog-grid` (или задайте Grid напрямую по `#catalog`).',
    ],
    defaultTab: 'css',
    starterHtml: P2_HTML_COMPLETE,
    starterCss: `/* Оформите .shop-header, .catalog-grid, .product-card, .sale-badge, .prod-foot и .cart-drawer */
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
`,
    starterJs: '',
    solutionHtml: P2_HTML_COMPLETE,
    solutionCss: P2_CSS_COMPLETE,
    solutionJs: '',
    checks: [
      { id: 'p2s2-1', label: 'Шапка .shop-header выстроена на Flexbox', type: 'computed', selector: '.shop-header', prop: 'display', equals: 'flex', hint: 'Добавьте `display: flex;` для `.shop-header`.' },
      { id: 'p2s2-2', label: 'Каталог #catalog оформлен адаптивным CSS Grid (auto-fit + minmax)', test: ({ doc, win, cleanCss }) => {
        const el = doc.querySelector('#catalog');
        return Boolean(el && win.getComputedStyle(el).display === 'grid' && /auto-(fit|fill)/i.test(cleanCss) && /minmax\(/i.test(cleanCss));
      }, hint: 'Задайте `display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px;`.' },
      { id: 'p2s2-3', label: 'Карточка .product-card имеет position: relative и flex column, а .sale-badge — position: absolute', test: ({ doc, win }) => {
        const c = doc.querySelector('.product-card');
        const b = doc.querySelector('.sale-badge');
        if (!c || !b) return false;
        const cs = win.getComputedStyle(c);
        return cs.position === 'relative' && cs.display === 'flex' && cs.flexDirection === 'column' && win.getComputedStyle(b).position === 'absolute';
      }, hint: 'Задайте `position: relative; display: flex; flex-direction: column;` на `.product-card` и `position: absolute;` на `.sale-badge`.' },
      { id: 'p2s2-4', label: 'Панель #cart-drawer зафиксирована (position: fixed) и имеет правило .open', test: ({ doc, win, cleanCss }) => {
        const dr = doc.querySelector('#cart-drawer');
        return Boolean(dr && win.getComputedStyle(dr).position === 'fixed' && /\.cart-drawer\.open\s*\{/i.test(cleanCss));
      }, hint: 'Добавьте `position: fixed;` на `.cart-drawer` и правило `.cart-drawer.open { transform: translateX(0); }`.' },
    ],
  },

  // Lesson 28 — Project 2 Step 3
  {
    id: 'web-b3-p2-s3',
    moduleId: 'web-b3-proj2',
    num: 28,
    track: 'PROJECT',
    projectId: 'marketplace',
    projectTitle: 'Проект 2: «Сайт-маркетплейс»',
    projectStep: 3,
    projectTotalSteps: 6,
    continuesFrom: 'web-b3-p2-s2',
    projectFilename: 'vibe-marketplace',
    title: 'Проект 2 (Шаг 3/6): JS — данные товаров и рендер каталога',
    duration: '14 мин',
    xp: 100,
    level: 'Проект 2 · Шаг 3',
    summary: 'Переводим каталог на данные! Создаём массив объектов `PRODUCTS` (минимум 6 товаров с категориями, ценами и рейтингом) и функцию `renderCatalog()`, которая динамически рисует карточки в `#catalog`.',
    theory: [
      {
        heading: 'Данные отдельно от разметки',
        paragraphs: [
          'Каждый товар — объект `{ id, title, category, price, rating, badge, icon }`. Функция `renderCatalog(list)` преобразует массив в HTML через `.map(...).join("")` и вставляет в `#catalog`. У каждой кнопки «В корзину» обязательно ставьте `data-add="${p.id}"`!'
        ],
      },
    ],
    keyTakeaways: [
      'Теперь добавить 50 новых товаров — это просто дописать объекты в массив `PRODUCTS`, не трогая HTML.',
    ],
    taskIntro:
      'В **script.js** создайте массив `PRODUCTS` (от 6 товаров разных категорий: `audio`, `peripherals`, `desk`) и функцию `renderCatalog(list)`, которая рендерит `.product-card` с кнопками `button[data-add="..."]` внутрь `#catalog`.',
    hints: [
      'Если передан пустой массив `[]`, очищайте `#catalog` и снимайте `hidden` с `#empty-state`.',
    ],
    defaultTab: 'js',
    starterHtml: P2_HTML_COMPLETE,
    starterCss: P2_CSS_COMPLETE,
    starterJs: `// Создайте массив PRODUCTS (6+ товаров) и функцию renderCatalog(list)
const catalogEl = document.querySelector('#catalog');
const emptyEl = document.querySelector('#empty-state');
`,
    solutionHtml: P2_HTML_COMPLETE,
    solutionCss: P2_CSS_COMPLETE,
    solutionJs: P2_JS_STEP3,
    checks: [
      { id: 'p2s3-1', label: 'В #catalog динамически отрендерено минимум 6 карточек .product-card', test: ({ doc }) => doc.querySelectorAll('#catalog .product-card').length >= 6, hint: 'Добавьте минимум 6 товаров в массив `PRODUCTS` и вызовите `renderCatalog(PRODUCTS)`.' },
      { id: 'p2s3-2', label: 'У каждой карточки есть кнопка с атрибутом data-add', test: ({ doc }) => doc.querySelectorAll('#catalog [data-add]').length >= 6, hint: 'Добавьте `<button data-add="${p.id}">В корзину</button>` в шаблон карточки.' },
      { id: 'p2s3-3', label: 'Используется метод .map() и функция renderCatalog', test: ({ cleanJs }) => /\.map\s*\(/.test(cleanJs) && /renderCatalog/.test(cleanJs), hint: 'Напишите функцию `renderCatalog(list)` с `.map()`.' },
    ],
  },

  // Lesson 29 — Project 2 Step 4
  {
    id: 'web-b3-p2-s4',
    moduleId: 'web-b3-proj2',
    num: 29,
    track: 'PROJECT',
    projectId: 'marketplace',
    projectTitle: 'Проект 2: «Сайт-маркетплейс»',
    projectStep: 4,
    projectTotalSteps: 6,
    continuesFrom: 'web-b3-p2-s3',
    projectFilename: 'vibe-marketplace',
    title: 'Проект 2 (Шаг 4/6): JS — живой поиск, фильтры и сортировка',
    duration: '16 мин',
    xp: 110,
    level: 'Проект 2 · Шаг 4',
    summary: 'Подключаем три фильтра, работающих совместно: живой поиск (`input`), выбор категории (`.cat-btn`) и сортировку (`#sort-select`: по рейтингу, цене ↑ и цене ↓), плюс сообщение `#empty-state`, если ничего не найдено.',
    theory: [
      {
        heading: 'Единый источник фильтрации',
        paragraphs: [
          'Храните 3 переменные состояния: `activeCategory`, `searchQuery`, `sortBy`. Любое изменение вызывает одну функцию `updateCatalogView()`, которая фильтрует `PRODUCTS`, сортирует копию `[...filtered].sort(...)` и передаёт результат в `renderCatalog()`.'
        ],
      },
    ],
    keyTakeaways: [
      'Единая функция `getVisibleProducts()` гарантирует, что поиск, категория и сортировка всегда работают вместе без конфликтов.',
    ],
    taskIntro:
      'Дополните **script.js**: 1) поиск по `#search-input` (`input`) фильтрует каталог по названию и показывает `#empty-state`, если совпадений 0; 2) клик по `.cat-btn[data-cat]` фильтрует по категории и переставляет класс `active`; 3) выбор в `#sort-select` (`change`) сортирует по `price-asc`, `price-desc` или `popular`.',
    hints: [
      'Не мутируйте `PRODUCTS` напрямую: делайте `[...filtered].sort(...)`.',
    ],
    defaultTab: 'js',
    starterHtml: P2_HTML_COMPLETE,
    starterCss: P2_CSS_COMPLETE,
    starterJs: `${P2_JS_STEP3}

// Добавьте живой поиск (#search-input), фильтры (#category-filters) и сортировку (#sort-select)
`,
    solutionHtml: P2_HTML_COMPLETE,
    solutionCss: P2_CSS_COMPLETE,
    solutionJs: P2_JS_STEP4,
    checks: [
      { id: 'p2s4-1', label: 'Живой поиск #search-input фильтрует карточки и показывает #empty-state при 0 совпадений', test: ({ doc, win }) => {
        const inp = doc.querySelector('#search-input');
        const empty = doc.querySelector('#empty-state');
        if (!inp) return false;
        inp.value = 'несуществующий_товар_xyz';
        inp.dispatchEvent(new win.Event('input', { bubbles: true }));
        const zeroCards = doc.querySelectorAll('#catalog .product-card').length === 0;
        const emptyShown = empty ? !empty.hidden : true;
        inp.value = '';
        inp.dispatchEvent(new win.Event('input', { bubbles: true }));
        return zeroCards && emptyShown && doc.querySelectorAll('#catalog .product-card').length >= 6;
      }, hint: 'По событию `input` на `#search-input` фильтруйте `PRODUCTS` и переключайте `emptyEl.hidden`.' },
      { id: 'p2s4-2', label: 'Клик по кнопке категории .cat-btn[data-cat="audio"] оставляет только нужную категорию', test: ({ doc }) => {
        const audioBtn = doc.querySelector('.cat-btn[data-cat="audio"]');
        const allBtn = doc.querySelector('.cat-btn[data-cat="all"]');
        if (!audioBtn) return false;
        const totalBefore = doc.querySelectorAll('#catalog .product-card').length;
        audioBtn.click();
        const afterAudio = doc.querySelectorAll('#catalog .product-card').length;
        const isActive = audioBtn.classList.contains('active');
        allBtn?.click();
        return afterAudio > 0 && afterAudio < totalBefore && isActive;
      }, hint: 'Фильтруйте `p.category === activeCategory` и переключайте `.active` на `.cat-btn`.' },
      { id: 'p2s4-3', label: 'Сортировка #sort-select (price-asc / price-desc) реально меняет порядок карточек', test: ({ doc, win }) => {
        const sel = doc.querySelector('#sort-select');
        if (!sel) return false;
        sel.value = 'price-asc';
        sel.dispatchEvent(new win.Event('change', { bubbles: true }));
        const firstAsc = doc.querySelector('#catalog .prod-title')?.textContent;
        sel.value = 'price-desc';
        sel.dispatchEvent(new win.Event('change', { bubbles: true }));
        const firstDesc = doc.querySelector('#catalog .prod-title')?.textContent;
        return Boolean(firstAsc && firstDesc && firstAsc !== firstDesc);
      }, hint: 'Обработайте событие `change` на `#sort-select` и отсортируйте массив по `price`.' },
    ],
  },

  // Lesson 30 — Project 2 Step 5
  {
    id: 'web-b3-p2-s5',
    moduleId: 'web-b3-proj2',
    num: 30,
    track: 'PROJECT',
    projectId: 'marketplace',
    projectTitle: 'Проект 2: «Сайт-маркетплейс»',
    projectStep: 5,
    projectTotalSteps: 6,
    continuesFrom: 'web-b3-p2-s4',
    projectFilename: 'vibe-marketplace',
    title: 'Проект 2 (Шаг 5/6): JS — корзина, +/-, удаление и итог',
    duration: '16 мин',
    xp: 115,
    level: 'Проект 2 · Шаг 5',
    summary: 'Подключаем живую корзину! Делегирование кликов на `#catalog` добавляет товары, в выдвижной панели `#cart-drawer` работают кнопки `+`, `−` и удаления, а `#cart-count` и `#cart-total` пересчитываются автоматически.',
    theory: [
      {
        heading: 'Логика корзины на массиве `cart`',
        bullets: [
          'Каждый элемент корзины: `{ id, title, price, qty }`. Если товар уже есть — увеличиваем `qty += 1`, иначе пушим новый.',
          'Счётчик: `cart.reduce((s, i) => s + i.qty, 0)`. Сумма: `cart.reduce((s, i) => s + i.price * i.qty, 0)`.',
          'Клик по `#cart-toggle` переключает класс `open` на `#cart-drawer`, а `#cart-close` — закрывает панель.',
        ],
      },
    ],
    keyTakeaways: [
      'Делегирование на `#catalog` и `#cart-items` работает даже после сотен фильтраций и перерисовок!',
    ],
    taskIntro:
      'В **script.js** реализуйте корзину: 1) клик по `[data-add]` в `#catalog` добавляет товар в массив `cart`, обновляет `#cart-count`, `#cart-total` и рендерит строки в `#cart-items`; 2) в строках корзины сделайте кнопки `[data-inc]`, `[data-dec]` и `[data-del]`; 3) кнопка `#cart-toggle` открывает/закрывает `#cart-drawer` классом `open`.',
    hints: [
      'По клику на `[data-dec]` уменьшайте `qty -= 1`; если `qty <= 0`, удаляйте товар из массива `cart`.',
    ],
    defaultTab: 'js',
    starterHtml: P2_HTML_COMPLETE,
    starterCss: P2_CSS_COMPLETE,
    starterJs: `${P2_JS_STEP4}

// Реализуйте корзину: массив cart, addToCart, renderCart, +/-/удаление и открытие #cart-drawer
`,
    solutionHtml: P2_HTML_COMPLETE,
    solutionCss: P2_CSS_COMPLETE,
    solutionJs: P2_JS_STEP5,
    checks: [
      { id: 'p2s5-1', label: 'Клик по [data-add] увеличивает #cart-count и пересчитывает #cart-total', test: ({ doc }) => {
        const addBtn = doc.querySelector('#catalog [data-add]');
        const cnt = doc.querySelector('#cart-count');
        const tot = doc.querySelector('#cart-total');
        if (!addBtn || !cnt || !tot) return false;
        addBtn.click(); addBtn.click();
        return cnt.textContent.trim() === '2' && !/^0\b/.test(tot.textContent.trim());
      }, hint: 'Повесьте делегированный `click` на `#catalog` для `[data-add]` и обновляйте `#cart-count` и `#cart-total`.' },
      { id: 'p2s5-2', label: 'В #cart-items работают кнопки + ([data-inc]) и − ([data-dec]) / удаление ([data-del])', test: ({ doc }) => {
        const inc = doc.querySelector('#cart-items [data-inc]');
        const dec = doc.querySelector('#cart-items [data-dec]');
        const cnt = doc.querySelector('#cart-count');
        if (!inc || !dec || !cnt) return false;
        const c0 = Number(cnt.textContent.trim());
        inc.click();
        const c1 = Number(cnt.textContent.trim());
        doc.querySelector('#cart-items [data-dec]')?.click();
        const c2 = Number(cnt.textContent.trim());
        return c1 === c0 + 1 && c2 === c0;
      }, hint: 'Добавьте кнопки `[data-inc]`, `[data-dec]` и `[data-del]` в шаблон строки корзины и делегирование на `#cart-items`.' },
      { id: 'p2s5-3', label: 'Кнопка #cart-toggle открывает панель #cart-drawer (класс .open)', test: ({ doc }) => {
        const t = doc.querySelector('#cart-toggle');
        const d = doc.querySelector('#cart-drawer');
        if (!t || !d) return false;
        t.click();
        return d.classList.contains('open');
      }, hint: 'Добавьте `cartToggle.addEventListener("click", () => cartDrawer.classList.toggle("open"))`.' },
    ],
  },

  // Lesson 31 — Project 2 Step 6 (FINAL)
  {
    id: 'web-b3-p2-s6',
    moduleId: 'web-b3-proj2',
    num: 31,
    track: 'PROJECT',
    projectId: 'marketplace',
    projectTitle: 'Проект 2: «Сайт-маркетплейс»',
    projectStep: 6,
    projectTotalSteps: 6,
    continuesFrom: 'web-b3-p2-s5',
    isProjectFinal: true,
    projectFilename: 'vibe-marketplace',
    title: 'Проект 2 (Финал 6/6): Сохранение корзины, заказ и экспорт',
    duration: '15 мин',
    xp: 160,
    level: 'Проект 2 · Финал',
    summary: 'Доводим маркетплейс до продакшн-состояния: сохраняем корзину в `localStorage` через JSON, обрабатываем форму оформления заказа `#checkout-form` с подтверждением и очисткой корзины — и экспортируем готовый сайт!',
    theory: [
      {
        heading: 'Завершение цикла покупки',
        bullets: [
          'При каждом изменении `cart` сохраняйте его через `localStorage.setItem("vibe_market_cart", JSON.stringify(cart))`.',
          'При старте читайте `localStorage.getItem(...)` внутри `try / catch` и сразу вызывайте `renderCart()`.',
          'В `submit` формы `#checkout-form`: если корзина пуста — предупредите в `#order-status`; иначе сгенерируйте номер заказа, очистите `cart = []`, обновите UI и сбросьте форму.',
        ],
      },
    ],
    keyTakeaways: [
      'Проект 2 («Сайт-маркетплейс») полностью готов! Скачайте его кнопкой **«Скачать .html»** или **«В папку»** в шапке урока.',
    ],
    taskIntro:
      'Завершите **script.js** маркетплейса: 1) сохраняйте и восстанавливайте `cart` в `localStorage` через `JSON.stringify` / `JSON.parse`; 2) обработайте `submit` формы `#checkout-form` — при непустой корзине выводите подтверждение с номером заказа в `#order-status`, очищайте корзину (`#cart-count` → `0`) и сбрасывайте форму.',
    hints: [
      'Не забудьте `e.preventDefault()` в обработчике `#checkout-form`.',
    ],
    defaultTab: 'js',
    starterHtml: P2_HTML_COMPLETE,
    starterCss: P2_CSS_COMPLETE,
    starterJs: `${P2_JS_STEP5}

// 1. Добавьте сохранение и загрузку cart через localStorage + JSON
// 2. Добавьте обработчик submit для #checkout-form (подтверждение в #order-status + очистка корзины)
`,
    solutionHtml: P2_HTML_COMPLETE,
    solutionCss: P2_CSS_COMPLETE,
    solutionJs: P2_JS_STEP6,
    checks: [
      { id: 'p2s6-1', label: 'Корзина сохраняется в localStorage через JSON.stringify / JSON.parse', test: ({ doc, win, cleanJs }) => {
        const addBtn = doc.querySelector('#catalog [data-add]');
        if (!addBtn) return false;
        addBtn.click();
        let stored = false;
        for (let i = 0; i < win.localStorage.length; i++) {
          const v = win.localStorage.getItem(win.localStorage.key(i)) || '';
          if (v.includes('[') && v.includes('"qty"')) stored = true;
        }
        return /JSON\.stringify/.test(cleanJs) && /JSON\.parse/.test(cleanJs) && stored;
      }, hint: 'Вызывайте `localStorage.setItem("vibe_market_cart", JSON.stringify(cart))` внутри `renderCart()`.' },
      { id: 'p2s6-2', label: 'Оформление #checkout-form выводит подтверждение в #order-status и очищает корзину', test: ({ doc, win }) => {
        const addBtn = doc.querySelector('#catalog [data-add]');
        const form = doc.querySelector('#checkout-form');
        const nameEl = form?.querySelector('[name="name"]');
        const mailEl = form?.querySelector('[name="email"]');
        const statusEl = doc.querySelector('#order-status');
        const cntEl = doc.querySelector('#cart-count');
        if (!addBtn || !form || !nameEl || !mailEl || !statusEl || !cntEl) return false;
        if (cntEl.textContent.trim() === '0') addBtn.click();
        nameEl.value = 'Иван';
        mailEl.value = 'ivan@example.com';
        form.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        return cntEl.textContent.trim() === '0' && statusEl.textContent.trim().length >= 8;
      }, hint: 'После отправки очистите `cart = []`, вызовите `renderCart()`, `checkoutForm.reset()` и запишите текст в `#order-status`.' },
    ],
  },
];

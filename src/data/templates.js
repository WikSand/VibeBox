export const PLAYGROUND_TEMPLATES = [
  {
    id: 'profile-card',
    name: 'Карточка профиля',
    html: `<article class="profile">
  <div class="cover"></div>
  <div class="avatar">АК</div>
  <h1>Алиса Ковалёва</h1>
  <p class="role">Frontend-разработчик · HTML &amp; CSS</p>
  <p class="bio">Создаю быстрые, доступные и адаптивные интерфейсы по стандартам MDN Web Docs.</p>
  <div class="stats">
    <div><strong>30</strong><span>Уроков</span></div>
    <div><strong>14</strong><span>Проектов</span></div>
    <div><strong>98%</strong><span>A11y</span></div>
  </div>
  <a class="btn" href="#contact">Написать сообщение</a>
</article>`,
    css: `* { box-sizing: border-box; }
body {
  min-height: 92vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  font-family: system-ui, sans-serif;
}
.profile {
  width: 340px;
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  text-align: center;
  padding-bottom: 24px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.1);
}
.cover {
  height: 92px;
  background: linear-gradient(135deg, #0f172a, #0284c7, #38bdf8);
}
.avatar {
  width: 76px;
  height: 76px;
  margin: -38px auto 12px;
  border-radius: 50%;
  background: #f97316;
  color: #fff;
  font-size: 24px;
  font-weight: 800;
  border: 4px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
h1 { margin: 0; font-size: 21px; color: #0f172a; }
.role { margin: 4px 0 12px; font-size: 13px; color: #0284c7; font-weight: 600; }
.bio { margin: 0 24px 18px; font-size: 13.5px; color: #475569; line-height: 1.55; }
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 0 20px 20px;
  padding: 12px 0;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
}
.stats strong { display: block; font-size: 18px; color: #0f172a; }
.stats span { font-size: 11px; color: #64748b; }
.btn {
  display: inline-block;
  padding: 10px 24px;
  border-radius: 10px;
  background: #0f172a;
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  transition: transform 0.2s, background 0.2s;
}
.btn:hover { background: #0284c7; transform: translateY(-2px); }`,
  },
  {
    id: 'blank',
    name: 'Пустой проект',
    html: `<h1>Привет, MarkupLab!</h1>
<p>Экспериментируйте с HTML5 и CSS3 свободно.</p>`,
    css: `body {
  font-family: system-ui, sans-serif;
  padding: 24px;
  color: #0f172a;
}`,
  },
  {
    id: 'pricing',
    name: 'Тарифная сетка (Grid)',
    html: `<section class="pricing">
  <article class="plan">
    <h2>Старт</h2>
    <div class="price">0 ₽<span>/мес</span></div>
    <ul>
      <li>✓ Все 30 уроков</li>
      <li>✓ Локальный анализатор</li>
      <li>✓ Песочница HTML/CSS</li>
    </ul>
    <button>Выбрать</button>
  </article>
  <article class="plan featured">
    <span class="badge">Популярный</span>
    <h2>Профи</h2>
    <div class="price">490 ₽<span>/мес</span></div>
    <ul>
      <li>✓ Всё из тарифа Старт</li>
      <li>✓ Облачный Gemini AI</li>
      <li>✓ Генератор задач</li>
    </ul>
    <button>Начать</button>
  </article>
</section>`,
    css: `.pricing {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  max-width: 600px;
  margin: 24px auto;
}
.plan {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid #cbd5e1;
  background: #fff;
}
.plan.featured {
  background: #0f172a;
  color: #f8fafc;
  border-color: #0284c7;
  box-shadow: 0 18px 36px rgba(2, 132, 199, 0.2);
}
.badge {
  position: absolute;
  top: -11px;
  right: 18px;
  background: #f97316;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
}
.price { font-size: 32px; font-weight: 800; margin: 8px 0 16px; }
.price span { font-size: 14px; opacity: 0.7; font-weight: 400; }
ul { list-style: none; padding: 0; margin: 0 0 20px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
button {
  margin-top: auto;
  padding: 10px;
  border-radius: 10px;
  border: 0;
  background: #0284c7;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}`,
  },
  {
    id: 'navbar-flex',
    name: 'Навигация (Flexbox)',
    html: `<header class="nav">
  <a class="logo" href="#">Markup<span>Lab</span></a>
  <nav class="links">
    <a href="#">Документация</a>
    <a href="#">Примеры</a>
    <a href="#">Блог</a>
  </nav>
  <a class="cta" href="#">Войти</a>
</header>`,
    css: `.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 14px 22px;
  background: #0f172a;
  border-radius: 14px;
}
.logo { color: #fff; font-weight: 800; font-size: 19px; text-decoration: none; }
.logo span { color: #f97316; }
.links { display: flex; gap: 18px; }
.links a { color: #cbd5e1; text-decoration: none; font-size: 14px; font-weight: 500; transition: color 0.2s; }
.links a:hover { color: #38bdf8; }
.cta {
  padding: 8px 16px;
  border-radius: 8px;
  background: #38bdf8;
  color: #0f172a;
  font-weight: 700;
  font-size: 13px;
  text-decoration: none;
}`,
  },
  {
    id: 'css-animation',
    name: 'CSS-анимация (Keyframes)',
    html: `<div class="wrap">
  <div class="orbit">
    <div class="planet"></div>
  </div>
  <p>Чистый CSS3 без JavaScript</p>
</div>`,
    css: `.wrap {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  background: #0f172a;
  color: #e2e8f0;
  border-radius: 16px;
}
.orbit {
  width: 120px;
  height: 120px;
  border: 2px dashed rgba(56, 189, 248, 0.4);
  border-radius: 50%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: rotate 4s linear infinite;
}
.orbit::before {
  content: "";
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #fde047, #f97316);
  box-shadow: 0 0 28px rgba(249, 115, 22, 0.7);
}
.planet {
  position: absolute;
  top: -8px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #38bdf8;
  box-shadow: 0 0 12px #38bdf8;
}
@keyframes rotate {
  to { transform: rotate(360deg); }
}`,
  },
];

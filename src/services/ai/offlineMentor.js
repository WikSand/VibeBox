import { REFERENCE_ITEMS } from '../../data/reference';
import { lintHtmlCss } from '../validator';

/**
 * Smart offline HTML/CSS Tutor engine — works immediately with zero API key!
 * Inspects real user HTML/CSS code, failed automated checks, lesson context,
 * and searches the built-in MDN & W3Schools encyclopedia.
 */
export function runOfflineMentor(userText, context = {}) {
  const q = (userText || '').trim().toLowerCase();
  const { html = '', css = '', lesson = null, checkResults = [] } = context;
  const failedChecks = checkResults.filter((c) => !c.passed);
  const passedChecks = checkResults.filter((c) => c.passed);

  // 1. Check code / review request
  if (/провер|ошибк|ревью|review|баг|почему не|анализ/.test(q)) {
    const issues = lintHtmlCss(html, css);
    const parts = ['### 🔍 Разбор твоего кода (локальный анализатор)\n'];

    if (checkResults.length > 0) {
      parts.push(`**Автопроверка урока:** выполнено **${passedChecks.length} из ${checkResults.length}**.\n`);
      if (failedChecks.length === 0) {
        parts.push('✅ Все задания урока успешно пройдены! Отличная работа.\n');
      } else {
        parts.push('**Что ещё осталось выполнить:**');
        failedChecks.forEach((c, idx) => {
          parts.push(`${idx + 1}. ❌ **${c.label}**${c.hint ? `\n   - *Подсказка:* ${c.hint}` : ''}`);
        });
        parts.push('');
      }
    }

    if (issues.length > 0) {
      parts.push('**Найденные замечания по синтаксису и стандартам MDN/W3Schools:**');
      issues.forEach((iss) => {
        const icon = iss.type === 'error' ? '🔴' : iss.type === 'a11y' ? '♿' : '🟡';
        parts.push(`- ${icon} **[${iss.lang}]** ${iss.msg}`);
      });
    } else {
      parts.push('🟢 Грубых синтаксических ошибок (незакрытых тегов, скобок CSS, пропущенных `alt` или дублей `id`) не найдено.');
    }

    parts.push('\n> 💡 *Для глубокого ИИ-ревью стиля, архитектуры и ответов на любые вопросы подключите бесплатный ключ **Google Gemini** в настройках (кнопка ⚙️ сверху).*');
    return parts.join('\n');
  }

  // 2. Hint request
  if (/подсказ|помоги|застрял|не понимаю как|hint/.test(q)) {
    const parts = ['### 💡 Подсказка по текущей задаче\n'];
    if (failedChecks.length > 0) {
      const next = failedChecks[0];
      parts.push(`Сосредоточься сначала на пункте: **«${next.label}»**.`);
      if (next.hint) {
        parts.push(`\n${next.hint}`);
      }
      if (lesson?.hints?.length) {
        parts.push(`\n**Общие подсказки урока:**`);
        lesson.hints.forEach((h, i) => parts.push(`${i + 1}. ${h}`));
      }
    } else if (lesson?.hints?.length) {
      parts.push('Вот ключевые ориентиры для этого урока:');
      lesson.hints.forEach((h, i) => parts.push(`${i + 1}. ${h}`));
    } else {
      parts.push('Нажми кнопку **«Проверить код»**, чтобы увидеть, какой именно шаг не проходит, а затем попробуй снова попросить подсказку!');
    }
    return parts.join('\n');
  }

  // 3. Explain current topic simply
  if (/объясн|прощ|аналог|тему|суть/.test(q) && lesson && !/<[a-z]+>/.test(q)) {
    const parts = [`### 📖 Тема «${lesson.title}» простыми словами\n`];
    parts.push(lesson.summary || '');
    if (lesson.keyTakeaways?.length) {
      parts.push('\n**Главное, что нужно запомнить:**');
      lesson.keyTakeaways.forEach((k) => parts.push(`- ${k}`));
    }
    if (lesson.sources?.length) {
      parts.push('\n**Официальные источники для углубления:**');
      lesson.sources.forEach((s) => parts.push(`- ${s.provider}: ${s.title}`));
    }
    parts.push('\n> ✨ *С подключённым Google Gemini я смогу объяснить эту тему на любых примерах (игры, кулинария, архитектура) и ответить на уточняющие вопросы.*');
    return parts.join('\n');
  }

  // 4. Generate extra mini-task
  if (/задач|практик|упражн|челлендж|challenge|дрилл/.test(q)) {
    const bonus = lesson?.bonusChallenge;
    if (bonus) {
      return `### 🎯 Дополнительная мини-задача\n\n${bonus}\n\nПопробуй реализовать это прямо в редакторе (или открой вкладку **«Тренажёр»** — там ещё 14 практических задач и тренажёр CSS-селекторов!).\n\n> ☁️ *С ключом Google Gemini в разделе «Тренажёр» работает бесконечный ИИ-генератор уникальных задач любой сложности.*`;
    }
    return `### 🎯 Идея для практики прямо сейчас\n\nПопробуй сверстать **карточку курса**:\n- Семантический контейнер \`<article class="card">\`\n- Бейдж уровня, заголовок \`<h2>\`, короткое описание \`<p>\`\n- Список из 3 преимуществ \`<ul>\`\n- Кнопка действия \`<a href="#" class="btn">\` с плавным \`:hover\` эффектом (\`transition\`)\n- Стили: \`padding\`, \`border-radius\`, мягкая тень \`box-shadow\` и \`display: flex\` для выравнивания.\n\nЗагляни также во вкладку **«Тренажёр»** для задач с автопроверкой!`;
  }

  // 5. Search the built-in MDN & W3Schools encyclopedia for mentioned tags/properties
  const cleanedTokens = q
    .replace(/[<>`"'?,!.;()]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const stopWords = new Set(['что', 'такое', 'как', 'работает', 'тег', 'свойство', 'css', 'html', 'для', 'чего', 'нужен', 'нужно', 'мне', 'расскажи', 'про', 'чем', 'отличается', 'или', 'это', 'где', 'почему', 'привет', 'покажи', 'пример']);
  const keywords = cleanedTokens.filter((t) => !stopWords.has(t));

  if (keywords.length > 0) {
    const scored = REFERENCE_ITEMS.map((item) => {
      const hayName = item.name.toLowerCase().replace(/[<>:()]/g, '');
      const hayDesc = `${item.title} ${item.desc} ${item.category}`.toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (hayName === kw) score += 10;
        else if (hayName.includes(kw)) score += 5;
        else if (hayDesc.includes(kw)) score += 2;
      }
      return { item, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length > 0) {
      const blocks = ['### 📚 Найдено в базе знаний (MDN & W3Schools)\n'];
      scored.forEach(({ item }) => {
        blocks.push(`**\`${item.name}\`** — *${item.title}* (${item.lang})`);
        blocks.push(`${item.desc}`);
        if (item.example) {
          blocks.push(`\`\`\`${item.lang === 'CSS' ? 'css' : 'html'}\n${item.example}\n\`\`\``);
        }
        blocks.push(`*Источник:* MDN & W3Schools\n`);
      });
      blocks.push('> ☁️ *Для свободного диалога и нестандартных вопросов подключите Google Gemini API в настройках.*');
      return blocks.join('\n');
    }
  }

  // 6. Difference questions (div vs span, class vs id, flex vs grid, em vs rem, padding vs margin)
  if (/padding/.test(q) && /margin/.test(q)) {
    return `### ⚖️ \`padding\` vs \`margin\` (по MDN Box Model)\n\n- **\`padding\`** — **внутренний** отступ между контентом и рамкой (\`border\`). На него распространяется фон элемента (\`background\`).\n- **\`margin\`** — **внешний** отступ вокруг рамки, отодвигающий соседние элементы. Всегда прозрачный. Вертикальные \`margin\` у соседних блоков могут **схлопываться** (margin collapse).\n\n\`\`\`css\n.box {\n  padding: 16px; /* воздух внутри карточки */\n  margin: 24px;  /* дистанция до других карточек */\n}\n\`\`\``;
  }

  if (/em/.test(q) && /rem/.test(q)) {
    return `### ⚖️ \`em\` vs \`rem\`\n\n- **\`rem\`** (*root em*) всегда зависит от \`font-size\` корневого \`<html>\` (по умолчанию \`16px\`, значит \`1.5rem = 24px\`). Не накапливается при вложенности!\n- **\`em\`** зависит от \`font-size\` родителя (для \`font-size\`) или самого элемента (для \`padding\`/\`margin\`). Удобен для масштабируемых отступов кнопок.`;
  }

  // 7. Greeting / generic help
  return `Привет! Сейчас я работаю в **офлайн-режиме локального наставника** (без ключа API).\n\n**Что я уже умею прямо сейчас:**\n- 🔍 **«Проверить мой код»** — найду синтаксические ошибки HTML/CSS, проблемы доступности и покажу, какие тесты не пройдены.\n- 💡 **«Дай подсказку»** — подскажу следующий шаг по текущему уроку.\n- 📖 **«Объясни тему проще»** — кратко разберу суть урока.\n- 📚 **Поиск по справочнику** — спроси про любой тег или свойство (например: *«flexbox»*, *«grid»*, *«border-radius»*, *«position»*, *«table»*, *«form»*).\n\n**Хочешь полноценный ИИ?** Нажми **«Подключить Gemini»** вверху панели и вставь бесплатный API-ключ из Google AI Studio (\`aistudio.google.com/apikey\`).`;
}


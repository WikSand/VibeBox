import { useEffect, useState, useMemo, useRef } from 'react';
import { Check, Copy, ExternalLink, Play, Search } from 'lucide-react';
import { REFERENCE_ITEMS } from '@/content/reference';
import { InlineMd } from '@/shared/RichText';
import { openSafeExternalUrl } from '@/services/safeUrl';

interface ReferenceViewProps {
  onOpenInPlayground: (snippet: { name: string; html: string; css: string }) => void;
}

export default function ReferenceView({ onOpenInPlayground }: ReferenceViewProps) {
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<'ALL' | 'HTML' | 'CSS'>('ALL');
  const [cat, setCat] = useState('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    []
  );

  const categories = useMemo(() => {
    const set = new Set(
      REFERENCE_ITEMS.filter((i) => lang === 'ALL' || i.lang === lang).map((i) => i.category)
    );
    return ['ALL', ...Array.from(set)];
  }, [lang]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCE_ITEMS.filter((item) => {
      if (lang !== 'ALL' && item.lang !== lang) return false;
      if (cat !== 'ALL' && item.category !== cat) return false;
      if (q) {
        return `${item.name} ${item.title} ${item.desc} ${item.category}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [query, lang, cat]);

  const handleCopy = (name: string, code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(name);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="ref-shell">
      <div className="ref-header">
        <div>
          <h1>Справочник HTML5 и CSS3</h1>
          <p>
            Быстрая шпаргалка ({REFERENCE_ITEMS.length} ключевых тегов, селекторов и свойств) со
            ссылками на оригинальные статьи <strong>MDN Web Docs</strong> и{' '}
            <strong>W3Schools</strong>.
          </p>
        </div>
        <div className="ref-controls">
          <div className="search-box lg">
            <Search size={15} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти тег, свойство, например: flex, grid, form, margin…"
            />
          </div>
          <div className="filter-pills">
            {(['ALL', 'HTML', 'CSS'] as const).map((l) => (
              <button
                key={l}
                type="button"
                className={`pill-btn ${lang === l ? 'active' : ''}`}
                onClick={() => {
                  setLang(l);
                  setCat('ALL');
                }}
              >
                {l === 'ALL' ? 'Все' : l}
              </button>
            ))}
          </div>
        </div>
        <div className="ref-cats">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`cat-chip ${cat === c ? 'active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c === 'ALL' ? 'Все категории' : c}
            </button>
          ))}
        </div>
      </div>

      <div className="ref-grid">
        {items.map((item) => (
          <article key={`${item.lang}-${item.name}`} className="ref-card">
            <div className="ref-card-top">
              <code className={`ref-name ${item.lang.toLowerCase()}`}>{item.name}</code>
              <span className="ref-cat">{item.category}</span>
            </div>
            <h3>{item.title}</h3>
            <p className="ref-desc">
              <InlineMd text={item.desc} />
            </p>
            <div className="ref-code">
              <pre>
                <code>{item.example}</code>
              </pre>
              <button
                type="button"
                className="icon-btn-sm ref-copy"
                onClick={() => handleCopy(item.name, item.example)}
                title="Копировать пример"
              >
                {copiedId === item.name ? <Check size={12} /> : <Copy size={12} />}
              </button>
            </div>
            <div className="ref-links">
              <button
                type="button"
                className="source-chip mdn sm"
                onClick={() => openSafeExternalUrl(item.mdn)}
              >
                MDN <ExternalLink size={10} />
              </button>
              <button
                type="button"
                className="source-chip w3schools sm"
                onClick={() => openSafeExternalUrl(item.w3)}
              >
                W3Schools <ExternalLink size={10} />
              </button>
              <button
                type="button"
                className="btn-try ml-auto"
                onClick={() =>
                  onOpenInPlayground({
                    name: `Пример: ${item.name}`,
                    html:
                      item.lang === 'HTML'
                        ? item.example
                        : `<div class="demo">\n  <h2>Пример: ${item.name}</h2>\n  <p>Поэкспериментируйте со стилем в style.css!</p>\n</div>`,
                    css:
                      item.lang === 'CSS'
                        ? item.example
                        : `body { font-family: system-ui, sans-serif; padding: 20px; }`,
                  })
                }
              >
                <Play size={10} /> Попробовать
              </button>
            </div>
          </article>
        ))}
      </div>

      {items.length === 0 && (
        <div className="empty-hint lg">По запросу «{query}» ничего не найдено.</div>
      )}
    </div>
  );
}

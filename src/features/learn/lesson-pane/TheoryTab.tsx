import { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  ExternalLink,
  HelpCircle,
  Info,
  Layers,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import { InlineMd, MarkdownBlock } from '@/shared/RichText';
import TheoryWidget from '@/shared/TheoryWidgets';
import { openSafeExternalUrl } from '@/services/safeUrl';
import type { CourseMode, Lesson } from '@/types';
import type { LessonTabId } from '@/stores';
import TheoryTable from './TheoryTable';

interface ConceptUsage {
  lang?: string;
  code: string;
  tryHtml?: string;
  tryCss?: string;
  note?: string;
}

interface ConceptData {
  name: string;
  subtitle?: string;
  tag?: string;
  what?: string;
  syntax?: string;
  where?: string[];
  usage?: ConceptUsage;
  caution?: string;
}

interface SnippetData {
  lang?: string;
  title?: string;
  snippet: string;
  tryHtml?: string;
  tryCss?: string;
}

function ConceptDossierCard({
  concept,
  onTrySnippet,
}: {
  concept: ConceptData;
  onTrySnippet?: (html: string, css: string) => void;
}) {
  const [copiedSyntax, setCopiedSyntax] = useState(false);
  const [copiedUsage, setCopiedUsage] = useState(false);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
    },
    []
  );

  const copyText = (txt: string, setFlag: (v: boolean) => void) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setFlag(true);
    const t = setTimeout(() => setFlag(false), 1400);
    timersRef.current.push(t);
  };

  const tagKey = String(concept.tag || '').toLowerCase();

  return (
    <div className="concept-card">
      <div className="concept-head">
        <div className="concept-head-main">
          <code className={`concept-name ${tagKey}`}>{concept.name}</code>
          {concept.subtitle && <span className="concept-sub">{concept.subtitle}</span>}
        </div>
        {concept.tag && <span className={`concept-tag ${tagKey}`}>{concept.tag}</span>}
      </div>

      <div className="concept-grid">
        {concept.what && (
          <div className="concept-row">
            <div className="concept-label">Что это и для чего</div>
            <div className="concept-val">
              <InlineMd text={concept.what} />
            </div>
          </div>
        )}

        {concept.syntax && (
          <div className="concept-row">
            <div className="concept-label">Синтаксис</div>
            <div className="concept-val">
              <div className="concept-code-wrap">
                <pre>
                  <code>{concept.syntax}</code>
                </pre>
                <button
                  type="button"
                  className="icon-btn-sm concept-copy-btn"
                  onClick={() => copyText(concept.syntax!, setCopiedSyntax)}
                  title="Скопировать синтаксис"
                >
                  {copiedSyntax ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          </div>
        )}

        {Array.isArray(concept.where) && concept.where.length > 0 && (
          <div className="concept-row">
            <div className="concept-label">Где и в каких случаях</div>
            <div className="concept-val">
              <ul className="concept-list">
                {concept.where.map((item, i) => (
                  <li key={i}>
                    <InlineMd text={item} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {concept.usage && (
          <div className="concept-row">
            <div className="concept-label">Как применять</div>
            <div className="concept-val">
              <div className="concept-code-wrap usage">
                <div className="concept-code-bar">
                  <span className={`lang-tag ${(concept.usage.lang || '').toLowerCase()}`}>
                    {(concept.usage.lang || 'code').toUpperCase()}
                  </span>
                  <div className="theory-code-btns">
                    {(concept.usage.tryHtml || concept.usage.tryCss) && onTrySnippet && (
                      <button
                        type="button"
                        className="btn-try"
                        onClick={() =>
                          onTrySnippet(concept.usage!.tryHtml || '', concept.usage!.tryCss || '')
                        }
                      >
                        <Play size={10} />
                        <span>Попробовать</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-copy-xs"
                      onClick={() => copyText(concept.usage!.code, setCopiedUsage)}
                    >
                      {copiedUsage ? <Check size={11} /> : <Copy size={11} />}
                      <span>{copiedUsage ? 'Готово' : 'Копия'}</span>
                    </button>
                  </div>
                </div>
                <pre>
                  <code>{concept.usage.code}</code>
                </pre>
              </div>
              {concept.usage.note && (
                <p className="concept-note">
                  <InlineMd text={concept.usage.note} />
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {concept.caution && (
        <div className="concept-caution">
          <AlertTriangle size={13} />
          <span>
            <strong>Важно:</strong> <InlineMd text={concept.caution} />
          </span>
        </div>
      )}
    </div>
  );
}

function SnippetCard({
  code,
  onTrySnippet,
}: {
  code: SnippetData;
  onTrySnippet?: (html: string, css: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );

  const handleCopy = () => {
    navigator.clipboard?.writeText(code.snippet).catch(() => {});
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="theory-code">
      <div className="theory-code-head">
        <span className="theory-code-title">
          <strong className={`lang-tag ${code.lang}`}>{code.lang?.toUpperCase()}</strong>
          <span>{code.title}</span>
        </span>
        <div className="theory-code-btns">
          {(code.tryHtml || code.tryCss) && onTrySnippet && (
            <button
              type="button"
              className="btn-try"
              onClick={() => onTrySnippet(code.tryHtml || '', code.tryCss || '')}
            >
              <Play size={11} />
              <span>В редактор</span>
            </button>
          )}
          <button
            type="button"
            className="btn-copy-xs"
            onClick={handleCopy}
            title="Скопировать код"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Готово' : 'Копия'}</span>
          </button>
        </div>
      </div>
      <pre>
        <code>{code.snippet}</code>
      </pre>
    </div>
  );
}

function calloutIcon(type?: string) {
  if (type === 'warn') return <AlertTriangle size={15} />;
  if (type === 'a11y') return <Accessibility size={15} />;
  if (type === 'tip') return <Lightbulb size={15} />;
  return <Info size={15} />;
}

interface TheoryTabProps {
  lesson: Lesson;
  courseMode: CourseMode;
  courseTitle: string;
  isCompleted: boolean;
  hasCardsTab: boolean;
  hasTasksTab: boolean;
  hasQuizTab: boolean;
  totalChecks: number;
  totalCards: number;
  masteredCardsCount: number;
  onTabChange: (tab: LessonTabId) => void;
  onToggleComplete: () => void;
  onTrySnippet?: (html: string, css: string) => void;
  onInsertCode?: (lang: string, code: string) => void;
  onAskAi: (prompt: string) => void;
}

export default function TheoryTab({
  lesson,
  courseMode,
  courseTitle,
  isCompleted,
  hasCardsTab,
  hasTasksTab,
  hasQuizTab,
  totalChecks,
  totalCards,
  masteredCardsCount,
  onTabChange,
  onToggleComplete,
  onTrySnippet,
  onInsertCode,
  onAskAi,
}: TheoryTabProps) {
  return (
    <div className="theory-body">
      {lesson.widget && <TheoryWidget type={lesson.widget} />}

      {lesson.theoryMd && (
        <div className="theory-md-body">
          <MarkdownBlock
            text={lesson.theoryMd}
            onInsertCode={!lesson.theoryOnly && courseMode !== 'theory' ? onInsertCode : undefined}
          />
        </div>
      )}

      {(lesson.theory as Array<Record<string, any>> | undefined)?.map((sec, idx) => (
        <article key={idx} className="theory-section">
          <h2>{sec.heading}</h2>
          {(sec.paragraphs as string[] | undefined)?.map((p, pi) => (
            <p key={pi}>
              <InlineMd text={p} />
            </p>
          ))}
          {sec.bullets && (
            <ul className="theory-list">
              {(sec.bullets as string[]).map((b, bi) => (
                <li key={bi}>
                  <InlineMd text={b} />
                </li>
              ))}
            </ul>
          )}
          {sec.table && <TheoryTable headers={sec.table.headers} rows={sec.table.rows} />}
          {Array.isArray(sec.concepts) && sec.concepts.length > 0 && (
            <div className="concepts-stack">
              {sec.concepts.map((concept: ConceptData, ci: number) => (
                <ConceptDossierCard key={ci} concept={concept} onTrySnippet={onTrySnippet} />
              ))}
            </div>
          )}
          {sec.code && <SnippetCard code={sec.code} onTrySnippet={onTrySnippet} />}
          {sec.callout && (
            <div className={`callout ${sec.callout.type || 'info'}`}>
              <div className="callout-icon">{calloutIcon(sec.callout.type)}</div>
              <div className="callout-body">
                <strong>{sec.callout.title}</strong>
                <p>
                  <InlineMd text={sec.callout.text} />
                </p>
              </div>
            </div>
          )}
        </article>
      ))}

      {(lesson.keyTakeaways?.length || 0) > 0 && (
        <div className="takeaways-card">
          <h3>
            <Bookmark size={14} /> Главное из урока
          </h3>
          <ul>
            {lesson.keyTakeaways!.map((k, i) => (
              <li key={i}>
                <InlineMd text={k} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {(lesson.sources?.length || 0) > 0 && (
        <div className="sources-box">
          <div className="sources-label">Источники документации</div>
          <div className="sources-links">
            {lesson.sources!.map((s, i) => (
              <button
                key={i}
                type="button"
                className={`source-chip ${(s.provider || '').toLowerCase()}`}
                onClick={() => openSafeExternalUrl(s.url)}
              >
                <strong>{s.provider}</strong>
                <span>{s.title}</span>
                <ExternalLink size={11} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="theory-cta-row">
        {hasCardsTab && !hasTasksTab ? (
          <button type="button" className="btn-primary" onClick={() => onTabChange('cards')}>
            <Layers size={15} />
            <span>
              Практика на карточках ({masteredCardsCount}/{totalCards})
            </span>
          </button>
        ) : hasTasksTab ? (
          <button type="button" className="btn-primary" onClick={() => onTabChange('tasks')}>
            <CheckSquare size={15} />
            <span>
              {totalChecks > 0 ? `Перейти к заданиям (${totalChecks})` : 'Перейти к заданию'}
            </span>
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onToggleComplete}>
            <CheckCircle2 size={15} />
            <span>{isCompleted ? 'Отмечен пройденным' : 'Отметить пройденным'}</span>
          </button>
        )}
        {hasCardsTab && hasTasksTab && (
          <button type="button" className="btn-secondary" onClick={() => onTabChange('cards')}>
            <Layers size={14} />
            <span>
              Карточки ({masteredCardsCount}/{totalCards})
            </span>
          </button>
        )}
        {!hasTasksTab && hasQuizTab && (
          <button type="button" className="btn-secondary" onClick={() => onTabChange('quiz')}>
            <HelpCircle size={14} />
            <span>Пройти тест</span>
          </button>
        )}
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            onAskAi(
              `Объясни тему «${lesson.title}» из курса «${courseTitle}» простыми словами с понятным примером.`
            )
          }
        >
          <Sparkles size={14} />
          <span>Спросить ИИ</span>
        </button>
      </div>
    </div>
  );
}

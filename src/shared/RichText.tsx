import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function InlineMd({ text = '' }: { text?: string }) {
  const tokens: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  const str = String(text);

  while ((match = regex.exec(str)) !== null) {
    if (match.index > last) {
      tokens.push(<React.Fragment key={key++}>{str.slice(last, match.index)}</React.Fragment>);
    }
    const tok = match[0];
    if (tok.startsWith('`') && tok.endsWith('`')) {
      const codeStr = tok.slice(1, -1);
      const isCompact =
        (!codeStr.includes(' ') && codeStr.length <= 36) ||
        (/^<\/?[a-z!][^<>]*>$/i.test(codeStr) && codeStr.length <= 26);
      tokens.push(
        <code key={key++} className={`inline-code${isCompact ? ' nowrap' : ''}`}>
          {codeStr}
        </code>
      );
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      const inner = tok.slice(2, -2);
      tokens.push(
        <strong key={key++}>{/[`*]/.test(inner) ? <InlineMd text={inner} /> : inner}</strong>
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      const inner = tok.slice(1, -1);
      tokens.push(
        <em key={key++}>{inner.includes('`') ? <InlineMd text={inner} /> : inner}</em>
      );
    }
    last = match.index + tok.length;
  }
  if (last < str.length) {
    tokens.push(<React.Fragment key={key++}>{str.slice(last)}</React.Fragment>);
  }
  return <>{tokens}</>;
}

function ChatCodeBlock({
  lang,
  code,
  onInsertCode,
}: {
  lang: string;
  code: string;
  onInsertCode?: (lang: string, code: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const canInsert =
    onInsertCode &&
    ['html', 'css', 'js', 'javascript', 'python', 'py', 'sql', 'code', ''].includes(lang);

  return (
    <div className="md-code-block">
      <div className="md-code-head">
        <span>{lang || 'code'}</span>
        <div className="md-code-actions">
          {canInsert && (
            <button
              type="button"
              className="md-code-btn"
              onClick={() => onInsertCode(lang, code)}
              title="Вставить в редактор"
            >
              В редактор
            </button>
          )}
          <button type="button" className="md-code-btn" onClick={handleCopy}>
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Скопировано' : 'Копия'}</span>
          </button>
        </div>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownBlock({
  text = '',
  onInsertCode,
}: {
  text?: string;
  onInsertCode?: (lang: string, code: string) => void;
}) {
  const str = String(text || '');
  const segments: Array<{ type: 'text' | 'code'; lang?: string; value: string }> = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = fenceRegex.exec(str)) !== null) {
    if (m.index > last) {
      segments.push({ type: 'text', value: str.slice(last, m.index) });
    }
    segments.push({ type: 'code', lang: m[1].toLowerCase(), value: m[2].replace(/\n$/, '') });
    last = m.index + m[0].length;
  }
  if (last < str.length) {
    segments.push({ type: 'text', value: str.slice(last) });
  }

  return (
    <div className="md-root">
      {segments.map((seg, i) => {
        if (seg.type === 'code') {
          return (
            <ChatCodeBlock
              key={i}
              lang={seg.lang || ''}
              code={seg.value}
              onInsertCode={onInsertCode}
            />
          );
        }

        const lines = seg.value.split('\n');
        const nodes: React.ReactNode[] = [];
        let listBuf: string[] | null = null;
        let listType: 'ul' | 'ol' | null = null;

        const flushList = () => {
          if (!listBuf) return;
          const Tag = listType === 'ol' ? 'ol' : 'ul';
          nodes.push(
            <Tag key={`l-${nodes.length}`} className="md-list">
              {listBuf.map((item, idx) => (
                <li key={idx}>
                  <InlineMd text={item} />
                </li>
              ))}
            </Tag>
          );
          listBuf = null;
          listType = null;
        };

        lines.forEach((rawLine) => {
          const line = rawLine.trim();
          if (!line) {
            flushList();
            return;
          }
          if (line.startsWith('### ')) {
            flushList();
            nodes.push(
              <h4 key={`h-${nodes.length}`} className="md-h4">
                <InlineMd text={line.slice(4)} />
              </h4>
            );
          } else if (line.startsWith('## ')) {
            flushList();
            nodes.push(
              <h3 key={`h-${nodes.length}`} className="md-h3">
                <InlineMd text={line.slice(3)} />
              </h3>
            );
          } else if (line.startsWith('> ')) {
            flushList();
            nodes.push(
              <blockquote key={`q-${nodes.length}`} className="md-quote">
                <InlineMd text={line.slice(2)} />
              </blockquote>
            );
          } else if (/^[-*•]\s+/.test(line)) {
            if (listType !== 'ul') {
              flushList();
              listType = 'ul';
              listBuf = [];
            }
            listBuf!.push(line.replace(/^[-*•]\s+/, ''));
          } else if (/^\d+\.\s+/.test(line)) {
            if (listType !== 'ol') {
              flushList();
              listType = 'ol';
              listBuf = [];
            }
            listBuf!.push(line.replace(/^\d+\.\s+/, ''));
          } else {
            flushList();
            nodes.push(
              <p key={`p-${nodes.length}`} className="md-p">
                <InlineMd text={line} />
              </p>
            );
          }
        });
        flushList();
        return <React.Fragment key={i}>{nodes}</React.Fragment>;
      })}
    </div>
  );
}

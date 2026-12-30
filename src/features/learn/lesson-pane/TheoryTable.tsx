import React from 'react';
import { InlineMd } from '@/shared/RichText';

function isCompactCodeToken(str = ''): boolean {
  const s = String(str).trim();
  if (!s) return false;
  if (!s.includes(' ') && s.length <= 34) return true;
  if (/^<\/?[a-z!][^<>]*>$/i.test(s) && s.length <= 26) return true;
  return false;
}

function CodePill({ text }: { text: string }) {
  return <code className={`tbl-code${isCompactCodeToken(text) ? ' nowrap' : ''}`}>{text}</code>;
}

function looksLikeCode(str = ''): boolean {
  const s = String(str).trim();
  if (!s || s.includes('`')) return false;
  if (/^[.#@:*][\w-]/.test(s)) return true;
  if (/^[a-z-]+\s*:\s*[^А-Яа-яЁё]+$/.test(s)) return true;
  if (/^[a-z0-9_(),.:/#%[\]="\s-]+$/i.test(s) && /[.:#()=[\]@*_-]/.test(s) && s.length <= 48) {
    return true;
  }
  if (/^[a-z0-9_-]+$/i.test(s) && s.length <= 28) return true;
  return false;
}

function splitTopLevelSlash(str = ''): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(' || ch === '[') depth += 1;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (depth === 0 && str.slice(i, i + 3) === ' / ') {
      parts.push(str.slice(start, i));
      start = i + 3;
      i += 2;
    }
  }
  parts.push(str.slice(start));
  return parts;
}

function renderHtmlTokensInCell(text: string): React.ReactNode {
  const trimmed = text.trim();
  if (/^<\/?[a-z!][^<>]*>$/i.test(trimmed)) {
    return <CodePill text={trimmed} />;
  }
  const pairedFull = /^<([a-z][a-z0-9]*)(?:\s[^<>]*)?>[\s\S]*<\/\1>$/i.exec(trimmed);
  if (pairedFull && !/<\/[^>]+>\s+[^<]/.test(trimmed)) {
    return <CodePill text={trimmed} />;
  }

  const tokenRx = /<([a-z][a-z0-9]*)(?:\s[^<>]*)?>[^<>]*<\/\1>|<\/?[a-z!][^<>]*>/gi;
  const parts: Array<{ type: 'text' | 'tag'; value: string; key: number }> = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let k = 0;
  let onlyTagsAndSeps = true;

  while ((match = tokenRx.exec(trimmed)) !== null) {
    if (match.index > last) {
      const gap = trimmed.slice(last, match.index);
      if (!/^[\s/+,]+$/.test(gap)) onlyTagsAndSeps = false;
      parts.push({ type: 'text', value: gap, key: k++ });
    }
    parts.push({ type: 'tag', value: match[0], key: k++ });
    last = match.index + match[0].length;
  }
  if (last < trimmed.length) {
    const tail = trimmed.slice(last);
    if (!/^[\s/+,]+$/.test(tail)) onlyTagsAndSeps = false;
    parts.push({ type: 'text', value: tail, key: k++ });
  }

  if (!parts.some((p) => p.type === 'tag')) {
    return <InlineMd text={text} />;
  }

  if (onlyTagsAndSeps) {
    return (
      <span className="tbl-code-group">
        {parts.map((p) =>
          p.type === 'tag' ? (
            <CodePill key={p.key} text={p.value} />
          ) : p.value.trim() ? (
            <span key={p.key} className="tbl-code-sep">
              {p.value.trim()}
            </span>
          ) : null
        )}
      </span>
    );
  }

  return (
    <span className="tbl-mixed">
      {parts.map((p) =>
        p.type === 'tag' ? (
          <CodePill key={p.key} text={p.value} />
        ) : (
          <InlineMd key={p.key} text={p.value} />
        )
      )}
    </span>
  );
}

function TableCell({ value, isFirst }: { value: unknown; isFirst: boolean }) {
  const text = String(value ?? '');
  const trimmed = text.trim();

  if (!trimmed) return null;

  if (trimmed.includes('`')) {
    return isFirst ? (
      <span className="tbl-key">
        <InlineMd text={text} />
      </span>
    ) : (
      <InlineMd text={text} />
    );
  }

  if (/<\/?[a-z!]/i.test(trimmed)) {
    return renderHtmlTokensInCell(trimmed);
  }

  if (looksLikeCode(trimmed)) {
    const slashParts = splitTopLevelSlash(trimmed);
    if (slashParts.length > 1) {
      return (
        <span className="tbl-code-group">
          {slashParts.map((part, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="tbl-code-sep">/</span>}
              <CodePill text={part.trim()} />
            </React.Fragment>
          ))}
        </span>
      );
    }
    return <CodePill text={trimmed} />;
  }

  if (isFirst) {
    return (
      <span className="tbl-key">
        <InlineMd text={text} />
      </span>
    );
  }
  return <InlineMd text={text} />;
}

export default function TheoryTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: unknown[][];
}) {
  return (
    <div className="theory-table-wrap">
      <table className="theory-table">
        <thead>
          <tr>
            {headers.map((h, hi) => (
              <th key={hi}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci}>
                  <TableCell value={cell} isFirst={ci === 0} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

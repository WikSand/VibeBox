import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers as cmLineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
  HighlightStyle,
  foldGutter,
  foldKeymap,
} from '@codemirror/language';
import {
  autocompletion,
  completionKeymap,
  closeBrackets,
  closeBracketsKeymap,
} from '@codemirror/autocomplete';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { tags } from '@lezer/highlight';
import { getThemePreset, getCodeFontCss } from '@/services/theme';
import type { ThemeMode } from '@/types';

// Force standard contenteditable instead of Chromium EditContext (fixes input lockup in Electron on Windows)
try {
  (EditorView as unknown as { EDIT_CONTEXT?: boolean }).EDIT_CONTEXT = false;
} catch {
  // ignore if read-only
}

const darkHighlight = HighlightStyle.define([
  { tag: tags.comment, color: '#64748b', fontStyle: 'italic' },
  { tag: tags.meta, color: '#94a3b8' },
  { tag: tags.tagName, color: '#fb923c', fontWeight: '500' },
  { tag: tags.angleBracket, color: '#64748b' },
  { tag: tags.attributeName, color: '#38bdf8' },
  { tag: tags.attributeValue, color: '#34d399' },
  { tag: tags.string, color: '#34d399' },
  { tag: tags.propertyName, color: '#7dd3fc' },
  { tag: tags.keyword, color: '#f472b6' },
  { tag: tags.className, color: '#fbbf24' },
  { tag: tags.labelName, color: '#fb923c' },
  { tag: tags.number, color: '#c084fc' },
  { tag: tags.unit, color: '#a78bfa' },
  { tag: tags.color, color: '#34d399' },
  { tag: tags.atom, color: '#fde047' },
  { tag: tags.bool, color: '#c084fc' },
  { tag: tags.variableName, color: '#e2e8f0' },
  { tag: tags.definition(tags.variableName), color: '#fbbf24' },
  { tag: tags.function(tags.variableName), color: '#38bdf8' },
  { tag: tags.punctuation, color: '#94a3b8' },
  { tag: tags.operator, color: '#94a3b8' },
]);

const lightHighlight = HighlightStyle.define([
  { tag: tags.comment, color: '#94a3b8', fontStyle: 'italic' },
  { tag: tags.meta, color: '#64748b' },
  { tag: tags.tagName, color: '#c2410c', fontWeight: '600' },
  { tag: tags.angleBracket, color: '#64748b' },
  { tag: tags.attributeName, color: '#0369a1' },
  { tag: tags.attributeValue, color: '#047857' },
  { tag: tags.string, color: '#047857' },
  { tag: tags.propertyName, color: '#0284c7' },
  { tag: tags.keyword, color: '#be185d' },
  { tag: tags.className, color: '#b45309' },
  { tag: tags.labelName, color: '#c2410c' },
  { tag: tags.number, color: '#7c3aed' },
  { tag: tags.unit, color: '#6d28d9' },
  { tag: tags.color, color: '#047857' },
  { tag: tags.atom, color: '#b45309' },
  { tag: tags.bool, color: '#7c3aed' },
  { tag: tags.variableName, color: '#1e293b' },
  { tag: tags.definition(tags.variableName), color: '#b45309' },
  { tag: tags.function(tags.variableName), color: '#0369a1' },
  { tag: tags.punctuation, color: '#64748b' },
]);

function getLangExtension(language: string) {
  switch (language) {
    case 'css':
      return css();
    case 'js':
    case 'javascript':
      return javascript({ jsx: true });
    case 'python':
    case 'py':
      return python();
    case 'sql':
      return sql();
    case 'plain':
    case 'text':
      return [];
    case 'html':
    default:
      return html({ autoCloseTags: true });
  }
}

function createEditorTheme({
  presetId,
  fallbackTheme,
  fontSize,
  lineHeight,
  codeFont,
}: {
  presetId?: string;
  fallbackTheme: ThemeMode;
  fontSize: number;
  lineHeight: number;
  codeFont: string;
}) {
  const preset = getThemePreset(presetId || (fallbackTheme === 'light' ? 'light' : 'discord'));
  const isDark = preset.mode === 'dark';
  const fontCss = getCodeFontCss(codeFont);

  return EditorView.theme(
    {
      '&': {
        height: '100%',
        fontSize: `${fontSize || 13.5}px`,
        backgroundColor: preset.editorBg,
        color: isDark ? '#eceff5' : '#111827',
        fontFamily: fontCss,
      },
      '.cm-scroller': {
        overflow: 'auto',
        lineHeight: String(lineHeight || 1.65),
        fontFamily: 'inherit',
      },
      '.cm-content': {
        padding: '14px 0 36px',
        caretColor: 'var(--accent, #38bdf8)',
      },
      '.cm-gutters': {
        backgroundColor: preset.editorGutter,
        color: isDark ? '#505b70' : '#9ca3af',
        borderRight: `1px solid ${preset.editorBorder}`,
        paddingLeft: '4px',
        userSelect: 'none',
      },
      '.cm-activeLine': {
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)',
        color: isDark ? '#a2adbf' : '#334155',
      },
      '&.cm-focused .cm-cursor': {
        borderLeftColor: 'var(--accent, #38bdf8)',
        borderLeftWidth: '2px',
      },
      '&.cm-focused .cm-selectionBackground, ::selection': {
        backgroundColor: isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(2, 132, 199, 0.18)',
      },
      '.cm-selectionMatch': {
        backgroundColor: isDark ? 'rgba(251, 146, 60, 0.18)' : 'rgba(249, 115, 22, 0.14)',
      },
      '.cm-tooltip.cm-tooltip-autocomplete': {
        backgroundColor: isDark ? '#171b24' : '#ffffff',
        border: `1px solid ${preset.editorBorder}`,
        borderRadius: '8px',
        boxShadow: '0 10px 28px rgba(0,0,0,0.3)',
        overflow: 'hidden',
      },
      '.cm-tooltip-autocomplete ul li': {
        padding: '4px 10px',
        fontSize: '12.5px',
      },
      '.cm-tooltip-autocomplete ul li[aria-selected]': {
        backgroundColor: isDark ? '#232938' : '#e0f2fe',
        color: isDark ? '#f8fafc' : '#0f172a',
      },
      '&.cm-focused': {
        outline: 'none',
      },
    },
    { dark: isDark }
  );
}

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  docKey?: string;
  language?: string;
  theme?: ThemeMode;
  themePreset?: string;
  fontSize?: number;
  lineHeight?: number;
  codeFont?: string;
  wordWrap?: boolean;
  showLineNumbers?: boolean;
  onRun?: () => void;
}

export default function CodeEditor({
  value,
  onChange,
  docKey = '',
  language = 'html',
  theme = 'dark',
  themePreset,
  fontSize = 13.5,
  lineHeight = 1.65,
  codeFont = 'jetbrains',
  wordWrap = true,
  showLineNumbers = true,
  onRun,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);

  const langComp = useRef(new Compartment());
  const themeComp = useRef(new Compartment());
  const wrapComp = useRef(new Compartment());
  const gutterComp = useRef(new Compartment());

  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    if (!containerRef.current) return;
    const preset = getThemePreset(themePreset || (theme === 'light' ? 'light' : 'discord'));
    const isDark = preset.mode === 'dark';

    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value || '',
      extensions: [
        gutterComp.current.of(
          showLineNumbers ? [cmLineNumbers(), highlightActiveLineGutter(), foldGutter()] : []
        ),
        highlightActiveLine(),
        history(),
        drawSelection(),
        dropCursor(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion({ activateOnTyping: true }),
        rectangularSelection(),
        highlightSelectionMatches(),
        wrapComp.current.of(wordWrap ? EditorView.lineWrapping : []),
        runShortcut,
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
          indentWithTab,
        ]),
        langComp.current.of(getLangExtension(language)),
        themeComp.current.of([
          createEditorTheme({
            presetId: themePreset,
            fallbackTheme: theme,
            fontSize,
            lineHeight,
            codeFont,
          }),
          syntaxHighlighting(isDark ? darkHighlight : lightHighlight),
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current?.(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: containerRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docKey]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: langComp.current.reconfigure(getLangExtension(language)) });
  }, [language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const preset = getThemePreset(themePreset || (theme === 'light' ? 'light' : 'discord'));
    const isDark = preset.mode === 'dark';
    view.dispatch({
      effects: themeComp.current.reconfigure([
        createEditorTheme({
          presetId: themePreset,
          fallbackTheme: theme,
          fontSize,
          lineHeight,
          codeFont,
        }),
        syntaxHighlighting(isDark ? darkHighlight : lightHighlight),
      ]),
    });
  }, [theme, themePreset, fontSize, lineHeight, codeFont]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: wrapComp.current.reconfigure(wordWrap ? EditorView.lineWrapping : []),
    });
  }, [wordWrap]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: gutterComp.current.reconfigure(
        showLineNumbers ? [cmLineNumbers(), highlightActiveLineGutter(), foldGutter()] : []
      ),
    });
  }, [showLineNumbers]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (value !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value || '' },
      });
    }
  }, [value]);

  return <div ref={containerRef} className="cm-host" />;
}

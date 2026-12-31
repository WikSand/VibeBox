import type { ThemeMode, UiSettings } from '@/types';

export interface ThemePreset {
  id: string;
  name: string;
  mode: ThemeMode;
  swatch: [string, string, string];
  vars: Record<string, string>;
  editorBg: string;
  editorGutter: string;
  editorBorder: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'discord',
    name: 'Vibe Graphite',
    mode: 'dark',
    swatch: ['#0e1015', '#171a23', '#5865f2'],
    vars: {
      '--bg-root': '#0e1015',
      '--bg-surface': '#151821',
      '--bg-elevated': '#1c202c',
      '--bg-hover': '#242938',
      '--bg-input': '#10131b',
      '--bg-code': '#0f1219',
      '--border': '#262b3a',
      '--border-strong': '#363d52',
      '--text-primary': '#f2f3f5',
      '--text-secondary': '#b5bac1',
      '--text-muted': '#7b8294',
      '--shadow-drawer': '0 24px 64px rgba(0, 0, 0, 0.62)',
      '--shadow-sm': '0 4px 14px rgba(0, 0, 0, 0.32)',
    },
    editorBg: '#0f1219',
    editorGutter: '#12151e',
    editorBorder: '#262b3a',
  },
  {
    id: 'tarkov',
    name: 'Tarkov Amber',
    mode: 'dark',
    swatch: ['#0b0c0e', '#151619', '#e5a93c'],
    vars: {
      '--bg-root': '#0b0c0e',
      '--bg-surface': '#131518',
      '--bg-elevated': '#1b1e23',
      '--bg-hover': '#252930',
      '--bg-input': '#0e1013',
      '--bg-code': '#0d0f12',
      '--border': '#272a30',
      '--border-strong': '#3a3f48',
      '--text-primary': '#f3efe6',
      '--text-secondary': '#b5afa2',
      '--text-muted': '#7d786e',
      '--shadow-drawer': '0 24px 64px rgba(0, 0, 0, 0.68)',
      '--shadow-sm': '0 4px 16px rgba(0, 0, 0, 0.38)',
    },
    editorBg: '#0d0f12',
    editorGutter: '#101216',
    editorBorder: '#272a30',
  },
  {
    id: 'obsidian',
    name: 'OLED ночь',
    mode: 'dark',
    swatch: ['#000000', '#0a0a0d', '#f4f4f6'],
    vars: {
      '--bg-root': '#000000',
      '--bg-surface': '#09090c',
      '--bg-elevated': '#121218',
      '--bg-hover': '#1b1b24',
      '--bg-input': '#060608',
      '--bg-code': '#050507',
      '--border': '#1f1f29',
      '--border-strong': '#303040',
      '--text-primary': '#f4f4f6',
      '--text-secondary': '#a1a1b2',
      '--text-muted': '#67677a',
      '--shadow-drawer': '0 24px 60px rgba(0, 0, 0, 0.8)',
      '--shadow-sm': '0 2px 10px rgba(0, 0, 0, 0.5)',
    },
    editorBg: '#050507',
    editorGutter: '#08080b',
    editorBorder: '#1f1f29',
  },
  {
    id: 'light',
    name: 'Светлая',
    mode: 'light',
    swatch: ['#eef1f6', '#ffffff', '#111827'],
    vars: {
      '--bg-root': '#eef1f6',
      '--bg-surface': '#ffffff',
      '--bg-elevated': '#f6f8fb',
      '--bg-hover': '#ebf0f6',
      '--bg-input': '#ffffff',
      '--bg-code': '#f3f5f9',
      '--border': '#e1e6ef',
      '--border-strong': '#c6d0df',
      '--text-primary': '#111827',
      '--text-secondary': '#434f63',
      '--text-muted': '#6b7280',
      '--shadow-drawer': '0 24px 60px rgba(15, 23, 42, 0.18)',
      '--shadow-sm': '0 2px 10px rgba(15, 23, 42, 0.08)',
    },
    editorBg: '#ffffff',
    editorGutter: '#f7f9fc',
    editorBorder: '#e1e6ef',
  },
  {
    id: 'sepia',
    name: 'Кремовая',
    mode: 'light',
    swatch: ['#f0ebe1', '#faf7f1', '#2c251d'],
    vars: {
      '--bg-root': '#ede7dc',
      '--bg-surface': '#faf7f1',
      '--bg-elevated': '#f2ede3',
      '--bg-hover': '#e8e1d4',
      '--bg-input': '#fdfbf7',
      '--bg-code': '#f1ece1',
      '--border': '#dfd7c8',
      '--border-strong': '#c8bda9',
      '--text-primary': '#2c241b',
      '--text-secondary': '#574c3f',
      '--text-muted': '#817464',
      '--shadow-drawer': '0 24px 60px rgba(44, 36, 27, 0.16)',
      '--shadow-sm': '0 2px 10px rgba(44, 36, 27, 0.08)',
    },
    editorBg: '#fdfbf7',
    editorGutter: '#f4efe5',
    editorBorder: '#dfd7c8',
  },
];

export const ACCENT_SWATCHES = [
  { id: 'blurple', label: 'Discord Indigo', hex: '#5865f2' },
  { id: 'amber', label: 'Tarkov Amber', hex: '#e5a93c' },
  { id: 'sky', label: 'Небесный', hex: '#0ea5e9' },
  { id: 'emerald', label: 'Изумруд', hex: '#10b981' },
  { id: 'orange', label: 'Оранжевый', hex: '#f97316' },
  { id: 'rose', label: 'Розовый', hex: '#f43f5e' },
  { id: 'violet', label: 'Фиолетовый', hex: '#8b5cf6' },
];

export const UI_FONTS = [
  {
    id: 'system',
    label: 'Системный UI (локальный)',
    css: "system-ui, -apple-system, 'Segoe UI', Roboto, Ubuntu, 'Noto Sans', sans-serif",
  },
  {
    id: 'inter',
    label: 'Inter (если установлен в ОС)',
    css: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  { id: 'serif', label: 'Академический (Georgia)', css: "Georgia, 'Times New Roman', serif" },
  {
    id: 'mono',
    label: 'Моноширинный',
    css: "ui-monospace, 'Cascadia Code', 'JetBrains Mono', Consolas, monospace",
  },
];

export const CODE_FONTS = [
  {
    id: 'system',
    label: 'Системный Mono (локальный)',
    css: "ui-monospace, 'Cascadia Code', 'JetBrains Mono', SFMono-Regular, Menlo, Consolas, monospace",
  },
  {
    id: 'jetbrains',
    label: 'JetBrains Mono (локальный)',
    css: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', Consolas, ui-monospace, monospace",
  },
  {
    id: 'cascadia',
    label: 'Cascadia / Fira Code',
    css: "'Cascadia Code', 'Fira Code', Consolas, ui-monospace, monospace",
  },
];

export const DEFAULT_UI_SETTINGS: UiSettings = {
  brandName: 'VibeBox',
  themePreset: 'discord',
  accentColor: '#5865f2',
  uiFont: 'system',
  codeFont: 'system',
  theoryFontSize: 15,
  editorFontSize: 13.5,
  editorLineHeight: 1.65,
  density: 'normal',
  radius: 'rounded',
  wordWrap: true,
  lineNumbers: true,
  autoCheck: false,
  swapPanels: false,
  previewSide: 'bottom',
  ttsEngine: 'kokoro',
  ttsVoice: 'am_adam',
  ttsEndpoint: 'http://127.0.0.1:8880/v1/audio/speech',
  ttsSpeed: 1.0,
  ttsAutoStart: true,
  ttsFallbackSystem: true,
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = String(hex || '#5865f2').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [88, 101, 242];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function darkenHex(hex: string, factor = 0.84): string {
  const [r, g, b] = hexToRgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v * factor))));
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

export function getThemePreset(id?: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) || THEME_PRESETS[0];
}

export function getCodeFontCss(id?: string): string {
  return (CODE_FONTS.find((f) => f.id === id) || CODE_FONTS[0]).css;
}

export function applyUiSettings(rawSettings: Partial<UiSettings> = {}): void {
  if (typeof document === 'undefined') return;
  const s = { ...DEFAULT_UI_SETTINGS, ...rawSettings };
  const preset = getThemePreset(s.themePreset);
  const root = document.documentElement;

  root.setAttribute('data-theme', preset.mode);
  root.setAttribute('data-density', s.density || 'normal');
  root.setAttribute('data-preset', preset.id);

  Object.entries(preset.vars).forEach(([k, v]) => {
    root.style.setProperty(k, v);
  });

  const accent = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.accentColor || '') ? s.accentColor : '#5865f2';
  const [ar, ag, ab] = hexToRgb(accent);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-hover', darkenHex(accent, preset.mode === 'dark' ? 0.86 : 0.82));
  root.style.setProperty(
    '--accent-soft',
    `rgba(${ar}, ${ag}, ${ab}, ${preset.mode === 'dark' ? 0.16 : 0.11})`
  );
  root.style.setProperty('--accent-border', `rgba(${ar}, ${ag}, ${ab}, 0.42)`);
  root.style.setProperty('--accent-glow', `rgba(${ar}, ${ag}, ${ab}, 0.22)`);

  const lum = (0.299 * ar + 0.587 * ag + 0.114 * ab) / 255;
  root.style.setProperty('--accent-text', lum > 0.65 ? '#0b0d12' : '#ffffff');

  const uiFont = (UI_FONTS.find((f) => f.id === s.uiFont) || UI_FONTS[0]).css;
  const codeFont = getCodeFontCss(s.codeFont);
  root.style.setProperty('--font-ui', uiFont);
  root.style.setProperty('--font-code', codeFont);
  root.style.setProperty(
    '--theory-size',
    `${Math.max(12, Math.min(20, Number(s.theoryFontSize) || 15))}px`
  );

  const radMap = { sharp: '5px', normal: '9px', rounded: '12px' } as const;
  const radLgMap = { sharp: '8px', normal: '12px', rounded: '16px' } as const;
  root.style.setProperty('--radius', radMap[s.radius] || '12px');
  root.style.setProperty('--radius-lg', radLgMap[s.radius] || '16px');

  const padMap = {
    compact: '16px 20px 28px',
    normal: '26px 30px 38px',
    spacious: '34px 42px 50px',
  } as const;
  root.style.setProperty('--lesson-pad', padMap[s.density] || padMap.normal);
}

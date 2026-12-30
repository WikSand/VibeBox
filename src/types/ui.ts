export type ThemeMode = 'dark' | 'light';

export type UiDensity = 'compact' | 'normal' | 'spacious';

export type UiRadius = 'sharp' | 'normal' | 'rounded';

export type TtsEngine = 'kokoro' | 'system';

export interface UiSettings {
  brandName: string;
  themePreset: string;
  accentColor: string;
  uiFont: string;
  codeFont: string;
  theoryFontSize: number;
  editorFontSize: number;
  editorLineHeight: number;
  density: UiDensity;
  radius: UiRadius;
  wordWrap: boolean;
  lineNumbers: boolean;
  autoCheck: boolean;
  autoCheckMigratedV2?: boolean;
  vibeboxMigratedV2?: boolean;
  swapPanels: boolean;
  previewSide: 'bottom' | 'right';
  ttsEngine: TtsEngine;
  ttsVoice: string;
  ttsEndpoint: string;
  ttsSpeed: number;
  ttsAutoStart: boolean;
  ttsFallbackSystem: boolean;
}

export interface EditorPreferences {
  themePreset: string;
  fontSize: number;
  lineHeight: number;
  codeFont: string;
  wordWrap: boolean;
  showLineNumbers: boolean;
}

export type AppView =
  | 'home'
  | 'courses'
  | 'learn'
  | 'dictionary'
  | 'lang-practice'
  | 'dialogue'
  | 'practice'
  | 'playground'
  | 'reference'
  | 'progress';

export type SettingsTabId = 'appearance' | 'editor' | 'gemini' | 'voice' | 'data' | 'updates';

export interface ToastMessage {
  msg: string;
  type: 'ok' | 'info' | 'err';
  id: number;
}

import type { CheckResult, Lesson } from './course';

export type TutorStyle = 'friendly' | 'socratic' | 'senior';

export interface AiSettings {
  cloudEnabled: boolean;
  apiKey: string;
  clearApiKey?: boolean;
  hasStoredKey: boolean;
  keyPreview: string;
  model: string;
  baseUrl: string;
  tutorStyle: TutorStyle;
  includeContext: boolean;
}

export interface ServerHealth {
  ok: boolean;
  runtime: string;
  hasEnvKey: boolean;
  version?: string;
  checked?: boolean;
}

export interface GeminiModelInfo {
  id: string;
  displayName: string;
  description: string;
}

export interface GeminiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface GeminiChatResult {
  text: string;
  model: string;
  latencyMs?: number;
  usage?: unknown;
}

export interface AiContext {
  mode: string;
  courseTitle?: string;
  codeLang?: string;
  lessonTitle?: string;
  lessonGoal?: string;
  lesson?: Lesson | null;
  html: string;
  css: string;
  js: string;
  code: string;
  checkResults: CheckResult[];
}

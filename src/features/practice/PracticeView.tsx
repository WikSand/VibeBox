import { useState } from 'react';
import { Crosshair, Dumbbell, Layers, Sparkles } from 'lucide-react';
import { CODE_DRILLS, FLASHCARDS, SELECTOR_LEVELS } from '@/content/drills';
import type { AiContext, AiSettings, DrillCodeBuffer, EditorPreferences, ServerHealth, ThemeMode } from '@/types';
import DrillsTab from './DrillsTab';
import SelectorTrainerTab from './SelectorTrainerTab';
import FlashcardsTab from './FlashcardsTab';
import AiGeneratorTab from './AiGeneratorTab';

interface PracticeViewProps {
  theme: ThemeMode;
  isCompact?: boolean;
  editorPrefs?: Partial<EditorPreferences>;
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  completedDrills?: string[];
  completedSelectors?: string[];
  completedFlashcards?: string[];
  drillCode?: Record<string, DrillCodeBuffer>;
  onSaveDrillCode: (drillId: string, buf: DrillCodeBuffer) => void;
  onCompleteDrill: (id: string, xp: number) => void;
  onCompleteSelector: (id: string) => void;
  onCompleteFlashcard: (id: string) => void;
  onOpenSettings: () => void;
  onOpenInPlayground: (snippet: { name: string; html: string; css: string }) => void;
  onSyncContext?: (ctx: Partial<AiContext>) => void;
}

export default function PracticeView({
  theme,
  isCompact = false,
  editorPrefs = {},
  aiSettings,
  serverHealth,
  completedDrills = [],
  completedSelectors = [],
  completedFlashcards = [],
  drillCode = {},
  onSaveDrillCode,
  onCompleteDrill,
  onCompleteSelector,
  onCompleteFlashcard,
  onOpenSettings,
  onOpenInPlayground,
  onSyncContext,
}: PracticeViewProps) {
  const [sub, setSub] = useState<'drills' | 'selectors' | 'flashcards' | 'aigen'>('drills');

  return (
    <div className="view-shell">
      <div className="subnav-bar">
        <button
          type="button"
          className={`subnav-btn ${sub === 'drills' ? 'active' : ''}`}
          onClick={() => setSub('drills')}
        >
          <Dumbbell size={14} />
          <span>
            Задачи-пятиминутки ({completedDrills.length}/{CODE_DRILLS.length})
          </span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${sub === 'selectors' ? 'active' : ''}`}
          onClick={() => setSub('selectors')}
        >
          <Crosshair size={14} />
          <span>
            Игра: CSS-селекторы ({completedSelectors.length}/{SELECTOR_LEVELS.length})
          </span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${sub === 'flashcards' ? 'active' : ''}`}
          onClick={() => setSub('flashcards')}
        >
          <Layers size={14} />
          <span>
            Флеш-карточки ({completedFlashcards.length}/{FLASHCARDS.length})
          </span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${sub === 'aigen' ? 'active' : ''}`}
          onClick={() => setSub('aigen')}
        >
          <Sparkles size={14} />
          <span>ИИ-генератор (Gemini)</span>
        </button>
      </div>

      <div className="subview-body">
        {sub === 'drills' && (
          <DrillsTab
            theme={theme}
            isCompact={isCompact}
            editorPrefs={editorPrefs}
            completedDrills={completedDrills}
            drillCode={drillCode}
            onSaveDrillCode={onSaveDrillCode}
            onCompleteDrill={onCompleteDrill}
            onOpenInPlayground={onOpenInPlayground}
            onSyncContext={onSyncContext}
          />
        )}
        {sub === 'selectors' && (
          <SelectorTrainerTab
            completedSelectors={completedSelectors}
            onCompleteSelector={onCompleteSelector}
          />
        )}
        {sub === 'flashcards' && (
          <FlashcardsTab
            completedFlashcards={completedFlashcards}
            onCompleteFlashcard={onCompleteFlashcard}
          />
        )}
        {sub === 'aigen' && (
          <AiGeneratorTab
            aiSettings={aiSettings}
            serverHealth={serverHealth}
            onOpenSettings={onOpenSettings}
            onOpenInPlayground={onOpenInPlayground}
          />
        )}
      </div>
    </div>
  );
}

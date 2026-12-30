import React, { useState } from 'react';
import { Dumbbell, Crosshair, Layers, Sparkles } from 'lucide-react';
import { CODE_DRILLS, SELECTOR_LEVELS, FLASHCARDS } from '../../data/drills';
import DrillsTab from './DrillsTab';
import SelectorTrainerTab from './SelectorTrainerTab';
import FlashcardsTab from './FlashcardsTab';
import AiGeneratorTab from './AiGeneratorTab';

export default function PracticeView({
  theme,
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
}) {
  const [sub, setSub] = useState('drills'); // drills | selectors | flashcards | aigen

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

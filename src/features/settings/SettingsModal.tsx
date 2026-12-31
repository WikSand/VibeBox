import { useEffect, useState } from 'react';
import { Code2, Database, Palette, RefreshCw, ShieldCheck, Volume2, X } from 'lucide-react';
import { DEFAULT_UI_SETTINGS } from '@/services/theme';
import type { AiSettings, ServerHealth, SettingsTabId, UiSettings, UpdaterState, UserProgress } from '@/types';
import AppearanceTab from './AppearanceTab';
import EditorTab from './EditorTab';
import GeminiTab from './GeminiTab';
import DataTab from './DataTab';
import UpdatesTab from './UpdatesTab';
import VoiceTab from './VoiceTab';

const SETTINGS_TABS: Array<{
  id: SettingsTabId;
  label: string;
  icon: typeof Palette;
}> = [
  { id: 'appearance', label: 'Оформление', icon: Palette },
  { id: 'editor', label: 'Редактор', icon: Code2 },
  { id: 'voice', label: 'Озвучка', icon: Volume2 },
  { id: 'gemini', label: 'Сеть и ИИ', icon: ShieldCheck },
  { id: 'data', label: 'Данные', icon: Database },
  { id: 'updates', label: 'Обновление', icon: RefreshCw },
];

interface SettingsModalProps {
  initialTab?: SettingsTabId;
  aiSettings: AiSettings;
  uiSettings: UiSettings;
  serverHealth: ServerHealth;
  onUpdateServerHealth: (health: ServerHealth) => void;
  customCoursesCount?: number;
  onChangeUi: (patch: Partial<UiSettings>) => void;
  onSaveAi: (next: AiSettings) => Promise<{
    ok: boolean;
    encrypted?: boolean;
    hasStoredKey?: boolean;
    keyPreview?: string;
    sanitizedSettings?: AiSettings;
  }>;
  onExportBackup: () => void;
  onImportBackup: (imported: Partial<UserProgress>) => void;
  onExportCoursesOnly: () => void;
  onVersionChanged: (st: UpdaterState) => void;
  onClose: () => void;
}

export default function SettingsModal({
  initialTab = 'appearance',
  aiSettings,
  uiSettings,
  serverHealth,
  onUpdateServerHealth,
  customCoursesCount = 0,
  onChangeUi,
  onSaveAi,
  onExportBackup,
  onImportBackup,
  onExportCoursesOnly,
  onVersionChanged,
  onClose,
}: SettingsModalProps) {
  const [tab, setTab] = useState<SettingsTabId>(initialTab);
  const ui: UiSettings = { ...DEFAULT_UI_SETTINGS, ...uiSettings };

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal-card lg"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Настройки и кастомизация"
      >
        <div className="modal-header">
          <h2>Настройки и кастомизация</h2>
          <button type="button" className="icon-btn-sm" onClick={onClose} aria-label="Закрыть">
            <X size={16} />
          </button>
        </div>

        <div className="settings-tabs">
          {SETTINGS_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`pane-tab ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="modal-body">
          {tab === 'appearance' && (
            <AppearanceTab ui={ui} onChangeUi={onChangeUi} onClose={onClose} />
          )}
          {tab === 'editor' && (
            <EditorTab ui={ui} onChangeUi={onChangeUi} onClose={onClose} />
          )}
          {tab === 'voice' && <VoiceTab ui={ui} onChangeUi={onChangeUi} onClose={onClose} />}
          {tab === 'gemini' && (
            <GeminiTab
              aiSettings={aiSettings}
              serverHealth={serverHealth}
              onUpdateServerHealth={onUpdateServerHealth}
              onSaveAi={onSaveAi}
              onClose={onClose}
            />
          )}
          {tab === 'data' && (
            <DataTab
              customCoursesCount={customCoursesCount}
              onExportBackup={onExportBackup}
              onImportBackup={onImportBackup}
              onExportCoursesOnly={onExportCoursesOnly}
            />
          )}
          {tab === 'updates' && <UpdatesTab onVersionChanged={onVersionChanged} />}
        </div>
      </div>
    </div>
  );
}

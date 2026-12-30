import React, { useState, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Loader2,
  Plus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { ENGLISH_STARTER_LEMMAS } from '@/content/englishStarterLemmas';
import { getLemmaCsvTemplate } from '@/services/lemmaDb';
import { platform } from '@/platform';

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

interface DictionaryManageTabProps {
  hasBundled42k: boolean;
  importBusy: boolean;
  importProgress: { done: number; total: number; pct: number } | null;
  importStatus: { type: 'ok' | 'err'; msg: string } | null;
  onBulkFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLoadBundled42k: () => void;
  onExportTsv: () => void;
  onResetDb: () => Promise<void>;
  onAddSingle: (word: {
    lemma: string;
    translation: string;
    ipa: string;
    pos: string;
    level: string;
    example: string;
  }) => Promise<boolean>;
}

export default function DictionaryManageTab({
  hasBundled42k,
  importBusy,
  importProgress,
  importStatus,
  onBulkFile,
  onLoadBundled42k,
  onExportTsv,
  onResetDb,
  onAddSingle,
}: DictionaryManageTabProps) {
  const [confirmResetDb, setConfirmResetDb] = useState(false);
  const [newWord, setNewWord] = useState({
    lemma: '',
    translation: '',
    ipa: '',
    pos: 'word',
    level: 'A2',
    example: '',
  });
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onAddSingle(newWord);
    if (ok) {
      setNewWord({ lemma: '', translation: '', ipa: '', pos: 'word', level: 'A2', example: '' });
    }
  };

  return (
    <div className="stack-15">
      <div className="data-card">
        <div>
          <strong>Сборка реального словаря на 42 000 английских лемм (в 1 клик)</strong>
          <p>
            В папке проекта лежит готовый скрипт <code>download-42k-lemmas.bat</code>. Он
            автоматически скачивает открытый частотный корпус <strong>FrequencyWords</strong> +
            английский <strong>Wiktionary (Kaikki)</strong> с IPA, частями речи и русскими
            переводами, очищает мусор и собирает компактный <code>vibebox-en-42k.tsv</code> (ранги
            1–42 000, уровни A1–C2).
          </p>
        </div>

        <div className="backup-actions">
          <button
            type="button"
            className="btn-primary sm"
            disabled={importBusy}
            onClick={() => fileRef.current?.click()}
          >
            {importBusy ? <Loader2 size={13} className="spin" /> : <Upload size={13} />}
            <span>
              {importBusy
                ? 'Импорт в IndexedDB…'
                : 'Импортировать файл (.tsv/.csv/.json/.jsonl/.tei)'}
            </span>
          </button>
          {hasBundled42k && (
            <button
              type="button"
              className="btn-secondary sm"
              disabled={importBusy}
              onClick={onLoadBundled42k}
            >
              <Database size={13} /> Загрузить public/data/lemmas-en-42k.tsv
            </button>
          )}
          <button type="button" className="btn-secondary sm" onClick={onExportTsv}>
            <Download size={13} /> Экспорт текущей базы (.tsv)
          </button>
          <button
            type="button"
            className="btn-ghost-xs"
            onClick={() =>
              platform.downloadTextFile(
                getLemmaCsvTemplate(),
                'vibebox-lemmas-template.tsv',
                'text/tab-separated-values;charset=utf-8'
              )
            }
          >
            Шаблон TSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".tsv,.csv,.json,.jsonl,.tei,.xml,.txt"
            hidden
            onChange={onBulkFile}
          />
          {!confirmResetDb ? (
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() => setConfirmResetDb(true)}
            >
              <RotateCcw size={12} /> Сбросить импорт
            </button>
          ) : (
            <div className="confirm-inline">
              <span>Оставить стартовые {ENGLISH_STARTER_LEMMAS.length}?</span>
              <button
                type="button"
                className="btn-danger-xs"
                onClick={async () => {
                  await onResetDb();
                  setConfirmResetDb(false);
                }}
              >
                Да
              </button>
              <button
                type="button"
                className="btn-ghost-xs"
                onClick={() => setConfirmResetDb(false)}
              >
                Отмена
              </button>
            </div>
          )}
        </div>

        {importBusy && importProgress && (
          <div className="update-progress">
            <div className="field-label-row">
              <span className="field-hint">
                Записано в IndexedDB: {importProgress.done.toLocaleString('ru-RU')} /{' '}
                {importProgress.total.toLocaleString('ru-RU')}
              </span>
              <span className="val-badge">{importProgress.pct}%</span>
            </div>
            <div className="prog-bar">
              <div className="prog-fill" style={{ width: `${importProgress.pct}%` }} />
            </div>
          </div>
        )}
      </div>

      <form className="data-card" onSubmit={handleSubmit}>
        <strong>Добавить свою лемму вручную</strong>
        <div className="form-row-2">
          <div className="field-group">
            <label>Слово / лемма (EN)</label>
            <input
              type="text"
              value={newWord.lemma}
              onChange={(e) => setNewWord((p) => ({ ...p, lemma: e.target.value }))}
              placeholder="например: resilient"
              required
            />
          </div>
          <div className="field-group">
            <label>Перевод (RU)</label>
            <input
              type="text"
              value={newWord.translation}
              onChange={(e) => setNewWord((p) => ({ ...p, translation: e.target.value }))}
              placeholder="например: устойчивый"
              required
            />
          </div>
        </div>
        <div className="form-row-3">
          <div className="field-group">
            <label>Транскрипция IPA</label>
            <input
              type="text"
              value={newWord.ipa}
              onChange={(e) => setNewWord((p) => ({ ...p, ipa: e.target.value }))}
              placeholder="/rɪˈzɪliənt/"
            />
          </div>
          <div className="field-group">
            <label>Часть речи</label>
            <select
              value={newWord.pos}
              onChange={(e) => setNewWord((p) => ({ ...p, pos: e.target.value }))}
            >
              <option value="noun">noun (сущ.)</option>
              <option value="verb">verb (глагол)</option>
              <option value="adj">adj (прил.)</option>
              <option value="adv">adv (наречие)</option>
              <option value="phrase">phrase (фраза)</option>
              <option value="word">word</option>
            </select>
          </div>
          <div className="field-group">
            <label>Уровень CEFR</label>
            <select
              value={newWord.level}
              onChange={(e) => setNewWord((p) => ({ ...p, level: e.target.value }))}
            >
              {CEFR_LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field-group">
          <label>Пример предложения (необязательно)</label>
          <input
            type="text"
            value={newWord.example}
            onChange={(e) => setNewWord((p) => ({ ...p, example: e.target.value }))}
            placeholder="This architecture is clean and resilient."
          />
        </div>
        <div>
          <button type="submit" className="btn-primary sm">
            <Plus size={13} /> Добавить слово
          </button>
        </div>
      </form>

      {importStatus && (
        <div className={`status-box ${importStatus.type}`}>
          {importStatus.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>{importStatus.msg}</span>
        </div>
      )}
    </div>
  );
}

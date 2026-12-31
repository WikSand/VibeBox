import { useRef, useState } from 'react';
import { AlertCircle, Download, Upload } from 'lucide-react';
import { isValidProgressBackup } from '@/services/storage';
import type { UserProgress } from '@/types';

export default function DataTab({
  customCoursesCount,
  onExportBackup,
  onImportBackup,
  onExportCoursesOnly,
}: {
  customCoursesCount: number;
  onExportBackup: () => void;
  onImportBackup: (imported: Partial<UserProgress>) => void;
  onExportCoursesOnly: () => void;
}) {
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState('');

  return (
    <div className="stack-15">
      {importError && (
        <div className="status-box err">
          <AlertCircle size={15} />
          <span>{importError}</span>
        </div>
      )}

      <div className="data-card">
        <div>
          <strong>Полная резервная копия</strong>
          <p>
            Включает прогресс, XP, сохранённый код, настройки оформления и все пользовательские
            курсы ({customCoursesCount}). API-ключ Gemini в файл не попадает.
          </p>
        </div>
        <div className="backup-actions">
          <button type="button" className="btn-secondary sm" onClick={onExportBackup}>
            <Download size={13} /> Экспорт JSON
          </button>
          <button
            type="button"
            className="btn-secondary sm"
            onClick={() => backupInputRef.current?.click()}
          >
            <Upload size={13} /> Импорт JSON
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept=".json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                setImportError('');
                try {
                  const parsed = JSON.parse(String(reader.result));
                  if (!isValidProgressBackup(parsed)) {
                    setImportError('Выбранный JSON-файл не является корректной резервной копией прогресса.');
                    return;
                  }
                  onImportBackup(parsed as Partial<UserProgress>);
                } catch {
                  setImportError('Некорректный JSON-файл резервной копии.');
                }
              };
              reader.readAsText(f);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="data-card">
        <div>
          <strong>Пакет пользовательских курсов ({customCoursesCount})</strong>
          <p>
            Выгрузите только созданные вами курсы, чтобы поделиться с друзьями или перенести на
            другой ПК.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary sm"
          disabled={customCoursesCount === 0}
          onClick={onExportCoursesOnly}
        >
          <Download size={13} /> Экспортировать курсы
        </button>
      </div>
    </div>
  );
}

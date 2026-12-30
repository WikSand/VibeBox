import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  Trash2,
  Volume2,
  Zap,
} from 'lucide-react';
import { LEMMA_BANDS, type NormalizedLemma } from '@/services/lemmaDb';
import { formatSrsInterval, isSrsDue, isSrsMastered } from '@/services/srs';
import type { SrsEntry } from '@/types';

const PAGE_SIZE = 50;
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

interface DictionaryBrowseTabProps {
  loading: boolean;
  filtered: NormalizedLemma[];
  pageItems: NormalizedLemma[];
  safePage: number;
  totalPages: number;
  queryInput: string;
  levelFilter: string;
  bandFilter: string;
  statusFilter: string;
  lemmaSrs: Record<string, SrsEntry>;
  next20Unstudied: NormalizedLemma[];
  now: number;
  onQueryChange: (q: string) => void;
  onLevelChange: (lv: string) => void;
  onBandChange: (band: string) => void;
  onStatusChange: (status: string) => void;
  onPageChange: (page: number) => void;
  onSpeak: (text: string) => void;
  onAddToSrs?: (w: NormalizedLemma) => void;
  onAddBatchToSrs?: (list: NormalizedLemma[]) => void;
  onDeleteLemma: (id: string) => void;
}

export default function DictionaryBrowseTab({
  loading,
  filtered,
  pageItems,
  safePage,
  totalPages,
  queryInput,
  levelFilter,
  bandFilter,
  statusFilter,
  lemmaSrs,
  next20Unstudied,
  now,
  onQueryChange,
  onLevelChange,
  onBandChange,
  onStatusChange,
  onPageChange,
  onSpeak,
  onAddToSrs,
  onAddBatchToSrs,
  onDeleteLemma,
}: DictionaryBrowseTabProps) {
  return (
    <>
      <div className="dict-filters">
        <div className="search-box lg" style={{ flex: 1, minWidth: 220 }}>
          <Search size={14} />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Мгновенный поиск по слову, переводу или примеру…"
          />
        </div>
        <select
          className="dict-select"
          value={levelFilter}
          onChange={(e) => onLevelChange(e.target.value)}
        >
          <option value="ALL">Все уровни CEFR</option>
          {CEFR_LEVELS.map((lv) => (
            <option key={lv} value={lv}>
              Уровень {lv}
            </option>
          ))}
        </select>
        <select
          className="dict-select"
          value={bandFilter}
          onChange={(e) => onBandChange(e.target.value)}
        >
          {LEMMA_BANDS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
        <select
          className="dict-select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="ALL">Любой статус</option>
          <option value="DUE">К повторению сегодня</option>
          <option value="LEARNING">В процессе (SRS)</option>
          <option value="MASTERED">Изученные</option>
          <option value="NEW">Новые</option>
        </select>
        {next20Unstudied.length > 0 && onAddBatchToSrs && (
          <button
            type="button"
            className="btn-primary sm"
            onClick={() => onAddBatchToSrs(next20Unstudied)}
            title="Взять следующие 20 новых лемм из текущего фильтра в очередь повторения SRS"
          >
            <Zap size={13} /> +{next20Unstudied.length} в SRS
          </button>
        )}
      </div>

      {loading ? (
        <div className="empty-hint lg">
          <Loader2 size={18} className="spin" /> Загрузка базы лемм…
        </div>
      ) : pageItems.length === 0 ? (
        <div className="empty-hint lg">По выбранным фильтрам леммы не найдены.</div>
      ) : (
        <>
          <div className="dict-list">
            {pageItems.map((w) => {
              const srs = lemmaSrs[w.id];
              const mastered = isSrsMastered(srs);
              const due = isSrsDue(srs, now);
              return (
                <div key={w.id} className={`dict-row ${mastered ? 'mastered' : ''}`}>
                  <span className="dict-rank">#{w.rank}</span>
                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => onSpeak(w.lemma)}
                    title="Озвучить"
                  >
                    <Volume2 size={14} />
                  </button>
                  <div className="dict-main">
                    <div className="dict-word-line">
                      <strong>{w.lemma}</strong>
                      {w.ipa && <span className="lemma-ipa">{w.ipa}</span>}
                      <span className="lemma-pos">{w.pos}</span>
                      <span className={`cefr-pill ${w.level.toLowerCase()}`}>{w.level}</span>
                    </div>
                    <div className="dict-tr">{w.translation}</div>
                    {w.example && (
                      <button
                        type="button"
                        className="lemma-ex-btn"
                        onClick={() => onSpeak(w.example)}
                      >
                        <Volume2 size={11} />
                        <span>
                          {w.example}
                          {w.exampleRu ? ` — ${w.exampleRu}` : ''}
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="dict-row-right">
                    {srs ? (
                      <span className={`srs-pill ${mastered ? 'ok' : due ? 'due' : ''}`}>
                        {mastered
                          ? `Изучено · ${formatSrsInterval(srs.interval)}`
                          : due
                          ? 'Повторить'
                          : `Через ${formatSrsInterval(srs.interval)}`}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn-ghost-xs"
                        onClick={() => onAddToSrs?.(w)}
                      >
                        <Plus size={12} /> В SRS
                      </button>
                    )}
                    {w.source !== 'core' && (
                      <button
                        type="button"
                        className="icon-btn-sm"
                        onClick={() => onDeleteLemma(w.id)}
                        title="Удалить лемму"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dict-pager">
            <span>
              Показано {safePage * PAGE_SIZE + 1}–
              {Math.min(filtered.length, (safePage + 1) * PAGE_SIZE)} из{' '}
              {filtered.length.toLocaleString('ru-RU')}
            </span>
            <div className="dict-pager-btns">
              <button
                type="button"
                className="btn-secondary sm"
                disabled={safePage === 0}
                onClick={() => onPageChange(Math.max(0, safePage - 1))}
              >
                <ChevronLeft size={14} /> Назад
              </button>
              <span className="lesson-nav-counter">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                className="btn-secondary sm"
                disabled={safePage >= totalPages - 1}
                onClick={() => onPageChange(Math.min(totalPages - 1, safePage + 1))}
              >
                Вперёд <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

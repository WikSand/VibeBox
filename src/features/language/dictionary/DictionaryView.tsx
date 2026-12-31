import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BookMarked, Database, Layers, Upload, Volume2 } from 'lucide-react';
import {
  LEMMA_BANDS,
  LEMMA_TARGET_GOAL,
  addOrUpdateLemma,
  bulkImportLemmas,
  clearImportedLemmas,
  deleteLemmaById,
  exportLemmasToTsv,
  getAllLemmasFast,
  hasLocalBundledPack,
  parseLemmaFileText,
  tryFetchLocalBundledPack,
  type NormalizedLemma,
} from '@/services/lemmaDb';
import { ENGLISH_STARTER_LEMMAS } from '@/content/englishStarterLemmas';
import { isSrsDue, isSrsMastered } from '@/services/srs';
import { speakText, stopSpeech } from '@/services/tts';
import { platform } from '@/platform';
import type { SrsEntry } from '@/types';
import DictionaryBrowseTab from './DictionaryBrowseTab';
import DictionarySrsTab from './DictionarySrsTab';
import DictionaryManageTab from './DictionaryManageTab';

const PAGE_SIZE = 50;
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

interface DictionaryViewProps {
  lemmaSrs?: Record<string, SrsEntry>;
  onReviewLemma?: (lemmaId: string, quality: number) => void;
  onAddToSrs?: (w: NormalizedLemma) => void;
  onAddBatchToSrs?: (list: NormalizedLemma[]) => void;
  onRemoveLemmaSrs?: (lemmaId: string) => void;
  onLemmasChanged?: () => void;
}

export default function DictionaryView({
  lemmaSrs = {},
  onReviewLemma,
  onAddToSrs,
  onAddBatchToSrs,
  onRemoveLemmaSrs,
  onLemmasChanged,
}: DictionaryViewProps) {
  const [tab, setTab] = useState<'browse' | 'srs' | 'import'>('browse');
  const [lemmas, setLemmas] = useState<NormalizedLemma[]>([]);
  const [loading, setLoading] = useState(true);

  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [bandFilter, setBandFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [slowSpeech, setSlowSpeech] = useState(false);

  const [srsFlipped, setSrsFlipped] = useState(false);
  const [hasBundled42k, setHasBundled42k] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [importBusy, setImportBusy] = useState(false);
  const [importProgress, setImportProgress] = useState<{
    done: number;
    total: number;
    pct: number;
  } | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setQuery(queryInput), 160);
    return () => clearTimeout(t);
  }, [queryInput]);

  const reloadLemmas = useCallback(
    async (force = false) => {
      setLoading(true);
      try {
        const list = await getAllLemmasFast(force);
        setLemmas(list);
        onLemmasChanged?.();
      } finally {
        setLoading(false);
      }
    },
    [onLemmasChanged]
  );

  useEffect(() => {
    reloadLemmas(false).then(() => {
      hasLocalBundledPack()
        .then((ok) => setHasBundled42k(ok))
        .catch(() => {});
    });
    const timer = setInterval(() => setNowTick(Date.now()), 60000);
    return () => {
      clearInterval(timer);
      stopSpeech();
    };
  }, [reloadLemmas]);

  const now = nowTick;
  const srsCounts = useMemo(() => {
    let due = 0;
    let mastered = 0;
    let learning = 0;
    const byLevel: Record<string, { total: number; mastered: number }> = {
      A1: { total: 0, mastered: 0 },
      A2: { total: 0, mastered: 0 },
      B1: { total: 0, mastered: 0 },
      B2: { total: 0, mastered: 0 },
      C1: { total: 0, mastered: 0 },
      C2: { total: 0, mastered: 0 },
    };
    for (const w of lemmas) {
      if (byLevel[w.level]) byLevel[w.level].total += 1;
      const entry = lemmaSrs[w.id];
      if (!entry) continue;
      if (isSrsMastered(entry)) {
        mastered += 1;
        if (byLevel[w.level]) byLevel[w.level].mastered += 1;
      } else {
        learning += 1;
      }
      if (isSrsDue(entry, now)) due += 1;
    }
    return { due, mastered, learning, totalInSrs: mastered + learning, byLevel };
  }, [lemmas, lemmaSrs, now]);

  const dueQueue = useMemo(() => {
    const due = lemmas.filter((w) => isSrsDue(lemmaSrs[w.id], now));
    if (due.length > 0) return due;
    return lemmas.filter((w) => !lemmaSrs[w.id]).slice(0, 20);
  }, [lemmas, lemmaSrs, now]);

  const activeSrsCard = dueQueue[0] || null;
  const activeSrsIsNew = activeSrsCard ? !lemmaSrs[activeSrsCard.id] : false;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const band = LEMMA_BANDS.find((b) => b.id === bandFilter) || LEMMA_BANDS[0];
    return lemmas.filter((w) => {
      if (levelFilter !== 'ALL' && w.level !== levelFilter) return false;
      if (band.id !== 'ALL' && (w.rank < band.min || w.rank > band.max)) return false;
      const entry = lemmaSrs[w.id];
      if (statusFilter === 'DUE' && !isSrsDue(entry, now)) return false;
      if (statusFilter === 'MASTERED' && !isSrsMastered(entry)) return false;
      if (statusFilter === 'LEARNING' && (!entry || isSrsMastered(entry))) return false;
      if (statusFilter === 'NEW' && entry) return false;
      if (q) {
        return (
          w.lemmaLower.includes(q) ||
          w.translationLower.includes(q) ||
          (w.example && w.example.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [lemmas, query, levelFilter, bandFilter, statusFilter, lemmaSrs, now]);

  useEffect(() => {
    setPage(0);
  }, [query, levelFilter, bandFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = useMemo(
    () => filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE),
    [filtered, safePage]
  );

  const next20Unstudied = useMemo(
    () => filtered.filter((w) => !lemmaSrs[w.id]).slice(0, 20),
    [filtered, lemmaSrs]
  );

  const speak = (text: string) => {
    speakText(text, { lang: 'en-US', rate: slowSpeech ? 0.72 : 0.98 });
  };

  const handleAddSingle = async (newWord: {
    lemma: string;
    translation: string;
    ipa: string;
    pos: string;
    level: string;
    example: string;
  }) => {
    setImportStatus(null);
    try {
      const saved = await addOrUpdateLemma(newWord);
      onAddToSrs?.(saved);
      await reloadLemmas(true);
      setImportStatus({ type: 'ok', msg: `Лемма «${saved.lemma}» добавлена в словарь и SRS.` });
      return true;
    } catch (err) {
      setImportStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Не удалось добавить слово.',
      });
      return false;
    }
  };

  const runTextImport = async (rawText: string, sourceName: string) => {
    setImportBusy(true);
    setImportProgress({ done: 0, total: 1, pct: 5 });
    setImportStatus(null);
    try {
      const parsed = parseLemmaFileText(rawText, sourceName);
      const res = await bulkImportLemmas(parsed, setImportProgress);
      await reloadLemmas(true);
      setImportStatus({
        type: 'ok',
        msg: `Импортировано ${res.imported.toLocaleString('ru-RU')} лемм в локальную базу IndexedDB!`,
      });
    } catch (err) {
      setImportStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Ошибка чтения файла словаря.',
      });
    } finally {
      setImportBusy(false);
      setImportProgress(null);
    }
  };

  const handleBulkFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportBusy(true);
    setImportProgress({ done: 0, total: 1, pct: 3 });
    setImportStatus(null);
    const reader = new FileReader();
    reader.onload = () => {
      runTextImport(String(reader.result), file.name);
    };
    reader.onerror = () => {
      setImportBusy(false);
      setImportStatus({ type: 'err', msg: 'Не удалось прочитать выбранный файл.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadBundled42k = async () => {
    const text = await tryFetchLocalBundledPack();
    if (!text) {
      setImportStatus({
        type: 'err',
        msg: 'Файл public/data/lemmas-en-42k.tsv не найден. Запустите download-42k-lemmas.bat в папке проекта.',
      });
      return;
    }
    await runTextImport(text, 'lemmas-en-42k.tsv');
  };

  const handleExportTsv = async () => {
    const tsv = await exportLemmasToTsv();
    platform.downloadTextFile(
      tsv,
      `vibebox-lemmas-${lemmas.length}.tsv`,
      'text/tab-separated-values;charset=utf-8'
    );
  };

  const handleResetDb = async () => {
    await clearImportedLemmas(ENGLISH_STARTER_LEMMAS);
    await reloadLemmas(true);
    setImportStatus({
      type: 'ok',
      msg: `База сброшена к встроенным ${ENGLISH_STARTER_LEMMAS.length} леммам.`,
    });
  };

  const handleRateSrs = (quality: number) => {
    if (!activeSrsCard) return;
    onReviewLemma?.(activeSrsCard.id, quality);
    setSrsFlipped(false);
    setNowTick(Date.now());
  };

  const goalPct = Math.min(100, Math.round((lemmas.length / LEMMA_TARGET_GOAL) * 1000) / 10);

  return (
    <div className="view-shell">
      <div className="subnav-bar">
        <button
          type="button"
          className={`subnav-btn ${tab === 'browse' ? 'active' : ''}`}
          onClick={() => setTab('browse')}
        >
          <BookMarked size={14} />
          <span>База лемм ({lemmas.length.toLocaleString('ru-RU')})</span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${tab === 'srs' ? 'active' : ''}`}
          onClick={() => {
            setTab('srs');
            setSrsFlipped(false);
            setNowTick(Date.now());
          }}
        >
          <Layers size={14} />
          <span>Повторение SRS {srsCounts.due > 0 ? `(${srsCounts.due})` : ''}</span>
        </button>
        <button
          type="button"
          className={`subnav-btn ${tab === 'import' ? 'active' : ''}`}
          onClick={() => setTab('import')}
        >
          <Upload size={14} />
          <span>Пакет 42 000 лемм</span>
        </button>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className={`btn-ghost-xs ${slowSpeech ? 'active' : ''}`}
            onClick={() => setSlowSpeech((s) => !s)}
            title="Скорость офлайн-озвучки"
          >
            <Volume2 size={12} /> {slowSpeech ? 'Озвучка 0.7×' : 'Озвучка 1.0×'}
          </button>
        </div>
      </div>

      <div className="dict-shell">
        <div className="dict-container">
          <div className="dict-goal-card">
            <div className="dict-goal-top">
              <div>
                <strong>
                  Словарь английских лемм: {lemmas.length.toLocaleString('ru-RU')} /{' '}
                  {LEMMA_TARGET_GOAL.toLocaleString('ru-RU')} ({goalPct}%)
                </strong>
                <span>
                  Изучено: {srsCounts.mastered} · В процессе: {srsCounts.learning} · На сегодня:{' '}
                  {srsCounts.due}
                </span>
              </div>
              <div className="backup-actions">
                {hasBundled42k && lemmas.length < 10000 && (
                  <button
                    type="button"
                    className="btn-primary sm"
                    disabled={importBusy}
                    onClick={handleLoadBundled42k}
                  >
                    <Database size={13} /> Загрузить локальный пакет 42K
                  </button>
                )}
                {lemmas.length < LEMMA_TARGET_GOAL && tab !== 'import' && (
                  <button
                    type="button"
                    className="btn-secondary sm"
                    onClick={() => setTab('import')}
                  >
                    <Upload size={13} /> Подключить 42 000 лемм
                  </button>
                )}
              </div>
            </div>

            <div className="prog-bar">
              <div className="prog-fill" style={{ width: `${Math.max(1, goalPct)}%` }} />
            </div>

            <div className="cefr-breakdown-row">
              {CEFR_LEVELS.map((lv) => {
                const st = srsCounts.byLevel[lv];
                const active = levelFilter === lv && tab === 'browse';
                return (
                  <button
                    key={lv}
                    type="button"
                    className={`cefr-stat-chip ${lv.toLowerCase()} ${active ? 'active' : ''}`}
                    onClick={() => {
                      setTab('browse');
                      setLevelFilter((prev) => (prev === lv ? 'ALL' : lv));
                    }}
                    title={`Фильтровать уровень ${lv} (${st.mastered} изучено из ${st.total})`}
                  >
                    <strong>{lv}</strong>
                    <span>
                      {st.mastered}/{st.total.toLocaleString('ru-RU')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {tab === 'browse' && (
            <DictionaryBrowseTab
              loading={loading}
              filtered={filtered}
              pageItems={pageItems}
              safePage={safePage}
              totalPages={totalPages}
              queryInput={queryInput}
              levelFilter={levelFilter}
              bandFilter={bandFilter}
              statusFilter={statusFilter}
              lemmaSrs={lemmaSrs}
              next20Unstudied={next20Unstudied}
              now={now}
              onQueryChange={setQueryInput}
              onLevelChange={setLevelFilter}
              onBandChange={setBandFilter}
              onStatusChange={setStatusFilter}
              onPageChange={setPage}
              onSpeak={speak}
              onAddToSrs={onAddToSrs}
              onAddBatchToSrs={onAddBatchToSrs}
              onDeleteLemma={async (id) => {
                await deleteLemmaById(id);
                onRemoveLemmaSrs?.(id);
                await reloadLemmas(true);
              }}
            />
          )}

          {tab === 'srs' && (
            <DictionarySrsTab
              activeSrsCard={activeSrsCard}
              activeSrsIsNew={activeSrsIsNew}
              dueCount={dueQueue.length}
              srsFlipped={srsFlipped}
              onFlip={() => setSrsFlipped(true)}
              onRate={handleRateSrs}
              onSpeak={speak}
            />
          )}

          {tab === 'import' && (
            <DictionaryManageTab
              hasBundled42k={hasBundled42k}
              importBusy={importBusy}
              importProgress={importProgress}
              importStatus={importStatus}
              onBulkFile={handleBulkFile}
              onLoadBundled42k={handleLoadBundled42k}
              onExportTsv={handleExportTsv}
              onResetDb={handleResetDb}
              onAddSingle={handleAddSingle}
            />
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  Volume2,
  Plus,
  Upload,
  Download,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  BookMarked,
  Layers,
  ChevronLeft,
  ChevronRight,
  Trash2,
  AlertCircle,
  Loader2,
  Eye,
  Database,
  Zap,
} from 'lucide-react';
import {
  LEMMA_BANDS,
  LEMMA_TARGET_GOAL,
  getAllLemmasFast,
  addOrUpdateLemma,
  bulkImportLemmas,
  clearImportedLemmas,
  deleteLemmaById,
  parseLemmaFileText,
  getLemmaCsvTemplate,
  exportLemmasToTsv,
  tryFetchLocalBundledPack,
} from '../../services/lemmaDb';
import { ENGLISH_STARTER_LEMMAS } from '../../data/englishExtraLemmas';
import { isSrsDue, isSrsMastered, formatSrsInterval } from '../../services/srs';
import { speakText } from '../../services/tts';

const PAGE_SIZE = 50;
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function triggerTextDownload(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DictionaryView({
  lemmaSrs = {},
  onReviewLemma,
  onAddToSrs,
  onAddBatchToSrs,
  onLemmasChanged,
}) {
  const [tab, setTab] = useState('browse');
  const [lemmas, setLemmas] = useState([]);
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

  const [newWord, setNewWord] = useState({
    lemma: '',
    translation: '',
    ipa: '',
    pos: 'word',
    level: 'A2',
    example: '',
  });
  const [importBusy, setImportBusy] = useState(false);
  const [importProgress, setImportProgress] = useState(null);
  const [importStatus, setImportStatus] = useState(null);
  const [confirmResetDb, setConfirmResetDb] = useState(false);
  const fileRef = useRef(null);

  // Debounce search for silky-smooth typing with 42,000+ rows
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
    reloadLemmas(false);
    tryFetchLocalBundledPack()
      .then((txt) => setHasBundled42k(Boolean(txt)))
      .catch(() => {});
  }, [reloadLemmas]);

  const now = Date.now();
  const srsCounts = useMemo(() => {
    let due = 0;
    let mastered = 0;
    let learning = 0;
    const byLevel = {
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

  const speak = (text) => {
    speakText(text, { lang: 'en-US', rate: slowSpeech ? 0.72 : 0.98 });
  };

  const handleAddSingle = async (e) => {
    e.preventDefault();
    setImportStatus(null);
    try {
      const saved = await addOrUpdateLemma(newWord);
      setNewWord({ lemma: '', translation: '', ipa: '', pos: 'word', level: 'A2', example: '' });
      onAddToSrs?.(saved);
      await reloadLemmas(true);
      setImportStatus({ type: 'ok', msg: `Лемма «${saved.lemma}» добавлена в словарь и SRS.` });
    } catch (err) {
      setImportStatus({ type: 'err', msg: err.message });
    }
  };

  const runTextImport = async (rawText, sourceName) => {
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
      setImportStatus({ type: 'err', msg: err.message || 'Ошибка чтения файла словаря.' });
    } finally {
      setImportBusy(false);
      setImportProgress(null);
    }
  };

  const handleBulkFile = (e) => {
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
    triggerTextDownload(
      tsv,
      `vibebox-lemmas-${lemmas.length}.tsv`,
      'text/tab-separated-values;charset=utf-8'
    );
  };

  const handleRateSrs = (quality) => {
    if (!activeSrsCard) return;
    onReviewLemma?.(activeSrsCard.id, quality);
    setSrsFlipped(false);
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

            {/* CEFR Breakdown Strip */}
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
            <>
              <div className="dict-filters">
                <div className="search-box lg" style={{ flex: 1, minWidth: 220 }}>
                  <Search size={14} />
                  <input
                    type="text"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="Мгновенный поиск по слову, переводу или примеру…"
                  />
                </div>
                <select
                  className="dict-select"
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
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
                  onChange={(e) => setBandFilter(e.target.value)}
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
                  onChange={(e) => setStatusFilter(e.target.value)}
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
                            onClick={() => speak(w.lemma)}
                            title="Озвучить"
                          >
                            <Volume2 size={14} />
                          </button>
                          <div className="dict-main">
                            <div className="dict-word-line">
                              <strong>{w.lemma}</strong>
                              {w.ipa && <span className="lemma-ipa">{w.ipa}</span>}
                              <span className="lemma-pos">{w.pos}</span>
                              <span className={`cefr-pill ${w.level.toLowerCase()}`}>
                                {w.level}
                              </span>
                            </div>
                            <div className="dict-tr">{w.translation}</div>
                            {w.example && (
                              <button
                                type="button"
                                className="lemma-ex-btn"
                                onClick={() => speak(w.example)}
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
                                onClick={async () => {
                                  await deleteLemmaById(w.id);
                                  await reloadLemmas(true);
                                }}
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
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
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
                        onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      >
                        Вперёд <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {tab === 'srs' && (
            <div className="srs-stage">
              {!activeSrsCard ? (
                <div className="flash-done-box">
                  <Sparkles size={28} className="accent-emerald" />
                  <h3>На сегодня все повторения выполнены!</h3>
                  <p>
                    Нажмите «+20 в SRS» во вкладке «База лемм», чтобы взять новую порцию слов.
                  </p>
                </div>
              ) : (
                <div className="srs-card-wrap">
                  <div className="srs-card">
                    <div className="flash-prompt-top">
                      <span className={`cefr-pill ${activeSrsCard.level.toLowerCase()}`}>
                        {activeSrsCard.level} · #{activeSrsCard.rank}
                      </span>
                      <span className="flash-counter">
                        {activeSrsIsNew ? 'Новое слово' : `Осталось на сегодня: ${dueQueue.length}`}
                      </span>
                    </div>

                    <div className="srs-front">
                      <div className="flash-term">{activeSrsCard.lemma}</div>
                      {activeSrsCard.ipa && <div className="srs-ipa">{activeSrsCard.ipa}</div>}
                      <div className="srs-audio-row">
                        <button
                          type="button"
                          className="btn-secondary sm"
                          onClick={() => speakText(activeSrsCard.lemma, { lang: 'en-US', rate: 0.98 })}
                        >
                          <Volume2 size={14} /> Произнести
                        </button>
                        <button
                          type="button"
                          className="btn-ghost-xs"
                          onClick={() => speakText(activeSrsCard.lemma, { lang: 'en-US', rate: 0.68 })}
                        >
                          Медленно 0.7×
                        </button>
                      </div>
                    </div>

                    {srsFlipped ? (
                      <div className="srs-back">
                        <div className="srs-translation">{activeSrsCard.translation}</div>
                        {activeSrsCard.example && (
                          <div className="srs-example">
                            <button
                              type="button"
                              className="icon-btn-sm"
                              onClick={() => speak(activeSrsCard.example)}
                            >
                              <Volume2 size={13} />
                            </button>
                            <div>
                              <strong>{activeSrsCard.example}</strong>
                              {activeSrsCard.exampleRu && <span>{activeSrsCard.exampleRu}</span>}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary lg"
                        onClick={() => setSrsFlipped(true)}
                      >
                        <Eye size={15} /> Показать перевод
                      </button>
                    )}
                  </div>

                  {srsFlipped && (
                    <div className="srs-rating-grid">
                      <button
                        type="button"
                        className="srs-rate again"
                        onClick={() => handleRateSrs(0)}
                      >
                        <strong>Снова</strong>
                        <span>через 10 мин</span>
                      </button>
                      <button
                        type="button"
                        className="srs-rate hard"
                        onClick={() => handleRateSrs(1)}
                      >
                        <strong>Сложно</strong>
                        <span>через 1 дн.</span>
                      </button>
                      <button
                        type="button"
                        className="srs-rate good"
                        onClick={() => handleRateSrs(2)}
                      >
                        <strong>Хорошо</strong>
                        <span>+5 XP при закреплении</span>
                      </button>
                      <button
                        type="button"
                        className="srs-rate easy"
                        onClick={() => handleRateSrs(3)}
                      >
                        <strong>Легко</strong>
                        <span>длинный интервал</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'import' && (
            <div className="stack-15">
              <div className="data-card">
                <div>
                  <strong>Сборка реального словаря на 42 000 английских лемм (в 1 клик)</strong>
                  <p>
                    В папке проекта лежит готовый скрипт <code>download-42k-lemmas.bat</code>. Он
                    автоматически скачивает открытый частотный корпус <strong>FrequencyWords</strong>{' '}
                    + английский <strong>Wiktionary (Kaikki)</strong> с IPA, частями речи и русскими
                    переводами, очищает мусор и собирает компактный <code>vibebox-en-42k.tsv</code>{' '}
                    (ранги 1–42 000, уровни A1–C2).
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
                      {importBusy ? 'Импорт в IndexedDB…' : 'Импортировать файл (.tsv/.csv/.json/.jsonl/.tei)'}
                    </span>
                  </button>
                  {hasBundled42k && (
                    <button
                      type="button"
                      className="btn-secondary sm"
                      disabled={importBusy}
                      onClick={handleLoadBundled42k}
                    >
                      <Database size={13} /> Загрузить public/data/lemmas-en-42k.tsv
                    </button>
                  )}
                  <button type="button" className="btn-secondary sm" onClick={handleExportTsv}>
                    <Download size={13} /> Экспорт текущей базы (.tsv)
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-xs"
                    onClick={() =>
                      triggerTextDownload(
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
                    onChange={handleBulkFile}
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
                          await clearImportedLemmas(ENGLISH_STARTER_LEMMAS);
                          await reloadLemmas(true);
                          setConfirmResetDb(false);
                          setImportStatus({
                            type: 'ok',
                            msg: `База сброшена к встроенным ${ENGLISH_STARTER_LEMMAS.length} леммам.`,
                          });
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

              <form className="data-card" onSubmit={handleAddSingle}>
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
                  {importStatus.type === 'ok' ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <AlertCircle size={15} />
                  )}
                  <span>{importStatus.msg}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

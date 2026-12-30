/**
 * High-capacity local Lemma Dictionary engine backed by IndexedDB.
 * Optimized for 42,000+ lemmas with in-memory sorted caching, chunked async writes,
 * and native parsers for TSV / CSV / JSON / Kaikki Wiktionary JSONL / FreeDict TEI XML.
 */
const DB_NAME = 'vibebox_lemmas_v1';
const DB_VERSION = 1;
const STORE_NAME = 'lemmas';

export const LEMMA_TARGET_GOAL = 42000;

export const LEMMA_BANDS = [
  { id: 'ALL', label: 'Все ранги', min: 1, max: 999999 },
  { id: '1-1000', label: 'Top 1–1 000 (A1)', min: 1, max: 1000 },
  { id: '1001-3000', label: '1 001–3 000 (A2)', min: 1001, max: 3000 },
  { id: '3001-6000', label: '3 001–6 000 (B1)', min: 3001, max: 6000 },
  { id: '6001-12000', label: '6 001–12 000 (B2)', min: 6001, max: 12000 },
  { id: '12001-24000', label: '12 001–24 000 (C1)', min: 12001, max: 24000 },
  { id: '24001-42000', label: '24 001–42 000+ (C2)', min: 24001, max: 999999 },
];

export function inferLevelFromRank(rank) {
  const r = Number(rank) || 0;
  if (r <= 1000) return 'A1';
  if (r <= 3000) return 'A2';
  if (r <= 6000) return 'B1';
  if (r <= 12000) return 'B2';
  if (r <= 24000) return 'C1';
  return 'C2';
}

export function normalizeLemmaRecord(raw, fallbackRank = 1) {
  const lemma = String(raw?.lemma || raw?.word || raw?.en || '').trim();
  const translation = String(raw?.translation || raw?.ru || raw?.meaning || '').trim();
  if (!lemma || !translation) return null;

  const rank = Math.max(1, Number(raw?.rank) || fallbackRank);
  const levelRaw = String(raw?.level || raw?.cefr || '').toUpperCase().trim();
  const level = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(levelRaw)
    ? levelRaw
    : inferLevelFromRank(rank);

  const slug = lemma
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = String(raw?.id || '').trim() || `en-${slug || rank}`;

  return {
    id,
    lemma,
    lemmaLower: lemma.toLowerCase(),
    translation,
    translationLower: translation.toLowerCase(),
    ipa: String(raw?.ipa || raw?.transcription || '').trim(),
    pos: String(raw?.pos || raw?.partOfSpeech || 'word').trim().toLowerCase(),
    level,
    rank,
    example: String(raw?.example || '').trim(),
    exampleRu: String(raw?.exampleRu || raw?.example_ru || '').trim(),
    source: String(raw?.source || 'imported'),
    lessonId: raw?.lessonId || null,
  };
}

let dbPromise = null;
let memoryFallback = new Map();
let cachedAll = null;

function invalidateCache() {
  cachedAll = null;
}

function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('rank', 'rank', { unique: false });
          store.createIndex('level', 'level', { unique: false });
          store.createIndex('lemmaLower', 'lemmaLower', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function ensureLemmasSeeded(seedList = []) {
  const db = await openDb();
  if (!db) {
    seedList.forEach((item, idx) => {
      const rec = normalizeLemmaRecord({ ...item, source: 'core' }, idx + 1);
      if (rec && !memoryFallback.has(rec.id)) memoryFallback.set(rec.id, rec);
    });
    invalidateCache();
    return { total: memoryFallback.size };
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    seedList.forEach((item, idx) => {
      const rec = normalizeLemmaRecord({ ...item, source: 'core' }, idx + 1);
      if (rec) store.put(rec);
    });
    tx.oncomplete = () => {
      invalidateCache();
      resolve({ ok: true });
    };
    tx.onerror = () => reject(tx.error || new Error('Ошибка инициализации базы лемм.'));
  });
}

export async function getAllLemmasFast(forceReload = false) {
  if (!forceReload && Array.isArray(cachedAll)) {
    return cachedAll;
  }
  const db = await openDb();
  if (!db) {
    cachedAll = Array.from(memoryFallback.values()).sort((a, b) => a.rank - b.rank);
    return cachedAll;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = req.result || [];
      list.sort((a, b) => (a.rank || 999999) - (b.rank || 999999));
      cachedAll = list;
      resolve(list);
    };
    req.onerror = () => reject(req.error || new Error('Не удалось прочитать словарь.'));
  });
}

export async function getLemmaSummary(forceReload = false) {
  const all = await getAllLemmasFast(forceReload);
  const byLevel = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
  let importedCount = 0;
  for (const item of all) {
    if (byLevel[item.level] !== undefined) byLevel[item.level] += 1;
    if (item.source !== 'core') importedCount += 1;
  }
  return {
    total: all.length,
    goal: LEMMA_TARGET_GOAL,
    pctOfGoal: Math.min(100, Math.round((all.length / LEMMA_TARGET_GOAL) * 1000) / 10),
    byLevel,
    importedCount,
  };
}

export async function addOrUpdateLemma(raw) {
  const all = await getAllLemmasFast();
  const rec = normalizeLemmaRecord({ ...raw, source: raw.source || 'custom' }, all.length + 1);
  if (!rec) throw new Error('Укажите слово (лемму) и перевод.');

  const db = await openDb();
  if (!db) {
    memoryFallback.set(rec.id, rec);
    invalidateCache();
    return rec;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(rec);
    tx.oncomplete = () => {
      invalidateCache();
      resolve(rec);
    };
    tx.onerror = () => reject(tx.error || new Error('Не удалось сохранить лемму.'));
  });
}

export async function deleteLemmaById(id) {
  const db = await openDb();
  if (!db) {
    memoryFallback.delete(id);
    invalidateCache();
    return true;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      invalidateCache();
      resolve(true);
    };
    tx.onerror = () => reject(tx.error);
  });
}

const nextTick = () => new Promise((r) => setTimeout(r, 0));

export async function bulkImportLemmas(rawItems = [], onProgress) {
  const seen = new Set();
  const normalized = [];
  for (let i = 0; i < rawItems.length; i++) {
    const rec = normalizeLemmaRecord(rawItems[i], i + 1);
    if (!rec || seen.has(rec.id)) continue;
    seen.add(rec.id);
    normalized.push(rec);
  }
  if (normalized.length === 0) {
    throw new Error('Не найдено ни одной валидной леммы (нужны поля lemma и translation).');
  }

  const db = await openDb();
  if (!db) {
    normalized.forEach((r) => memoryFallback.set(r.id, r));
    invalidateCache();
    onProgress?.({ done: normalized.length, total: normalized.length, pct: 100 });
    return { imported: normalized.length };
  }

  const CHUNK = 2000;
  for (let start = 0; start < normalized.length; start += CHUNK) {
    const slice = normalized.slice(start, start + CHUNK);
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const rec of slice) {
        store.put(rec);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Ошибка пакетного импорта в IndexedDB.'));
    });
    const done = Math.min(normalized.length, start + slice.length);
    onProgress?.({
      done,
      total: normalized.length,
      pct: Math.round((done / normalized.length) * 100),
    });
    await nextTick();
  }

  invalidateCache();
  return { imported: normalized.length };
}

export async function clearImportedLemmas(coreSeed = []) {
  const db = await openDb();
  if (!db) {
    memoryFallback.clear();
    invalidateCache();
    return ensureLemmasSeeded(coreSeed);
  }
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  invalidateCache();
  return ensureLemmasSeeded(coreSeed);
}

function parseKaikkiJsonl(lines, filename) {
  const items = [];
  const seen = new Set();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || !line.startsWith('{')) continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }
    const word = String(obj.word || '').trim();
    if (!word || !/^[a-zA-Z][a-zA-Z' -]{0,34}$/.test(word)) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;

    const ruWords = [];
    const pushTr = (list) => {
      if (!Array.isArray(list)) return;
      for (const t of list) {
        if ((t.lang_code === 'ru' || t.code === 'ru' || t.lang === 'Russian') && t.word) {
          const clean = String(t.word).trim();
          if (clean && !ruWords.includes(clean)) ruWords.push(clean);
          if (ruWords.length >= 3) break;
        }
      }
    };
    pushTr(obj.translations);
    if (ruWords.length < 3 && Array.isArray(obj.senses)) {
      for (const s of obj.senses) {
        pushTr(s.translations);
        if (ruWords.length >= 3) break;
      }
    }
    if (ruWords.length === 0) continue;

    let ipa = '';
    if (Array.isArray(obj.sounds)) {
      const hit = obj.sounds.find((s) => s && s.ipa);
      if (hit) ipa = String(hit.ipa).trim();
    }
    let example = '';
    if (Array.isArray(obj.senses)) {
      for (const s of obj.senses) {
        const ex = Array.isArray(s.examples) && s.examples.find((e) => e && e.text);
        if (ex) {
          example = String(ex.text).trim().slice(0, 180);
          break;
        }
      }
    }

    seen.add(key);
    const rank = items.length + 1;
    items.push({
      lemma: word,
      translation: ruWords.join(', '),
      ipa,
      pos: String(obj.pos || 'word').toLowerCase(),
      level: inferLevelFromRank(rank),
      rank,
      example,
      exampleRu: '',
      source: `import:${filename || 'kaikki'}`,
    });
  }
  return items;
}

function parseFreeDictTei(xmlText, filename) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const entries = doc.querySelectorAll('entry');
  const items = [];
  const seen = new Set();
  entries.forEach((entry) => {
    const orth = entry.querySelector('form > orth')?.textContent?.trim();
    if (!orth || seen.has(orth.toLowerCase())) return;
    const quotes = Array.from(entry.querySelectorAll('sense cit[type="trans"] quote, sense quote'))
      .map((q) => q.textContent.trim())
      .filter(Boolean);
    const uniqueRu = Array.from(new Set(quotes)).slice(0, 3);
    if (uniqueRu.length === 0) return;

    const pron = entry.querySelector('form > pron')?.textContent?.trim() || '';
    const pos = entry.querySelector('gramGrp > pos')?.textContent?.trim().toLowerCase() || 'word';
    seen.add(orth.toLowerCase());
    const rank = items.length + 1;
    items.push({
      lemma: orth,
      translation: uniqueRu.join(', '),
      ipa: pron ? (pron.startsWith('/') ? pron : `/${pron}/`) : '',
      pos,
      level: inferLevelFromRank(rank),
      rank,
      example: '',
      exampleRu: '',
      source: `import:${filename || 'freedict'}`,
    });
  });
  return items;
}

export function parseLemmaFileText(text = '', filename = '') {
  const trimmed = String(text || '').trim();
  if (!trimmed) throw new Error('Файл пустой.');

  const lowerName = String(filename || '').toLowerCase();

  // FreeDict TEI XML
  if (lowerName.endsWith('.tei') || lowerName.endsWith('.xml') || trimmed.startsWith('<?xml') || trimmed.startsWith('<TEI')) {
    return parseFreeDictTei(trimmed, filename);
  }

  // Kaikki Wiktionary JSONL
  if (lowerName.endsWith('.jsonl') || (trimmed.startsWith('{') && trimmed.includes('\n{'))) {
    const lines = trimmed.split(/\r?\n/);
    return parseKaikkiJsonl(lines, filename);
  }

  // JSON array or object { lemmas: [...] }
  if (lowerName.endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.lemmas)
      ? parsed.lemmas
      : null;
    if (!arr) throw new Error('JSON должен быть массивом объектов или содержать поле "lemmas".');
    return arr;
  }

  // TSV / CSV / TXT
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
  if (lines.length === 0) throw new Error('Не найдено строк для импорта.');

  const sample = lines[0];
  let sep = '\t';
  if (sample.includes('\t')) sep = '\t';
  else if (sample.includes(';')) sep = ';';
  else if (sample.includes(',')) sep = ',';
  else if (sample.includes(' - ')) sep = ' - ';

  let startIdx = 0;
  const firstCols = sample.split(sep).map((c) => c.trim().toLowerCase().replace(/^"|"$/g, ''));
  const hasRankFirst = ['rank', '#', 'freq', 'id'].includes(firstCols[0]);
  if (hasRankFirst || ['lemma', 'word', 'en', 'english', 'слово'].includes(firstCols[0])) {
    startIdx = 1;
  }

  const items = [];
  for (let i = startIdx; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 2) continue;

    if (hasRankFirst && cols.length >= 3) {
      const rank = Number(cols[0]) || items.length + 1;
      const lemma = cols[1];
      const translation = cols[2];
      if (!lemma || !translation) continue;
      items.push({
        lemma,
        translation,
        ipa: cols[3] || '',
        pos: cols[4] || 'word',
        level: cols[5] || inferLevelFromRank(rank),
        rank,
        example: cols[6] || '',
        exampleRu: cols[7] || '',
        source: `import:${filename || 'file'}`,
      });
    } else {
      const lemma = cols[0];
      const translation = cols[1];
      if (!lemma || !translation) continue;
      const rank = items.length + 1;
      items.push({
        lemma,
        translation,
        ipa: cols[2] || '',
        pos: cols[3] || 'word',
        level: cols[4] || inferLevelFromRank(rank),
        rank,
        example: cols[5] || '',
        exampleRu: cols[6] || '',
        source: `import:${filename || 'file'}`,
      });
    }
  }
  return items;
}

export async function exportLemmasToTsv() {
  const all = await getAllLemmasFast();
  const header = 'rank\tlemma\ttranslation\tipa\tpos\tlevel\texample\texampleRu';
  const cleanCell = (v) => String(v || '').replace(/[\t\r\n]+/g, ' ').trim();
  const rows = all.map((w) =>
    [w.rank, w.lemma, w.translation, w.ipa, w.pos, w.level, w.example, w.exampleRu]
      .map(cleanCell)
      .join('\t')
  );
  return [header, ...rows].join('\n');
}

export async function tryFetchLocalBundledPack() {
  try {
    const resp = await fetch('./data/lemmas-en-42k.tsv');
    if (!resp.ok) return null;
    const text = await resp.text();
    if (!text || text.length < 100 || text.trim().startsWith('<!doctype')) return null;
    return text;
  } catch {
    return null;
  }
}

export function getLemmaCsvTemplate() {
  return [
    'rank\tlemma\ttranslation\tipa\tpos\tlevel\texample\texampleRu',
    '1\tachieve\tдостигать\t/əˈtʃiːv/\tverb\tB1\tYou can achieve anything with daily practice.\tВы можете достичь чего угодно с ежедневной практикой.',
    '2\treliable\tнадёжный\t/rɪˈlaɪəbl/\tadj\tB1\tWe need a reliable local backup.\tНам нужна надёжная локальная копия.',
    '3\tschedule\tрасписание\t/ˈskedʒuːl/\tnoun\tA2\tMy study schedule is very flexible.\tМоё расписание занятий очень гибкое.',
  ].join('\n');
}

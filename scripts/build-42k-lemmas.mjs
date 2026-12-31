/**
 * VibeBox 42,000 English->Russian Lemmas Builder (Pure Node.js 20+, zero npm deps)
 *
 * Streams open-source FrequencyWords (en_50k.txt) + Kaikki Wiktionary English dump
 * (or any local .jsonl / .jsonl.gz / .tei / .csv / .tsv file), extracts up to 42,000
 * clean English lemmas with Russian translations, IPA, part of speech, CEFR level,
 * frequency rank, and example sentence, and writes `vibebox-en-42k.tsv` +
 * `public/data/lemmas-en-42k.tsv`.
 *
 * Usage:
 *   node scripts/build-42k-lemmas.mjs
 *   node scripts/build-42k-lemmas.mjs --limit=42000
 *   node scripts/build-42k-lemmas.mjs path/to/local-dictionary.jsonl.gz
 */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import readline from 'readline';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const FREQ_URLS = [
  'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt',
  'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2016/en/en_50k.txt',
];

const KAIKKI_URLS = [
  'https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl',
  'https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz',
];

const FREEDICT_URL =
  'https://raw.githubusercontent.com/freedict/fd-dictionaries/master/eng-rus/eng-rus.tei';

const args = process.argv.slice(2);
let LIMIT = 42000;
let LOCAL_FILE = '';
let FAST_MODE = false;

for (const a of args) {
  if (a.startsWith('--limit=')) {
    LIMIT = Math.max(500, Math.min(100000, Number(a.slice(8)) || 42000));
  } else if (a === '--fast') {
    FAST_MODE = true;
  } else if (!a.startsWith('--')) {
    LOCAL_FILE = path.resolve(a.replace(/^"|"$/g, ''));
  }
}

function inferLevel(rank) {
  if (rank <= 1000) return 'A1';
  if (rank <= 3000) return 'A2';
  if (rank <= 6000) return 'B1';
  if (rank <= 12000) return 'B2';
  if (rank <= 24000) return 'C1';
  return 'C2';
}

function cleanCell(v) {
  return String(v || '')
    .replace(/[\t\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function isGoodEnglishLemma(word) {
  if (!word || word.length < 2 || word.length > 32) return false;
  if (!/^[a-zA-Z][a-zA-Z' -]*[a-zA-Z]$/.test(word)) return false;
  if ((word.match(/ /g) || []).length > 2) return false;
  return true;
}

async function loadFrequencyMap() {
  const freqMap = new Map();
  for (const url of FREQ_URLS) {
    try {
      console.log(`[1/3] Загружаю частотный список слов (${path.basename(url)})...`);
      const resp = await fetch(url, { headers: { 'User-Agent': 'VibeBox/2.1' } });
      if (!resp.ok) continue;
      const text = await resp.text();
      const lines = text.split(/\r?\n/);
      let rank = 0;
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        const w = (parts[0] || '').toLowerCase();
        if (!w || !/^[a-z'-]+$/.test(w)) continue;
        if (!freqMap.has(w)) {
          rank += 1;
          freqMap.set(w, rank);
        }
      }
      if (freqMap.size > 5000) {
        console.log(`[1/3] Загружено ${freqMap.size.toLocaleString('ru-RU')} частотных рангов.`);
        return freqMap;
      }
    } catch {
      // try next mirror
    }
  }
  console.log('[1/3] Частотный список недоступен — ранги будут назначены по порядку словаря.');
  return freqMap;
}

function mergeCandidate(map, word, data, freqMap) {
  const key = word.toLowerCase();
  const prev = map.get(key);
  const freqRank = freqMap.get(key) || 900000 + map.size;

  if (!prev) {
    map.set(key, {
      lemma: word,
      translations: [...data.translations],
      ipa: data.ipa || '',
      pos: data.pos || 'word',
      example: data.example || '',
      freqRank,
    });
    return true;
  }

  for (const tr of data.translations) {
    if (prev.translations.length < 3 && !prev.translations.includes(tr)) {
      prev.translations.push(tr);
    }
  }
  if (!prev.ipa && data.ipa) prev.ipa = data.ipa;
  if (!prev.example && data.example) prev.example = data.example;
  return false;
}

async function streamKaikkiFromReadable(nodeReadable, lemmaMap, freqMap, upstreamReadable = null) {
  const rl = readline.createInterface({ input: nodeReadable, crlfDelay: Infinity });
  let scanned = 0;
  let lastPrint = Date.now();
  let streamError = null;
  const onErr = (err) => {
    streamError = err;
    rl.close();
  };
  upstreamReadable?.on('error', onErr);
  nodeReadable.on('error', onErr);

  try {
    for await (const line of rl) {
    scanned += 1;
    if (!line || line[0] !== '{') continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }

    const word = String(obj.word || '').trim();
    if (!isGoodEnglishLemma(word)) continue;

    // Extract Russian translations
    const ruList = [];
    const collectRu = (arr) => {
      if (!Array.isArray(arr)) return;
      for (const t of arr) {
        if (!t) continue;
        if (t.lang_code === 'ru' || t.code === 'ru' || t.lang === 'Russian') {
          const w = cleanCell(t.word);
          if (w && /[А-Яа-яЁё]/.test(w) && !ruList.includes(w)) {
            ruList.push(w);
            if (ruList.length >= 3) return;
          }
        }
      }
    };

    collectRu(obj.translations);
    if (ruList.length < 3 && Array.isArray(obj.senses)) {
      for (const s of obj.senses) {
        collectRu(s.translations);
        if (ruList.length >= 3) break;
      }
    }
    if (ruList.length === 0) continue;

    let ipa = '';
    if (Array.isArray(obj.sounds)) {
      const s = obj.sounds.find((x) => x && x.ipa);
      if (s) ipa = cleanCell(s.ipa);
    }

    let example = '';
    if (Array.isArray(obj.senses)) {
      for (const s of obj.senses) {
        if (Array.isArray(s.examples)) {
          const ex = s.examples.find((e) => e && e.text && e.text.length <= 150);
          if (ex) {
            example = cleanCell(ex.text);
            break;
          }
        }
      }
    }

    mergeCandidate(
      lemmaMap,
      word,
      {
        translations: ruList,
        ipa,
        pos: cleanCell(obj.pos || 'word').toLowerCase(),
        example,
      },
      freqMap
    );

    const now = Date.now();
    if (now - lastPrint > 1500) {
      lastPrint = now;
      process.stdout.write(
        `\r[2/3] Прочитано статей: ${scanned.toLocaleString('ru-RU')} | Собрано EN->RU лемм: ${lemmaMap.size.toLocaleString('ru-RU')} / ${LIMIT.toLocaleString('ru-RU')}   `
      );
    }

    // Stop early only in --fast mode once target reached
    if (FAST_MODE && lemmaMap.size >= LIMIT) {
      rl.close();
      nodeReadable.destroy?.();
      upstreamReadable?.destroy?.();
      break;
    }
  }
  if (streamError) {
    throw streamError;
  }
  } finally {
    upstreamReadable?.off?.('error', onErr);
    nodeReadable.off?.('error', onErr);
  }
  process.stdout.write('\n');
}

async function parseFreeDictFallback(lemmaMap, freqMap) {
  console.log('[2/3] Пробую резервный словарь FreeDict eng-rus...');
  const resp = await fetch(FREEDICT_URL, { headers: { 'User-Agent': 'VibeBox/2.1' } });
  if (!resp.ok) throw new Error(`FreeDict HTTP ${resp.status}`);
  const xml = await resp.text();
  const entryRx = /<entry\b[\s\S]*?<\/entry>/g;
  let m;
  while ((m = entryRx.exec(xml)) !== null) {
    const block = m[0];
    const orthM = /<orth[^>]*>([^<]+)<\/orth>/.exec(block);
    if (!orthM) continue;
    const word = cleanCell(orthM[1]);
    if (!isGoodEnglishLemma(word)) continue;
    const pronM = /<pron[^>]*>([^<]+)<\/pron>/.exec(block);
    const posM = /<pos[^>]*>([^<]+)<\/pos>/.exec(block);
    const ruList = [];
    const qRx = /<quote[^>]*>([^<]+)<\/quote>/g;
    let qm;
    while ((qm = qRx.exec(block)) !== null) {
      const tr = cleanCell(qm[1]);
      if (tr && /[А-Яа-яЁё]/.test(tr) && !ruList.includes(tr)) {
        ruList.push(tr);
        if (ruList.length >= 3) break;
      }
    }
    if (ruList.length === 0) continue;
    const ipa = pronM ? `/${cleanCell(pronM[1]).replace(/^\/|\/$/g, '')}/` : '';
    mergeCandidate(
      lemmaMap,
      word,
      { translations: ruList, ipa, pos: posM ? cleanCell(posM[1]).toLowerCase() : 'word', example: '' },
      freqMap
    );
  }
}

async function main() {
  console.log('==============================================================');
  console.log(`  VibeBox 2.1 — Сборка базы английских лемм (цель: ${LIMIT.toLocaleString('ru-RU')})`);
  console.log('==============================================================');

  const freqMap = await loadFrequencyMap();
  const lemmaMap = new Map();

  if (LOCAL_FILE) {
    if (!fs.existsSync(LOCAL_FILE)) {
      throw new Error(`Файл не найден: ${LOCAL_FILE}`);
    }
    console.log(`[2/3] Обработка локального файла: ${LOCAL_FILE}`);
    const lower = LOCAL_FILE.toLowerCase();
    if (lower.endsWith('.gz')) {
      const rawLocalStream = fs.createReadStream(LOCAL_FILE);
      const gunzip = zlib.createGunzip();
      rawLocalStream.pipe(gunzip);
      await streamKaikkiFromReadable(gunzip, lemmaMap, freqMap, rawLocalStream);
    } else if (lower.endsWith('.jsonl')) {
      await streamKaikkiFromReadable(fs.createReadStream(LOCAL_FILE), lemmaMap, freqMap);
    } else {
      const raw = fs.readFileSync(LOCAL_FILE, 'utf-8');
      const lines = raw.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
      const sep = lines[0]?.includes('\t') ? '\t' : lines[0]?.includes(';') ? ';' : ',';
      for (const line of lines) {
        const cols = line.split(sep).map((c) => cleanCell(c.replace(/^"|"$/g, '')));
        if (cols.length < 2) continue;
        const word = cols[0];
        const tr = cols[1];
        if (!isGoodEnglishLemma(word) || !tr) continue;
        mergeCandidate(
          lemmaMap,
          word,
          { translations: [tr], ipa: cols[2] || '', pos: cols[3] || 'word', example: cols[5] || '' },
          freqMap
        );
      }
    }
  } else {
    let ok = false;
    for (const url of KAIKKI_URLS) {
      try {
        console.log(`[2/3] Потоковая загрузка Wiktionary (Kaikki): ${url}`);
        console.log('      (Оперативной памяти нужно ~40 МБ; полный проход займёт 1–3 минуты)');
        const resp = await fetch(url, {
          headers: {
            'User-Agent': 'VibeBox/2.1 (+local-offline-study)',
            'Accept-Encoding': 'gzip',
          },
        });
        if (!resp.ok || !resp.body) {
          console.log(`      Пропускаю (${resp.status})...`);
          continue;
        }
        const rawStream = Readable.fromWeb(resp.body);
        if (url.endsWith('.gz')) {
          const gunzip = zlib.createGunzip();
          rawStream.pipe(gunzip);
          await streamKaikkiFromReadable(gunzip, lemmaMap, freqMap, rawStream);
        } else {
          await streamKaikkiFromReadable(rawStream, lemmaMap, freqMap);
        }
        if (lemmaMap.size > 1000) {
          ok = true;
          break;
        }
      } catch (err) {
        console.log(`      Ошибка источника: ${err.message}`);
      }
    }
    if (!ok) {
      await parseFreeDictFallback(lemmaMap, freqMap);
    }
  }

  if (lemmaMap.size === 0) {
    throw new Error('Не удалось собрать ни одной леммы. Проверьте интернет-соединение или передайте локальный файл.');
  }

  // Sort by real frequency rank and take top LIMIT lemmas
  const sorted = Array.from(lemmaMap.values())
    .sort((a, b) => a.freqRank - b.freqRank || a.lemma.localeCompare(b.lemma))
    .slice(0, LIMIT);

  console.log(`[3/3] Сохраняю ${sorted.length.toLocaleString('ru-RU')} отсортированных лемм...`);

  const header = 'rank\tlemma\ttranslation\tipa\tpos\tlevel\texample\texampleRu';
  const rows = sorted.map((item, idx) => {
    const rank = idx + 1;
    const level = inferLevel(rank);
    return [
      rank,
      cleanCell(item.lemma),
      cleanCell(item.translations.join(', ')),
      cleanCell(item.ipa),
      cleanCell(item.pos),
      level,
      cleanCell(item.example),
      '',
    ].join('\t');
  });

  const tsvText = [header, ...rows].join('\n') + '\n';

  const rootOut = path.join(ROOT, 'vibebox-en-42k.tsv');
  fs.writeFileSync(rootOut, tsvText, 'utf-8');

  const publicDataDir = path.join(ROOT, 'public', 'data');
  fs.mkdirSync(publicDataDir, { recursive: true });
  fs.writeFileSync(path.join(publicDataDir, 'lemmas-en-42k.tsv'), tsvText, 'utf-8');

  // If dist/ already exists, also copy so `npm run desktop` / local app sees it immediately
  const distDir = path.join(ROOT, 'dist');
  if (fs.existsSync(distDir)) {
    const distDataDir = path.join(distDir, 'data');
    fs.mkdirSync(distDataDir, { recursive: true });
    fs.writeFileSync(path.join(distDataDir, 'lemmas-en-42k.tsv'), tsvText, 'utf-8');
  }

  const mb = (Buffer.byteLength(tsvText, 'utf-8') / (1024 * 1024)).toFixed(2);
  console.log('');
  console.log(`[ГОТОВО] Собрано лемм: ${sorted.length.toLocaleString('ru-RU')} (${mb} МБ)`);
  console.log(`[ГОТОВО] Файл: ${rootOut}`);
  console.log('');
  console.log('Теперь откройте VibeBox -> Языки -> Словарь -> Пакет 42 000 лемм');
  console.log('и выберите файл vibebox-en-42k.tsv (импорт займёт ~3 секунды).');
}

main().catch((err) => {
  console.error(`\n[Ошибка] ${err.message}`);
  process.exit(1);
});

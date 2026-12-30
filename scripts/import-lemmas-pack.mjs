/**
 * Utility script to normalize any large English-Russian lemma list
 * (CSV, TSV, TXT, or JSON — up to 42,000+ entries) into a clean
 * VibeBox JSON dictionary ready to import inside Dictionary -> Import.
 *
 * Usage:
 *   node scripts/import-lemmas-pack.mjs path/to/words.csv [output.json]
 */
import fs from 'fs';
import path from 'path';

const inputPath = process.argv[2];
if (!inputPath) {
  console.log('Usage: node scripts/import-lemmas-pack.mjs <input.csv|tsv|txt|json> [output.json]');
  process.exit(1);
}

const resolvedIn = path.resolve(inputPath.replace(/^"|"$/g, ''));
if (!fs.existsSync(resolvedIn)) {
  console.error(`[Error] File not found: ${resolvedIn}`);
  process.exit(1);
}

const raw = fs.readFileSync(resolvedIn, 'utf-8').trim();
const outPath = path.resolve(
  process.argv[3] || path.join(path.dirname(resolvedIn), 'vibebox-lemmas-pack.json')
);

function inferLevel(rank) {
  if (rank <= 1000) return 'A1';
  if (rank <= 3000) return 'A2';
  if (rank <= 6000) return 'B1';
  if (rank <= 12000) return 'B2';
  if (rank <= 24000) return 'C1';
  return 'C2';
}

const seen = new Set();
const lemmas = [];

if (resolvedIn.toLowerCase().endsWith('.json') || raw.startsWith('[') || raw.startsWith('{')) {
  const parsed = JSON.parse(raw);
  const arr = Array.isArray(parsed) ? parsed : parsed.lemmas || [];
  for (const item of arr) {
    const word = String(item.lemma || item.word || item.en || '').trim();
    const tr = String(item.translation || item.ru || item.meaning || '').trim();
    if (!word || !tr) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const rank = Number(item.rank) || lemmas.length + 1;
    lemmas.push({
      lemma: word,
      translation: tr,
      ipa: String(item.ipa || '').trim(),
      pos: String(item.pos || 'word').trim(),
      level: String(item.level || inferLevel(rank)).toUpperCase(),
      rank,
      example: String(item.example || '').trim(),
      exampleRu: String(item.exampleRu || '').trim(),
    });
  }
} else {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
  const sample = lines[0] || '';
  const sep = sample.includes('\t')
    ? '\t'
    : sample.includes(';')
    ? ';'
    : sample.includes(',')
    ? ','
    : ' - ';
  const firstCols = sample.split(sep).map((c) => c.trim().toLowerCase().replace(/^"|"$/g, ''));
  const startIdx = ['lemma', 'word', 'en', 'english', 'слово'].includes(firstCols[0]) ? 1 : 0;

  for (let i = startIdx; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 2 || !cols[0] || !cols[1]) continue;
    const key = cols[0].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const rank = lemmas.length + 1;
    lemmas.push({
      lemma: cols[0],
      translation: cols[1],
      ipa: cols[2] || '',
      pos: cols[3] || 'word',
      level: (cols[4] || inferLevel(rank)).toUpperCase(),
      rank,
      example: cols[5] || '',
      exampleRu: cols[6] || '',
    });
  }
}

fs.writeFileSync(
  outPath,
  JSON.stringify({ format: 'vibebox-lemmas-v1', count: lemmas.length, lemmas }, null, 2),
  'utf-8'
);
console.log(`[VibeBox] Packed ${lemmas.length} unique lemmas -> ${outPath}`);
console.log('[VibeBox] Open VibeBox -> Языки -> Словарь -> Импорт до 42 000 лемм and choose this file.');

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { createZipBuffer } = require('../electron/zipSafe.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const RELEASE_DIR = path.join(ROOT, 'release');

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('[Error] dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
const version = pkg.version || '1.0.0';
const builtAt = new Date().toISOString();

const files = [];
function collect(dir, relBase = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const full = path.join(dir, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      collect(full, rel);
    } else if (entry.isFile()) {
      files.push({ name: rel, data: fs.readFileSync(full) });
    }
  }
}
collect(DIST_DIR);

const manifest = {
  format: 'markuplab-ui-patch-v1',
  appId: pkg.build?.appId || 'com.markuplab.ai',
  version,
  builtAt,
};
files.push({ name: 'manifest.json', data: Buffer.from(JSON.stringify(manifest, null, 2), 'utf-8') });

const zipBuf = createZipBuffer(files);
const sha256 = crypto.createHash('sha256').update(zipBuf).digest('hex');

fs.mkdirSync(RELEASE_DIR, { recursive: true });
const versionedName = `markuplab-patch-v${version}.zip`;
const latestName = 'markuplab-patch.zip';
fs.writeFileSync(path.join(RELEASE_DIR, versionedName), zipBuf);
fs.writeFileSync(path.join(RELEASE_DIR, latestName), zipBuf);

const updateManifest = {
  version,
  builtAt,
  notes: `Обновление интерфейса MarkupLab AI до версии ${version}`,
  patchUrl: `./${versionedName}`,
  patchSha256: sha256,
  installerUrl: `./MarkupLab AI Setup ${version}.exe`,
};
fs.writeFileSync(
  path.join(RELEASE_DIR, 'update.json'),
  JSON.stringify(updateManifest, null, 2),
  'utf-8'
);

const kb = (zipBuf.length / 1024).toFixed(1);
console.log(`[Patch] Built release/${versionedName} (${kb} KB)`);
console.log(`[Patch] SHA-256: ${sha256}`);
console.log('[Patch] You can now apply it inside the installed app: Settings -> Updates -> Install patch (.zip)');

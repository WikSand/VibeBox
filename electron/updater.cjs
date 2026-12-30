const { app, dialog, shell } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { USER_DATA } = require('./storage.cjs');
const { readZipEntries, writeEntriesToDir } = require('./zipSafe.cjs');

const LIVE_DIR = path.join(USER_DATA, 'live-dist');
const PREV_DIR = path.join(USER_DATA, 'live-dist-prev');
const STAGING_DIR = path.join(USER_DATA, 'live-dist-staging');
const DEFAULT_BUILD_WORKSPACE = path.join(USER_DATA, 'build-workspace');
const UPDATER_CFG_PATH = path.join(USER_DATA, 'markuplab-updater.json');
const BUNDLED_DIST = path.join(__dirname, '..', 'dist');

const PROTECTED_SOURCE_TOP = new Set(['node_modules', '.env', '.git', 'release', 'dist', '.kokoro-venv', '.kokoro-python', '.kokoro-models', '.kokoro-tools', '.kokoro-cache']);

const PATCH_ALLOWED_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.json',
  '.txt',
  '.map',
]);

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function compareSemver(a = '0.0.0', b = '0.0.0') {
  const pa = String(a).replace(/^v/i, '').split(/[-+]/)[0].split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split(/[-+]/)[0].split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

function getBundledVersion() {
  try {
    return app.getVersion() || '1.0.0';
  } catch {
    const pkg = readJsonSafe(path.join(__dirname, '..', 'package.json'), {});
    return pkg.version || '1.0.0';
  }
}

function isValidProjectDir(dir) {
  if (!dir || typeof dir !== 'string') return false;
  try {
    return fs.existsSync(path.join(dir, 'package.json'));
  } catch {
    return false;
  }
}

function hasNodeModulesVite(dir) {
  if (!dir) return false;
  const binName = process.platform === 'win32' ? 'vite.cmd' : 'vite';
  return fs.existsSync(path.join(dir, 'node_modules', '.bin', binName));
}

function detectProjectDir() {
  const candidates = [];

  // 1. Running unpackaged from source tree
  const parentOfElectron = path.resolve(__dirname, '..');
  if (!parentOfElectron.includes('.asar')) {
    candidates.push(parentOfElectron);
  }

  // 2. Common project locations on Windows / Desktop
  try {
    const downloads = app.getPath('downloads');
    if (downloads) candidates.push(path.join(downloads, 'markuplab-ai'));
  } catch {
    // ignore
  }
  try {
    const docs = app.getPath('documents');
    if (docs) candidates.push(path.join(docs, 'markuplab-ai'));
  } catch {
    // ignore
  }
  try {
    const home = app.getPath('home');
    if (home) candidates.push(path.join(home, 'markuplab-ai'));
  } catch {
    // ignore
  }
  if (process.platform === 'win32') {
    candidates.push('D:\\Downloads\\markuplab-ai');
    candidates.push('C:\\markuplab-ai');
  }
  candidates.push(DEFAULT_BUILD_WORKSPACE);

  // Prefer a directory that already has node_modules installed
  for (const dir of candidates) {
    if (isValidProjectDir(dir) && hasNodeModulesVite(dir)) {
      return dir;
    }
  }
  for (const dir of candidates) {
    if (isValidProjectDir(dir)) {
      return dir;
    }
  }
  return '';
}

function loadUpdaterConfig() {
  const raw = readJsonSafe(UPDATER_CFG_PATH, {});
  let projectDir = typeof raw.projectDir === 'string' ? raw.projectDir.trim() : '';
  if (projectDir && !fs.existsSync(projectDir)) {
    projectDir = '';
  }
  if (!projectDir) {
    const detected = detectProjectDir();
    if (detected) projectDir = detected;
  }
  return {
    sourceUrl: typeof raw.sourceUrl === 'string' ? raw.sourceUrl : '',
    lastCheckedAt: raw.lastCheckedAt || null,
    projectDir,
  };
}

function normalizeUpdateSource(rawSource) {
  const s = String(rawSource || '').trim();
  if (!s) return '';

  if (/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(s)) {
    return s;
  }

  let parsed;
  try {
    parsed = new URL(s);
  } catch {
    throw new Error('Укажите GitHub-репозиторий (owner/repo) или корректный HTTPS URL к update.json.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Учётные данные в URL обновления запрещены.');
  }
  const host = parsed.hostname.toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
    throw new Error('Для удалённого обновления требуется HTTPS (HTTP разрешён только для localhost / 127.0.0.1).');
  }
  return parsed.toString();
}

function validateDownloadUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error('Некорректный URL файла обновления.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Учётные данные в URL запрещены.');
  }
  const host = parsed.hostname.toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
    throw new Error('Загрузка обновлений разрешена только по HTTPS (или локальный localhost).');
  }
  return parsed.toString();
}

function saveUpdaterConfig(next = {}) {
  const prev = loadUpdaterConfig();
  const cleanSource =
    next.sourceUrl !== undefined ? normalizeUpdateSource(next.sourceUrl) : prev.sourceUrl;
  const cleanProjectDir =
    next.projectDir !== undefined ? String(next.projectDir || '').trim() : prev.projectDir;
  const updated = {
    sourceUrl: cleanSource,
    lastCheckedAt: next.lastCheckedAt !== undefined ? next.lastCheckedAt : prev.lastCheckedAt,
    projectDir: cleanProjectDir,
  };
  writeJsonSafe(UPDATER_CFG_PATH, updated);
  return updated;
}

function readLiveManifest(dir = LIVE_DIR) {
  return readJsonSafe(path.join(dir, 'manifest.json'), null);
}

function resolveEntryFile() {
  const bundledVersion = getBundledVersion();
  const bundledIndex = path.join(BUNDLED_DIST, 'index.html');
  const liveIndex = path.join(LIVE_DIR, 'index.html');

  if (fs.existsSync(liveIndex)) {
    const manifest = readLiveManifest(LIVE_DIR) || {};
    if (
      manifest.bundledBaseVersion &&
      compareSemver(bundledVersion, manifest.bundledBaseVersion) > 0 &&
      manifest.version &&
      compareSemver(bundledVersion, manifest.version) >= 0
    ) {
      try {
        fs.rmSync(LIVE_DIR, { recursive: true, force: true });
      } catch {
        // ignore
      }
      return {
        entryFile: bundledIndex,
        isPatched: false,
        activeVersion: bundledVersion,
        bundledVersion,
        appliedAt: null,
        source: 'bundled',
        electronChanged: false,
      };
    }

    return {
      entryFile: liveIndex,
      isPatched: true,
      activeVersion: manifest.version || `${bundledVersion}+patch`,
      bundledVersion,
      appliedAt: manifest.appliedAt || null,
      source: manifest.source || 'local-patch',
      electronChanged: Boolean(manifest.electronChanged),
    };
  }

  return {
    entryFile: bundledIndex,
    isPatched: false,
    activeVersion: bundledVersion,
    bundledVersion,
    appliedAt: null,
    source: 'bundled',
    electronChanged: false,
  };
}

function getUpdaterState() {
  const entry = resolveEntryFile();
  const cfg = loadUpdaterConfig();
  const hasRollback = fs.existsSync(path.join(PREV_DIR, 'index.html'));
  return {
    bundledVersion: entry.bundledVersion,
    activeVersion: entry.activeVersion,
    isPatched: entry.isPatched,
    appliedAt: entry.appliedAt,
    patchSource: entry.source,
    electronChanged: entry.electronChanged,
    hasRollback,
    sourceUrl: cfg.sourceUrl,
    projectDir: cfg.projectDir,
    hasNodeModules: hasNodeModulesVite(cfg.projectDir),
    lastCheckedAt: cfg.lastCheckedAt,
    platform: process.platform,
    liveDir: LIVE_DIR,
  };
}

/**
 * Inspects ZIP entries and classifies as either:
 *   - { kind: 'built', entries }  (ready-to-use dist/ or markuplab-patch.zip)
 *   - { kind: 'source', entries } (source archive with package.json + src/)
 */
function classifyZipEntries(allEntries) {
  const names = allEntries.map((e) => e.name);

  // 1. Check for a compiled web bundle first (dist/index.html or root compiled index.html)
  const builtCandidates = [];
  if (names.includes('dist/index.html')) builtCandidates.push('dist/');
  const nestedDist = names.find((n) => /^[^/]+\/dist\/index\.html$/i.test(n));
  if (nestedDist) builtCandidates.push(nestedDist.slice(0, nestedDist.length - 'index.html'.length));
  if (names.includes('index.html')) builtCandidates.push('');
  const nestedRoot = names.find((n) => /^[^/]+\/index\.html$/i.test(n));
  if (nestedRoot) builtCandidates.push(nestedRoot.slice(0, nestedRoot.length - 'index.html'.length));

  for (const prefix of builtCandidates) {
    const idxEntry = allEntries.find((e) => e.name === `${prefix}index.html`);
    if (!idxEntry) continue;
    const html = idxEntry.data.toString('utf8');
    const isDevSourceIndex = /src=["']\/?src\/main\.[jt]sx["']/i.test(html);
    if (!isDevSourceIndex) {
      const stripped = allEntries
        .filter((e) => e.name.startsWith(prefix))
        .map((e) => ({ name: e.name.slice(prefix.length), data: e.data }))
        .filter((e) => e.name.length > 0);
      return { kind: 'built', entries: stripped };
    }
  }

  // 2. Otherwise check if it's a source archive (package.json + src/)
  let srcPrefix = null;
  if (names.includes('package.json')) {
    srcPrefix = '';
  } else {
    const prefixedPkg = names.find((n) => /^[^/]+\/package\.json$/i.test(n));
    if (prefixedPkg) {
      srcPrefix = prefixedPkg.slice(0, prefixedPkg.length - 'package.json'.length);
    }
  }

  if (srcPrefix !== null) {
    const stripped = allEntries
      .filter((e) => e.name.startsWith(srcPrefix))
      .map((e) => ({ name: e.name.slice(srcPrefix.length), data: e.data }))
      .filter((e) => e.name.length > 0);
    if (stripped.some((e) => e.name.startsWith('src/'))) {
      return { kind: 'source', entries: stripped };
    }
  }

  throw new Error(
    'Архив не похож на обновление MarkupLab AI (не найден ни собранный dist/index.html, ни исходники с package.json и src/).'
  );
}

function swapStagingIntoLive(meta = {}) {
  const stagingIndex = path.join(STAGING_DIR, 'index.html');
  if (!fs.existsSync(stagingIndex)) {
    throw new Error('Ошибка проверки патча: отсутствует index.html.');
  }

  const existingManifest = readLiveManifest(STAGING_DIR) || {};
  const manifest = {
    ...existingManifest,
    version: meta.version || existingManifest.version || `${getBundledVersion()}+patch`,
    bundledBaseVersion: getBundledVersion(),
    appliedAt: new Date().toISOString(),
    source: meta.source || existingManifest.source || 'local-patch',
    electronChanged: Boolean(meta.electronChanged),
  };
  writeJsonSafe(path.join(STAGING_DIR, 'manifest.json'), manifest);

  if (fs.existsSync(LIVE_DIR)) {
    fs.rmSync(PREV_DIR, { recursive: true, force: true });
    fs.renameSync(LIVE_DIR, PREV_DIR);
  }

  fs.renameSync(STAGING_DIR, LIVE_DIR);
  return manifest;
}

function copyDirFiltered(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirFiltered(srcPath, dstPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (PATCH_ALLOWED_EXTS.has(ext)) {
        fs.copyFileSync(srcPath, dstPath);
      }
    }
  }
}

function readDepsSignature(pkgPath) {
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    return JSON.stringify({
      dependencies: pkg.dependencies || {},
      devDependencies: pkg.devDependencies || {},
    });
  } catch {
    return '';
  }
}

function hashDirSubset(rootDir, folders) {
  const hash = crypto.createHash('sha256');
  for (const folder of folders) {
    const dir = path.join(rootDir, folder);
    if (!fs.existsSync(dir)) continue;
    const walk = (d) => {
      const items = fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
      for (const it of items) {
        if (it.isSymbolicLink()) continue;
        const full = path.join(d, it.name);
        if (it.isDirectory()) {
          walk(full);
        } else if (it.isFile()) {
          hash.update(path.relative(rootDir, full).replace(/\\/g, '/'));
          hash.update(fs.readFileSync(full));
        }
      }
    };
    walk(dir);
  }
  return hash.digest('hex');
}

function getAugmentedEnv() {
  const env = { ...process.env };
  if (process.platform === 'win32') {
    const extra = [
      'C:\\Program Files\\nodejs',
      path.join(process.env.LOCALAPPDATA || '', 'Programs', 'nodejs'),
      path.join(process.env.APPDATA || '', 'npm'),
    ].filter((p) => p && fs.existsSync(p));
    if (extra.length > 0) {
      env.PATH = `${extra.join(';')};${env.PATH || ''}`;
    }
  }
  return env;
}

function runNpmCommand(args, cwd, onLine) {
  return new Promise((resolve, reject) => {
    const isWin = process.platform === 'win32';
    const cmd = isWin ? 'npm.cmd' : 'npm';
    const child = spawn(cmd, args, {
      cwd,
      env: getAugmentedEnv(),
      shell: isWin,
      windowsHide: true,
    });

    let stderrBuf = '';
    let stdoutBuf = '';

    const handleChunk = (chunk, isErr) => {
      const txt = chunk.toString('utf8');
      if (isErr) stderrBuf = (stderrBuf + txt).slice(-4000);
      else stdoutBuf = (stdoutBuf + txt).slice(-4000);
      const lines = txt
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length > 0) {
        onLine?.(lines[lines.length - 1]);
      }
    };

    child.stdout?.on('data', (c) => handleChunk(c, false));
    child.stderr?.on('data', (c) => handleChunk(c, true));

    child.on('error', (err) => {
      if (err.code === 'ENOENT') {
        reject(new Error('Не найден Node.js / npm. Установите Node.js 20+ с nodejs.org.'));
      } else {
        reject(err);
      }
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout: stdoutBuf, stderr: stderrBuf });
      } else {
        const lastLines = (stderrBuf || stdoutBuf)
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(-4)
          .join(' | ');
        reject(
          new Error(
            `Команда npm ${args.join(' ')} завершилась с ошибкой (код ${code})${lastLines ? `: ${lastLines}` : ''}`
          )
        );
      }
    });
  });
}

async function ensureProjectDir(mainWindow) {
  const cfg = loadUpdaterConfig();
  if (cfg.projectDir && fs.existsSync(cfg.projectDir)) {
    saveUpdaterConfig({ projectDir: cfg.projectDir });
    return cfg.projectDir;
  }

  // Ask user once where their markuplab-ai folder (with node_modules) lives
  if (mainWindow && !mainWindow.isDestroyed()) {
    const pick = await dialog.showOpenDialog(mainWindow, {
      title: 'Укажите папку проекта markuplab-ai (с node_modules) — нужно выбрать один раз',
      buttonLabel: 'Выбрать папку проекта',
      properties: ['openDirectory', 'createDirectory'],
    });
    if (!pick.canceled && pick.filePaths[0]) {
      const chosen = pick.filePaths[0];
      saveUpdaterConfig({ projectDir: chosen });
      return chosen;
    }
    return null;
  }

  fs.mkdirSync(DEFAULT_BUILD_WORKSPACE, { recursive: true });
  saveUpdaterConfig({ projectDir: DEFAULT_BUILD_WORKSPACE });
  return DEFAULT_BUILD_WORKSPACE;
}

async function applySourceEntriesAndBuild(entries, { mainWindow, sourceLabel, versionHint, onProgress }) {
  const projectDir = await ensureProjectDir(mainWindow);
  if (!projectDir) {
    return { canceled: true };
  }

  onProgress?.({
    stage: 'extracting',
    pct: 15,
    detail: 'Распаковка исходников (node_modules и .env сохраняются)…',
  });

  const oldDeps = readDepsSignature(path.join(projectDir, 'package.json'));
  const oldElectronHash = hashDirSubset(projectDir, ['electron', 'shared']);

  // Remove old src/ so deleted files from older architecture don't linger
  if (entries.some((e) => e.name.startsWith('src/')) && fs.existsSync(path.join(projectDir, 'src'))) {
    fs.rmSync(path.join(projectDir, 'src'), { recursive: true, force: true });
  }

  const resolvedProject = path.resolve(projectDir);
  for (const entry of entries) {
    const top = entry.name.split('/')[0];
    if (PROTECTED_SOURCE_TOP.has(top)) continue;
    const dest = path.resolve(resolvedProject, entry.name);
    if (!dest.startsWith(resolvedProject + path.sep) && dest !== resolvedProject) {
      throw new Error(`Небезопасный путь в архиве: ${entry.name}`);
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, entry.data);
  }

  const newPkg = readJsonSafe(path.join(projectDir, 'package.json'), {});
  const newDeps = readDepsSignature(path.join(projectDir, 'package.json'));
  const newElectronHash = hashDirSubset(projectDir, ['electron', 'shared']);
  const electronChanged = Boolean(oldElectronHash && oldElectronHash !== newElectronHash);

  if (!hasNodeModulesVite(projectDir) || (oldDeps && oldDeps !== newDeps)) {
    onProgress?.({
      stage: 'installing',
      pct: 32,
      detail: 'Установка зависимостей (npm install)…',
    });
    await runNpmCommand(['install'], projectDir, (line) => {
      onProgress?.({
        stage: 'installing',
        pct: 45,
        detail: `npm install: ${line.slice(0, 80)}`,
      });
    });
  }

  onProgress?.({
    stage: 'building',
    pct: 65,
    detail: 'Сборка обновлённого интерфейса (npm run build)…',
  });
  await runNpmCommand(['run', 'build'], projectDir, (line) => {
    onProgress?.({
      stage: 'building',
      pct: 78,
      detail: `vite build: ${line.slice(0, 80)}`,
    });
  });

  const distDir = path.join(projectDir, 'dist');
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('После сборки не найден dist/index.html.');
  }

  onProgress?.({
    stage: 'applying',
    pct: 92,
    detail: 'Применение обновления в установленное приложение…',
  });

  fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  copyDirFiltered(distDir, STAGING_DIR);

  const manifest = swapStagingIntoLive({
    version: versionHint || newPkg.version || `${getBundledVersion()}+patch`,
    source: sourceLabel || 'source-zip',
    electronChanged,
  });

  onProgress?.({
    stage: 'done',
    pct: 100,
    detail: `Обновлено до v${manifest.version}!`,
  });

  return {
    ok: true,
    mode: 'source-build',
    electronChanged,
    projectDir,
    manifest,
    state: getUpdaterState(),
  };
}

async function applyPatchFromZipBuffer(zipBuffer, meta = {}, options = {}) {
  const { mainWindow = null, onProgress = null } = options;
  const allEntries = readZipEntries(zipBuffer, {
    maxEntries: 2500,
    maxTotalSize: 120 * 1024 * 1024,
  });
  const classified = classifyZipEntries(allEntries);

  if (classified.kind === 'source') {
    return applySourceEntriesAndBuild(classified.entries, {
      mainWindow,
      sourceLabel: meta.source || 'source-zip',
      versionHint: meta.version,
      onProgress,
    });
  }

  onProgress?.({
    stage: 'applying',
    pct: 80,
    detail: 'Распаковка готового UI-патча…',
  });

  fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  writeEntriesToDir(classified.entries, STAGING_DIR, PATCH_ALLOWED_EXTS);

  const manifest = swapStagingIntoLive(meta);
  onProgress?.({
    stage: 'done',
    pct: 100,
    detail: `Патч v${manifest.version} установлен!`,
  });
  return { ok: true, mode: 'patch', electronChanged: false, manifest, state: getUpdaterState() };
}

async function selectProjectDirDialog(mainWindow) {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Выберите папку исходников проекта markuplab-ai (с node_modules)',
    buttonLabel: 'Выбрать папку',
    properties: ['openDirectory', 'createDirectory'],
  });
  if (res.canceled || !res.filePaths[0]) return { canceled: true };
  saveUpdaterConfig({ projectDir: res.filePaths[0] });
  return { canceled: false, state: getUpdaterState() };
}

async function applyLocalZipDialog(mainWindow, onProgress) {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Выберите архив обновления (markuplab-ai-*.zip или markuplab-patch.zip)',
    properties: ['openFile'],
    filters: [{ name: 'ZIP-архив обновления', extensions: ['zip'] }],
  });
  if (res.canceled || !res.filePaths[0]) return { canceled: true };

  const buf = fs.readFileSync(res.filePaths[0]);
  return applyPatchFromZipBuffer(
    buf,
    { source: `zip:${path.basename(res.filePaths[0])}` },
    { mainWindow, onProgress }
  );
}

async function applyLocalFolderDialog(mainWindow) {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Выберите собранную папку dist/ (или папку проекта с dist/)',
    properties: ['openDirectory'],
  });
  if (res.canceled || !res.filePaths[0]) return { canceled: true };

  let targetDir = res.filePaths[0];
  if (!fs.existsSync(path.join(targetDir, 'index.html'))) {
    const nested = path.join(targetDir, 'dist');
    if (fs.existsSync(path.join(nested, 'index.html'))) {
      targetDir = nested;
    } else {
      throw new Error('В выбранной папке не найден dist/index.html. Сначала выполните npm run build.');
    }
  }

  const indexHtml = fs.readFileSync(path.join(targetDir, 'index.html'), 'utf-8');
  if (/src=["']\/?src\/main\.[jt]sx["']/i.test(indexHtml)) {
    const nested = path.join(targetDir, 'dist');
    if (fs.existsSync(path.join(nested, 'index.html'))) {
      targetDir = nested;
    } else {
      throw new Error('В папке исходников ещё нет собранного dist/. Выберите .zip архив кнопкой «Обновить из .zip» — приложение соберёт его само.');
    }
  }

  const siblingPkg = readJsonSafe(path.join(targetDir, '..', 'package.json'), null);

  fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  copyDirFiltered(targetDir, STAGING_DIR);

  const manifest = swapStagingIntoLive({
    version: siblingPkg?.version ? `${siblingPkg.version}-local` : undefined,
    source: `folder:${path.basename(targetDir)}`,
  });
  return { ok: true, mode: 'folder', manifest, state: getUpdaterState() };
}

function rollbackPatch() {
  if (fs.existsSync(PREV_DIR) && fs.existsSync(path.join(PREV_DIR, 'index.html'))) {
    fs.rmSync(LIVE_DIR, { recursive: true, force: true });
    fs.renameSync(PREV_DIR, LIVE_DIR);
    return { ok: true, restored: 'previous', state: getUpdaterState() };
  }
  return resetToBundled();
}

function resetToBundled() {
  fs.rmSync(LIVE_DIR, { recursive: true, force: true });
  fs.rmSync(PREV_DIR, { recursive: true, force: true });
  fs.rmSync(STAGING_DIR, { recursive: true, force: true });
  return { ok: true, restored: 'bundled', state: getUpdaterState() };
}

async function checkRemoteUpdate(overrideSource) {
  const cfg = loadUpdaterConfig();
  const rawSource = overrideSource !== undefined ? overrideSource : cfg.sourceUrl;
  const source = normalizeUpdateSource(rawSource);
  if (!source) {
    throw new Error('Укажите GitHub-репозиторий (owner/repo) или URL к update.json.');
  }

  const current = resolveEntryFile();
  const isGithubSlug = !source.startsWith('http://') && !source.startsWith('https://');
  const fetchUrl = isGithubSlug
    ? `https://api.github.com/repos/${source}/releases/latest`
    : source;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  let resp;
  try {
    resp = await fetch(fetchUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': `MarkupLab-AI/${current.bundledVersion}`,
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  const data = await resp.json().catch(() => null);
  if (!resp.ok || !data) {
    throw new Error(data?.message || `Не удалось проверить обновления (HTTP ${resp.status}).`);
  }

  saveUpdaterConfig({ sourceUrl: source, lastCheckedAt: new Date().toISOString() });

  let latestVersion = '';
  let notes = '';
  let patchUrl = '';
  let patchSha256 = '';
  let installerUrl = '';
  let installerSha256 = '';
  let releaseUrl = '';

  if (isGithubSlug) {
    latestVersion = String(data.tag_name || data.name || '').replace(/^v/i, '').trim();
    notes = String(data.body || '').trim();
    releaseUrl = data.html_url || '';
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const patchAsset = assets.find((a) => /\.zip$/i.test(a.name || ''));
    const exeAsset = assets.find((a) => /setup.*\.exe$/i.test(a.name || '') || /\.exe$/i.test(a.name || ''));
    if (patchAsset?.browser_download_url) patchUrl = patchAsset.browser_download_url;
    if (exeAsset?.browser_download_url) installerUrl = exeAsset.browser_download_url;
  } else {
    latestVersion = String(data.version || '').replace(/^v/i, '').trim();
    notes = String(data.notes || '').trim();
    patchUrl = String(data.patchUrl || '').trim();
    patchSha256 = String(data.patchSha256 || '').trim().toLowerCase();
    installerUrl = String(data.installerUrl || '').trim();
    installerSha256 = String(data.installerSha256 || '').trim().toLowerCase();
    releaseUrl = String(data.releaseUrl || '').trim();
  }

  if (!latestVersion) {
    throw new Error('В ответе сервера обновлений не найдено поле version.');
  }

  const hasUpdate = compareSemver(latestVersion, current.activeVersion) > 0;
  return {
    hasUpdate,
    currentVersion: current.activeVersion,
    latestVersion,
    notes,
    patchUrl,
    patchSha256,
    installerUrl,
    installerSha256,
    releaseUrl,
    checkedAt: new Date().toISOString(),
  };
}

async function downloadToBuffer(url, onProgress) {
  const safeUrl = validateDownloadUrl(url);
  const resp = await fetch(safeUrl, {
    method: 'GET',
    headers: { 'User-Agent': `MarkupLab-AI/${getBundledVersion()}` },
  });
  if (!resp.ok) {
    throw new Error(`Ошибка загрузки обновления (HTTP ${resp.status}).`);
  }

  const total = Number(resp.headers.get('content-length') || 0);
  const reader = resp.body?.getReader?.();
  if (!reader) {
    const ab = await resp.arrayBuffer();
    const buf = Buffer.from(ab);
    onProgress?.({ stage: 'downloading', pct: 100, received: buf.length, total: buf.length });
    return buf;
  }

  const chunks = [];
  let received = 0;
  const maxBytes = 220 * 1024 * 1024;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = Buffer.from(value);
    received += chunk.length;
    if (received > maxBytes) {
      throw new Error('Размер файла обновления превышает допустимый лимит.');
    }
    chunks.push(chunk);
    const pct = total > 0 ? Math.min(99, Math.round((received / total) * 100)) : 50;
    onProgress?.({ stage: 'downloading', pct, received, total });
  }

  onProgress?.({ stage: 'verifying', pct: 100, received, total: total || received });
  return Buffer.concat(chunks);
}

async function installRemoteUpdate({ type, url, sha256, version }, { mainWindow, onProgress }) {
  if (!url) throw new Error('Не указан URL файла обновления.');

  const buf = await downloadToBuffer(url, onProgress);

  if (sha256) {
    const actual = crypto.createHash('sha256').update(buf).digest('hex').toLowerCase();
    if (actual !== String(sha256).trim().toLowerCase()) {
      throw new Error('Контрольная сумма SHA-256 не совпала! Установка отменена в целях безопасности.');
    }
  }

  if (type === 'installer') {
    if (process.platform !== 'win32') {
      throw new Error('Автозапуск установщика поддерживается на Windows. Скачайте релиз вручную.');
    }
    const updDir = path.join(os.tmpdir(), 'markuplab-updates');
    fs.mkdirSync(updDir, { recursive: true });
    const safeVer = String(version || 'latest').replace(/[^0-9a-zA-Z._-]/g, '');
    const exePath = path.join(updDir, `MarkupLab-AI-Setup-${safeVer}.exe`);
    fs.writeFileSync(exePath, buf);
    onProgress?.({ stage: 'launching', pct: 100, received: buf.length, total: buf.length });

    const openErr = await shell.openPath(exePath);
    if (openErr) {
      throw new Error(`Не удалось запустить установщик: ${openErr}`);
    }
    setTimeout(() => app.quit(), 900);
    return { ok: true, mode: 'installer', path: exePath };
  }

  return applyPatchFromZipBuffer(
    buf,
    { version: version || undefined, source: 'remote-patch' },
    { mainWindow, onProgress }
  );
}

module.exports = {
  LIVE_DIR,
  PREV_DIR,
  resolveEntryFile,
  getUpdaterState,
  saveUpdaterConfig,
  selectProjectDirDialog,
  applyLocalZipDialog,
  applyLocalFolderDialog,
  rollbackPatch,
  resetToBundled,
  checkRemoteUpdate,
  installRemoteUpdate,
};

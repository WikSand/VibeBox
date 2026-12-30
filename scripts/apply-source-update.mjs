import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { readZipEntries } = require('../electron/zipSafe.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

// Paths that must NEVER be overwritten or deleted
const PROTECTED_TOP = new Set(['node_modules', '.env', '.git', 'release', 'dist', '.kokoro-venv', '.kokoro-python', '.kokoro-models', '.kokoro-tools', '.kokoro-cache']);

function findLatestZip(argPath) {
  if (argPath && argPath.trim()) {
    const resolved = path.resolve(argPath.trim().replace(/^"|"$/g, ''));
    if (!fs.existsSync(resolved)) {
      throw new Error(`Archive not found: ${resolved}`);
    }
    return resolved;
  }

  // Auto-search newest markuplab-ai*.zip in project root or parent folder (e.g. Downloads)
  const searchDirs = [ROOT, path.dirname(ROOT)];
  const candidates = [];
  for (const dir of searchDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!/^(markuplab-ai|vibebox).*\.zip$/i.test(name)) continue;
      if (/patch/i.test(name)) continue;
      const full = path.join(dir, name);
      try {
        const st = fs.statSync(full);
        if (st.isFile()) candidates.push({ full, mtime: st.mtimeMs });
      } catch {
        // ignore
      }
    }
  }
  candidates.sort((a, b) => b.mtime - a.mtime);
  if (candidates.length === 0) {
    throw new Error(
      'No markuplab-ai-*.zip archive found. Drag and drop the .zip onto update-project.bat or pass its path.'
    );
  }
  return candidates[0].full;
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

function runCmd(cmd, args) {
  const res = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', shell: isWin });
  if (res.status !== 0) {
    throw new Error(`Command failed: ${cmd} ${args.join(' ')}`);
  }
}

function pushLiveDistToInstalledApp(newVersion) {
  const appData = process.env.APPDATA;
  if (!isWin || !appData) return false;
  const userDataDir = path.join(appData, 'markuplab-ai');
  if (!fs.existsSync(userDataDir)) return false;

  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(path.join(distDir, 'index.html'))) return false;

  const liveDir = path.join(userDataDir, 'live-dist');
  const prevDir = path.join(userDataDir, 'live-dist-prev');
  const stagingDir = path.join(userDataDir, 'live-dist-staging');

  fs.rmSync(stagingDir, { recursive: true, force: true });
  fs.cpSync(distDir, stagingDir, { recursive: true });
  fs.writeFileSync(
    path.join(stagingDir, 'manifest.json'),
    JSON.stringify(
      {
        format: 'markuplab-ui-patch-v1',
        version: newVersion,
        appliedAt: new Date().toISOString(),
        source: 'update-project.bat',
      },
      null,
      2
    ),
    'utf-8'
  );

  if (fs.existsSync(liveDir)) {
    fs.rmSync(prevDir, { recursive: true, force: true });
    fs.renameSync(liveDir, prevDir);
  }
  fs.renameSync(stagingDir, liveDir);
  return true;
}

try {
  const zipPath = findLatestZip(process.argv[2]);
  console.log(`[Update] Source archive: ${zipPath}`);

  const oldDeps = readDepsSignature(path.join(ROOT, 'package.json'));
  const entries = readZipEntries(fs.readFileSync(zipPath), {
    maxEntries: 2500,
    maxTotalSize: 120 * 1024 * 1024,
  });

  // Detect optional single top-level folder (e.g. markuplab-ai/)
  const hasPrefixedPkg = entries.some((e) => /^[^/]+\/package\.json$/i.test(e.name));
  const prefix = hasPrefixedPkg
    ? entries.find((e) => /^[^/]+\/package\.json$/i.test(e.name)).name.replace(/package\.json$/i, '')
    : '';

  const normalized = entries
    .filter((e) => e.name.startsWith(prefix))
    .map((e) => ({ name: e.name.slice(prefix.length), data: e.data }))
    .filter((e) => e.name.length > 0);

  if (!normalized.some((e) => e.name === 'package.json')) {
    throw new Error('Archive does not look like a MarkupLab AI source project (package.json missing).');
  }

  // Clean old src/ so deleted files from older architecture don't linger
  const newSrcFiles = new Set(normalized.filter((e) => e.name.startsWith('src/')).map((e) => e.name));
  if (newSrcFiles.size > 0 && fs.existsSync(path.join(ROOT, 'src'))) {
    fs.rmSync(path.join(ROOT, 'src'), { recursive: true, force: true });
  }

  let updatedCount = 0;
  for (const entry of normalized) {
    const top = entry.name.split('/')[0];
    if (PROTECTED_TOP.has(top)) continue;
    const dest = path.resolve(ROOT, entry.name);
    if (!dest.startsWith(ROOT + path.sep) && dest !== ROOT) {
      throw new Error(`Blocked unsafe path: ${entry.name}`);
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, entry.data);
    updatedCount += 1;
  }

  console.log(`[Update] Updated ${updatedCount} project files (node_modules and .env preserved).`);

  const newDeps = readDepsSignature(path.join(ROOT, 'package.json'));
  const hasNodeModules = fs.existsSync(path.join(ROOT, 'node_modules', '.bin', isWin ? 'vite.cmd' : 'vite'));

  if (!hasNodeModules || oldDeps !== newDeps) {
    console.log('[Update] Dependencies changed or missing — running npm install...');
    runCmd(npmCmd, ['install']);
  } else {
    console.log('[Update] Dependencies unchanged — skipping npm install!');
  }

  console.log('[Update] Building updated UI & patch package...');
  runCmd(npmCmd, ['run', 'patch']);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  const pushed = pushLiveDistToInstalledApp(pkg.version || '1.0.0');
  if (pushed) {
    console.log(`[Update] Installed desktop app updated in-place to v${pkg.version}! Just reopen MarkupLab AI.`);
  } else {
    console.log('[Update] Done! Patch saved to release/markuplab-patch.zip.');
  }
} catch (err) {
  console.error(`[Update Error] ${err.message}`);
  process.exit(1);
}

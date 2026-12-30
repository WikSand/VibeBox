const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { USER_DATA, loadProgress } = require('./storage.cjs');

const DEFAULT_ENDPOINT = 'http://127.0.0.1:8880/v1/audio/speech';
const UPDATER_CFG_PATH = path.join(USER_DATA, 'markuplab-updater.json');
const FALLBACK_KOKORO_HOME = path.join(USER_DATA, 'kokoro');

let childProc = null;
let startPromise = null;
let statusListener = null;

let status = {
  state: 'stopped', // stopped | bootstrapping | starting | running | external | error
  managed: false,
  pid: null,
  endpoint: DEFAULT_ENDPOINT,
  engine: '',
  baseDir: '',
  detail: 'Остановлен',
  logTail: [],
};

function getSavedProjectDir() {
  try {
    if (!fs.existsSync(UPDATER_CFG_PATH)) return '';
    const cfg = JSON.parse(fs.readFileSync(UPDATER_CFG_PATH, 'utf-8'));
    const dir = typeof cfg?.projectDir === 'string' ? cfg.projectDir.trim() : '';
    return dir && fs.existsSync(dir) ? dir : '';
  } catch {
    return '';
  }
}

/**
 * Resolves the local base folder for Kokoro Python 3.12, venv, and models.
 * Priority:
 *  1) Unpacked project root (when running via start-desktop.bat / npm run desktop)
 *  2) Saved projectDir from Updater settings (e.g. C:\Users\...\MarkupLab  AI)
 *  3) Fallback to %APPDATA%\markuplab-ai\kokoro only if no project folder exists
 */
function resolveKokoroBaseDir() {
  const appParent = path.resolve(__dirname, '..');
  if (!appParent.includes('.asar') && fs.existsSync(path.join(appParent, 'package.json'))) {
    return appParent;
  }
  const savedProj = getSavedProjectDir();
  if (savedProj) {
    return savedProj;
  }
  fs.mkdirSync(FALLBACK_KOKORO_HOME, { recursive: true });
  return FALLBACK_KOKORO_HOME;
}

function getKokoroPaths() {
  const baseDir = resolveKokoroBaseDir();
  return {
    baseDir,
    venvDir: path.join(baseDir, '.kokoro-venv'),
    pythonDir: path.join(baseDir, '.kokoro-python'),
    modelsDir: path.join(baseDir, '.kokoro-models'),
    toolsDir: path.join(baseDir, '.kokoro-tools'),
    cacheDir: path.join(baseDir, '.kokoro-cache'),
    scriptDest: path.join(baseDir, 'scripts', 'kokoro-tts-server.py'),
    fallbackScriptDest: path.join(FALLBACK_KOKORO_HOME, 'kokoro-tts-server.py'),
  };
}

function setStatusListener(fn) {
  statusListener = typeof fn === 'function' ? fn : null;
}

function getKokoroStatus() {
  return {
    ...status,
    baseDir: status.baseDir || resolveKokoroBaseDir(),
    logTail: [...status.logTail],
  };
}

function updateStatus(patch = {}) {
  status = {
    ...status,
    baseDir: patch.baseDir || status.baseDir || resolveKokoroBaseDir(),
    ...patch,
  };
  try {
    statusListener?.(getKokoroStatus());
  } catch {
    // ignore
  }
}

function pushLog(line) {
  const clean = String(line || '').trim();
  if (!clean) return;
  const next = [...status.logTail, clean].slice(-25);
  status = { ...status, logTail: next };
  if (status.state === 'bootstrapping' || status.state === 'starting') {
    status = { ...status, detail: clean.slice(0, 120) };
  }
  try {
    statusListener?.(getKokoroStatus());
  } catch {
    // ignore
  }
}

function validateLoopbackTtsUrl(rawUrl) {
  const cleaned = String(rawUrl || DEFAULT_ENDPOINT).trim();
  const parsed = new URL(cleaned);
  const h = parsed.hostname.toLowerCase();
  if (
    (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
    (h !== '127.0.0.1' && h !== 'localhost' && h !== '::1' && h !== '[::1]')
  ) {
    throw new Error('Kokoro TTS разрешён только на 127.0.0.1 или localhost.');
  }
  return parsed;
}

async function pingKokoro(endpoint, timeoutMs = 2200) {
  try {
    const u = validateLoopbackTtsUrl(endpoint);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await fetch(`${u.origin}/health`, { signal: ac.signal });
      if (r.ok) {
        const data = await r.json().catch(() => ({}));
        return { ok: true, engine: data.engine || 'kokoro', origin: u.origin };
      }
      const r2 = await fetch(`${u.origin}/v1/audio/voices`, { signal: ac.signal });
      if (r2.ok) {
        return { ok: true, engine: 'kokoro-fastapi', origin: u.origin };
      }
      return { ok: false, error: `HTTP ${r.status}` };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { ok: false, error: 'Сервер Kokoro не отвечает.' };
  }
}

function getVenvPython(venvDir) {
  return process.platform === 'win32'
    ? path.join(venvDir, 'Scripts', 'python.exe')
    : path.join(venvDir, 'bin', 'python');
}

function ensureServerScript(paths) {
  const bundledPath = path.join(__dirname, '..', 'scripts', 'kokoro-tts-server.py');
  if (fs.existsSync(paths.scriptDest)) {
    return paths.scriptDest;
  }
  if (fs.existsSync(bundledPath)) {
    try {
      fs.mkdirSync(path.dirname(paths.scriptDest), { recursive: true });
      fs.writeFileSync(paths.scriptDest, fs.readFileSync(bundledPath, 'utf-8'), 'utf-8');
      return paths.scriptDest;
    } catch {
      fs.mkdirSync(FALLBACK_KOKORO_HOME, { recursive: true });
      fs.writeFileSync(paths.fallbackScriptDest, fs.readFileSync(bundledPath, 'utf-8'), 'utf-8');
      return paths.fallbackScriptDest;
    }
  }
  if (fs.existsSync(paths.fallbackScriptDest)) {
    return paths.fallbackScriptDest;
  }
  throw new Error('Не найден файл scripts/kokoro-tts-server.py.');
}

function runCommand(cmd, args, cwd, onLine, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, ...extraEnv },
    });
    let errBuf = '';
    let outBuf = '';

    const handle = (chunk, isErr) => {
      const txt = chunk.toString('utf8');
      if (isErr) errBuf = (errBuf + txt).slice(-4000);
      else outBuf = (outBuf + txt).slice(-4000);
      txt
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((l) => onLine?.(l));
    };

    child.stdout?.on('data', (c) => handle(c, false));
    child.stderr?.on('data', (c) => handle(c, true));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout: outBuf, stderr: errBuf });
      else {
        const last = (errBuf || outBuf)
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(-3)
          .join(' | ');
        reject(new Error(last || `Код выхода ${code}`));
      }
    });
  });
}

async function verifyVenvPackages(venvPy, cwd) {
  if (!venvPy || !fs.existsSync(venvPy)) return false;
  try {
    await runCommand(venvPy, ['-c', 'import kokoro_onnx, soundfile'], cwd);
    return true;
  } catch {
    return false;
  }
}

async function detectUvExecutable(paths) {
  const candidates = [];
  const localUv = path.join(paths.toolsDir, process.platform === 'win32' ? 'uv.exe' : 'uv');
  if (fs.existsSync(localUv)) candidates.push(localUv);

  candidates.push('uv');
  const home = process.env.USERPROFILE || process.env.HOME || '';
  if (process.platform === 'win32' && home) {
    candidates.push(
      path.join(home, '.local', 'bin', 'uv.exe'),
      path.join(home, '.cargo', 'bin', 'uv.exe'),
      path.join(process.env.LOCALAPPDATA || '', 'uv', 'uv.exe')
    );
  }

  for (const c of candidates) {
    if (!c) continue;
    if (c !== 'uv' && !fs.existsSync(c)) continue;
    try {
      await runCommand(c, ['--version'], paths.baseDir);
      return c;
    } catch {
      // try next
    }
  }
  return '';
}

async function detectPython312Or311(cwd) {
  const candidates =
    process.platform === 'win32'
      ? [
          { cmd: 'py', args: ['-3.12'] },
          { cmd: 'py', args: ['-3.11'] },
          { cmd: 'py', args: ['-3.13'] },
        ]
      : [
          { cmd: 'python3.12', args: [] },
          { cmd: 'python3.11', args: [] },
          { cmd: 'python3.13', args: [] },
        ];

  for (const cand of candidates) {
    try {
      const res = await runCommand(
        cand.cmd,
        [...cand.args, '-c', 'import sys; print(sys.executable)'],
        cwd
      );
      const exe = res.stdout.trim().split(/\r?\n/).pop();
      if (exe && fs.existsSync(exe)) return cand;
    } catch {
      // next
    }
  }
  return null;
}

async function ensureLocalVenvReady(paths) {
  fs.mkdirSync(paths.baseDir, { recursive: true });
  const venvPy = getVenvPython(paths.venvDir);

  // Fast path: local project venv already has kokoro_onnx & soundfile
  if (await verifyVenvPackages(venvPy, paths.baseDir)) {
    return venvPy;
  }

  // Clean any broken/partial venv before recreating
  if (fs.existsSync(paths.venvDir)) {
    pushLog('[Kokoro] Обнаружен неполный .kokoro-venv — пересоздаю чисто...');
    try {
      fs.rmSync(paths.venvDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }

  // Path A (Preferred): Use `uv` to install standalone Python 3.12 + venv strictly INSIDE project folder!
  const uvExe = await detectUvExecutable(paths);
  if (uvExe) {
    fs.mkdirSync(paths.pythonDir, { recursive: true });
    const uvEnv = {
      UV_PYTHON_INSTALL_DIR: paths.pythonDir,
      UV_CACHE_DIR: paths.cacheDir,
      UV_PYTHON_PREFERENCE: 'only-managed',
    };

    updateStatus({
      state: 'bootstrapping',
      baseDir: paths.baseDir,
      detail: 'Устанавливаю локальный Python 3.12 в папку проекта (.kokoro-python)…',
    });
    await runCommand(uvExe, ['python', 'install', '3.12'], paths.baseDir, pushLog, uvEnv);

    updateStatus({
      state: 'bootstrapping',
      baseDir: paths.baseDir,
      detail: 'Создаю локальное окружение .kokoro-venv на Python 3.12…',
    });
    await runCommand(
      uvExe,
      ['venv', '--python', '3.12', '--seed', paths.venvDir],
      paths.baseDir,
      pushLog,
      uvEnv
    );

    updateStatus({
      state: 'bootstrapping',
      baseDir: paths.baseDir,
      detail: 'Устанавливаю kokoro-onnx и soundfile в .kokoro-venv…',
    });
    await runCommand(
      uvExe,
      ['pip', 'install', '--python', venvPy, 'kokoro-onnx', 'soundfile'],
      paths.baseDir,
      pushLog,
      uvEnv
    );

    if (await verifyVenvPackages(venvPy, paths.baseDir)) {
      return venvPy;
    }
    throw new Error('Пакеты kokoro-onnx не прошли проверку после установки через uv.');
  }

  // Path B: System Python 3.12 / 3.11 / 3.13
  const pyCand = await detectPython312Or311(paths.baseDir);
  if (pyCand) {
    updateStatus({
      state: 'bootstrapping',
      baseDir: paths.baseDir,
      detail: 'Создаю .kokoro-venv в папке проекта…',
    });
    await runCommand(
      pyCand.cmd,
      [...pyCand.args, '-m', 'venv', paths.venvDir],
      paths.baseDir,
      pushLog
    );

    updateStatus({
      state: 'bootstrapping',
      baseDir: paths.baseDir,
      detail: 'Устанавливаю kokoro-onnx и soundfile в .kokoro-venv…',
    });
    await runCommand(
      venvPy,
      ['-m', 'pip', 'install', '--prefer-binary', 'kokoro-onnx', 'soundfile'],
      paths.baseDir,
      pushLog
    );

    if (await verifyVenvPackages(venvPy, paths.baseDir)) {
      return venvPy;
    }
  }

  throw new Error(
    'Не найден uv или Python 3.12. Запустите install-kokoro-local.bat в папке проекта — он скачает портативный Python 3.12 локально внутрь папки проекта.'
  );
}

async function startKokoroServer(options = {}) {
  const endpoint = String(options.endpoint || status.endpoint || DEFAULT_ENDPOINT).trim();
  const voice = String(options.voice || 'am_adam').trim() || 'am_adam';
  const u = validateLoopbackTtsUrl(endpoint);
  const paths = getKokoroPaths();

  const live = await pingKokoro(endpoint, 1500);
  if (live.ok) {
    const isManaged = Boolean(childProc && !childProc.killed);
    updateStatus({
      state: isManaged ? 'running' : 'external',
      managed: isManaged,
      pid: isManaged ? childProc.pid : null,
      endpoint,
      baseDir: paths.baseDir,
      engine: live.engine || 'kokoro',
      detail: isManaged
        ? `Работает локально (${live.engine || 'kokoro'}, голос ${voice})`
        : `Подключён к внешнему серверу (${live.engine || 'kokoro'})`,
    });
    return { ok: true, status: getKokoroStatus() };
  }

  if (startPromise) {
    return startPromise;
  }

  startPromise = (async () => {
    try {
      const scriptPath = ensureServerScript(paths);
      const venvPy = await ensureLocalVenvReady(paths);
      fs.mkdirSync(paths.modelsDir, { recursive: true });

      updateStatus({
        state: 'starting',
        endpoint,
        baseDir: paths.baseDir,
        detail: 'Запускаю локальный сервер Kokoro TTS (Adam)…',
      });

      const host = u.hostname === 'localhost' ? '127.0.0.1' : u.hostname;
      const port = u.port || (u.protocol === 'https:' ? '443' : '8880');

      const proc = spawn(venvPy, ['-u', scriptPath], {
        cwd: paths.baseDir,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: {
          ...process.env,
          PYTHONUNBUFFERED: '1',
          KOKORO_HOST: host,
          KOKORO_PORT: String(port),
          KOKORO_VOICE: voice,
          KOKORO_MODEL_DIR: paths.modelsDir,
        },
      });

      childProc = proc;
      let exitError = null;

      proc.stdout?.on('data', (c) => c.toString('utf8').split(/\r?\n/).forEach(pushLog));
      proc.stderr?.on('data', (c) => c.toString('utf8').split(/\r?\n/).forEach(pushLog));
      proc.on('error', (err) => {
        exitError = err.message;
        pushLog(`[Error] ${err.message}`);
      });
      proc.on('exit', (code) => {
        if (childProc === proc) childProc = null;
        if (status.state === 'running') {
          updateStatus({
            state: 'stopped',
            managed: false,
            pid: null,
            detail: code === 0 || code === null ? 'Остановлен' : `Завершён (код ${code})`,
          });
        } else if (code !== 0 && code !== null) {
          exitError =
            status.logTail[status.logTail.length - 1] || `Процесс завершился с кодом ${code}`;
        }
      });

      const deadline = Date.now() + 240000;
      while (Date.now() < deadline) {
        if (!childProc || exitError) {
          throw new Error(exitError || 'Сервер Kokoro завершился во время запуска.');
        }
        const check = await pingKokoro(endpoint, 1200);
        if (check.ok) {
          updateStatus({
            state: 'running',
            managed: true,
            pid: proc.pid,
            endpoint,
            baseDir: paths.baseDir,
            engine: check.engine || 'kokoro-onnx',
            detail: `Работает локально (${check.engine || 'kokoro-onnx'}, голос ${voice})`,
          });
          return { ok: true, status: getKokoroStatus() };
        }
        await new Promise((r) => setTimeout(r, 800));
      }

      throw new Error('Таймаут запуска сервера Kokoro TTS.');
    } catch (err) {
      stopKokoroServer();
      updateStatus({
        state: 'error',
        managed: false,
        pid: null,
        endpoint,
        baseDir: paths.baseDir,
        detail: err?.message || 'Ошибка запуска Kokoro TTS.',
      });
      return {
        ok: false,
        error: err?.message || 'Ошибка запуска Kokoro TTS.',
        status: getKokoroStatus(),
      };
    } finally {
      startPromise = null;
    }
  })();

  return startPromise;
}

function stopKokoroServer() {
  const proc = childProc;
  childProc = null;
  if (proc && !proc.killed && proc.pid) {
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(proc.pid), '/T', '/F'], {
          windowsHide: true,
          stdio: 'ignore',
        });
      } else {
        proc.kill('SIGTERM');
      }
    } catch {
      // ignore
    }
  }
  updateStatus({
    state: 'stopped',
    managed: false,
    pid: null,
    detail: 'Остановлен',
  });
  return { ok: true, status: getKokoroStatus() };
}

function autoStartKokoroIfEnabled() {
  try {
    const prog = loadProgress() || {};
    const ui = prog.uiSettings || {};
    const engine = ui.ttsEngine || 'kokoro';
    const autoStart = ui.ttsAutoStart !== false;
    const endpoint = ui.ttsEndpoint || DEFAULT_ENDPOINT;
    const voice = ui.ttsVoice || 'am_adam';

    if (engine === 'kokoro' && autoStart) {
      startKokoroServer({ endpoint, voice }).catch(() => {});
    }
  } catch {
    // ignore
  }
}

module.exports = {
  setStatusListener,
  getKokoroStatus,
  pingKokoro,
  validateLoopbackTtsUrl,
  startKokoroServer,
  stopKokoroServer,
  autoStartKokoroIfEnabled,
};

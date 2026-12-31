import { spawn } from 'child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

function killChild(proc) {
  if (!proc || proc.killed || !proc.pid) return;
  try {
    if (isWin) {
      spawn('taskkill', ['/pid', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    } else {
      proc.kill('SIGTERM');
    }
  } catch {
    // ignore
  }
}

const vite = spawn(npmCmd, ['run', 'dev'], { stdio: 'inherit', shell: isWin });
let elec = null;

async function waitForServer(url, retries = 60) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return true;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

const url = 'http://127.0.0.1:5173';
waitForServer(url).then((ready) => {
  if (!ready) {
    console.error('Vite dev server did not start in time.');
    killChild(vite);
    process.exit(1);
  }
  elec = spawn(npxCmd, ['electron', '.'], {
    stdio: 'inherit',
    shell: isWin,
    env: { ...process.env, VITE_DEV_SERVER_URL: url },
  });
  elec.on('close', (code) => {
    killChild(vite);
    process.exit(code ?? 0);
  });
});

function shutdown() {
  killChild(elec);
  killChild(vite);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

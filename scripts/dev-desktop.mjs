import { spawn } from 'child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

const vite = spawn(npmCmd, ['run', 'dev'], { stdio: 'inherit' });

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
    vite.kill();
    process.exit(1);
  }
  const elec = spawn(npxCmd, ['electron', '.'], {
    stdio: 'inherit',
    env: { ...process.env, VITE_DEV_SERVER_URL: url },
  });
  elec.on('close', (code) => {
    vite.kill();
    process.exit(code ?? 0);
  });
});

process.on('SIGINT', () => {
  vite.kill();
  process.exit(0);
});

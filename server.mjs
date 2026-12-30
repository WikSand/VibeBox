import path from 'path';
import { fileURLToPath } from 'url';
import { loadEnvFile } from './server/env.mjs';
import { createApp } from './server/createApp.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnvFile(__dirname);

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const DIST_DIR = path.join(__dirname, 'dist');

const app = createApp({ distDir: DIST_DIR });

app.listen(PORT, HOST, () => {
  console.log(`MarkupLab AI server listening on http://${HOST}:${PORT}`);
});

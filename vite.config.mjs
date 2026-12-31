import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8'));
const codeSplit = process.env.VITE_CODE_SPLIT === '1';

/**
 * Removes `type="module"` and `crossorigin` in production HTML so `dist/index.html`
 * can be opened directly via file:// in a browser, in Electron, or via localhost
 * with zero CORS issues and zero external requests.
 */
function classicLocalScriptPlugin() {
  return {
    name: 'classic-local-script',
    apply: 'build',
    transformIndexHtml(html) {
      return html
        .replace(
          /<script\s+type="module"\s+crossorigin\s+src="([^"]+)"><\/script>/g,
          '<script defer src="$1"></script>'
        )
        .replace(/<script\s+type="module"\s+src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
        .replace(/<link\s+rel="stylesheet"\s+crossorigin\s+href="([^"]+)">/g, '<link rel="stylesheet" href="$1">');
    },
  };
}

export default defineConfig({
  plugins: codeSplit ? [react()] : [react(), classicLocalScriptPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version || '0.0.0'),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  base: './',
  server: {
    host: process.env.HOST || '127.0.0.1',
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    cssCodeSplit: codeSplit,
    rollupOptions: {
      output: codeSplit
        ? {
            format: 'es',
            inlineDynamicImports: false,
            manualChunks: {
              'react-vendor': ['react', 'react-dom', 'zustand'],
              codemirror: [
                '@codemirror/autocomplete',
                '@codemirror/commands',
                '@codemirror/lang-css',
                '@codemirror/lang-html',
                '@codemirror/lang-javascript',
                '@codemirror/lang-python',
                '@codemirror/lang-sql',
                '@codemirror/language',
                '@codemirror/search',
                '@codemirror/state',
                '@codemirror/view',
                '@lezer/highlight',
              ],
              icons: ['lucide-react'],
            },
          }
        : {
            format: 'iife',
            inlineDynamicImports: true,
            entryFileNames: 'assets/app-[hash].js',
            assetFileNames: 'assets/app-[hash][extname]',
          },
    },
  },
});

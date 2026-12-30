import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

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
        .replace(/<script\s+type="module"\s+crossorigin\s+src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
        .replace(/<script\s+type="module"\s+src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
        .replace(/<link\s+rel="stylesheet"\s+crossorigin\s+href="([^"]+)">/g, '<link rel="stylesheet" href="$1">');
    },
  };
}

export default defineConfig({
  plugins: [react(), classicLocalScriptPlugin()],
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
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/app-[hash].js',
        assetFileNames: 'assets/app-[hash][extname]',
      },
    },
  },
});

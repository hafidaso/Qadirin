import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { createClaudeMiddleware } from './server/claudeProxy.mjs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'qadirin-offline-entrypoints',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        // Every page, about 660 KB compressed, so each one opens offline even if it was never visited.
        const files = Object.keys(bundle).filter((name) => /\.(js|css)$/.test(name));
        const worker = readFileSync(new URL('./public/sw.js', import.meta.url), 'utf8');
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: worker.replace("'__BUILD_ASSETS__'", files.map((f) => JSON.stringify('/' + f)).join(',')),
        });
      },
    },
    {
      name: 'qadirin-claude-api-proxy',
      configureServer(server) {
        server.middlewares.use(createClaudeMiddleware());
      },
      configurePreviewServer(server) {
        server.middlewares.use(createClaudeMiddleware());
      },
    },
  ],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
});

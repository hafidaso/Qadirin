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
        // Only static dependencies. The office WebGL renderer remains on demand.
        const files = new Set<string>();
        const include = (name: string) => {
          if (files.has(name)) return;
          files.add(name);
          const part = bundle[name];
          if (part?.type === 'chunk') part.imports.forEach(include);
        };
        for (const [name, part] of Object.entries(bundle)) {
          if (part.type === 'chunk' && (part.isEntry || ['RightsGuideView', 'JobAdapterView'].includes(part.name)))
            include(name);
          if (name.endsWith('.css')) include(name);
        }
        const worker = readFileSync(new URL('./public/sw.js', import.meta.url), 'utf8');
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: worker.replace("'__BUILD_ASSETS__'", Array.from(files, (f) => JSON.stringify('/' + f)).join(',')),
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

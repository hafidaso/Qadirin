import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createClaudeMiddleware } from './server/claudeProxy.mjs';

export default defineConfig({
  plugins: [
    react(),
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

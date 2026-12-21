/**
 * Secure server-side proxy for Anthropic Claude Messages API.
 * Never exposes ANTHROPIC_API_KEY to the browser bundle.
 * Used both as Vite dev middleware (vite.config.ts) and standalone Node server:
 *   ANTHROPIC_API_KEY=sk-ant-... node server/claudeProxy.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export function loadLocalEnv(rootDir = process.cwd()) {
  const envPath = path.join(rootDir, '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

export function getClaudeConfig() {
  loadLocalEnv();
  const apiKey = process.env.ANTHROPIC_API_KEY || '';
  const model = process.env.CLAUDE_MODEL || 'claude-sonnet-4-5';
  return { configured: Boolean(apiKey), apiKey, model };
}

export async function handleClaudeRequest(bodyObj) {
  const { configured, apiKey, model } = getClaudeConfig();
  if (!configured) {
    return { status: 503, json: { error: 'ANTHROPIC_API_KEY not configured', configured: false } };
  }

  const { system, messages, maxTokens = 900, temperature = 0.2 } = bodyObj || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return { status: 400, json: { error: 'messages array is required' } };
  }

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: Math.min(2000, Math.max(100, Number(maxTokens) || 900)),
        temperature,
        system: typeof system === 'string' ? system : undefined,
        messages,
      }),
    });

    const data = await resp.json();
    if (!resp.ok) {
      return { status: resp.status, json: { error: data?.error?.message || 'Anthropic API error', configured: true } };
    }
    const text = Array.isArray(data.content)
      ? data.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n')
      : '';
    return { status: 200, json: { text, model: data.model || model, configured: true } };
  } catch (err) {
    return {
      status: 502,
      json: { error: err instanceof Error ? err.message : 'Network error calling Claude API', configured: true },
    };
  }
}

export function createClaudeMiddleware() {
  return async (req, res, next) => {
    const url = req.url || '';
    if (url.startsWith('/api/claude/status') && req.method === 'GET') {
      const cfg = getClaudeConfig();
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ configured: cfg.configured, model: cfg.model }));
      return;
    }
    if (url.startsWith('/api/claude') && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 8_000_000) req.destroy();
      });
      req.on('end', async () => {
        try {
          const parsed = raw ? JSON.parse(raw) : {};
          const out = await handleClaudeRequest(parsed);
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(out.json));
        } catch {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Invalid JSON request body' }));
        }
      });
      return;
    }
    next();
  };
}

// Standalone mode: node server/claudeProxy.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 8787);
  const mw = createClaudeMiddleware();
  http
    .createServer((req, res) => {
      res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || 'http://127.0.0.1:5173');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
      }
      mw(req, res, () => {
        res.statusCode = 404;
        res.end('Not found');
      });
    })
    .listen(port, '127.0.0.1', () => {
      const cfg = getClaudeConfig();
      console.log(`Qadirin Claude proxy listening on http://127.0.0.1:${port} (configured=${cfg.configured})`);
    });
}

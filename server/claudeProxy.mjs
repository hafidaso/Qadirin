/**
 * Secure server-side proxy for Anthropic Claude Messages API.
 * Never exposes ANTHROPIC_API_KEY to the browser bundle.
 * Used by the Vite dev server (vite.config.ts) and by the hosted functions in api/claude/.
 */

import Anthropic from '@anthropic-ai/sdk';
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
  const model = process.env.CLAUDE_MODEL || 'claude-opus-5-5';
  return { configured: Boolean(apiKey), apiKey, model };
}

const calls = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_CALLS = 20;

/** The key is paid for by the project: only this site's own pages may use it, and not without limit. */
export function refuseCall({ origin, host, ip }, now = Date.now()) {
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return { status: 403, json: { error: 'Forbidden' } };
  // shortcut: counted in memory per server instance, use a shared store if the site gets real traffic
  const recent = (calls.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_CALLS) return { status: 429, json: { error: 'Too many requests' } };
  if (calls.size > 5000) calls.clear();
  calls.set(ip, [...recent, now]);
  return null;
}

export async function handleClaudeRequest(bodyObj) {
  const { configured, apiKey, model } = getClaudeConfig();
  if (!configured) {
    return { status: 503, json: { error: 'ANTHROPIC_API_KEY not configured', configured: false } };
  }

  const { system, messages, maxTokens = 900 } = bodyObj || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return { status: 400, json: { error: 'messages array is required' } };
  }

  try {
    const client = new Anthropic({ apiKey, timeout: 50_000, maxRetries: 1 });
    const message = await client.beta.messages.create({
      model,
      // The model thinks before it answers and that counts too, so leave room beyond the answer itself.
      max_tokens: Math.min(2000, Math.max(100, Number(maxTokens) || 900)) + 3000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: typeof system === 'string' ? system : undefined,
      messages,
    });
    if (message.stop_reason !== 'end_turn') {
      return { status: 502, json: { error: `Incomplete answer (${message.stop_reason})`, configured: true } };
    }
    const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    return { status: 200, json: { text, model: message.model, configured: true } };
  } catch (err) {
    console.error('Claude call failed:', err instanceof Error ? err.message : err);
    const status = err instanceof Anthropic.APIError && err.status ? err.status : 502;
    return { status, json: { error: 'Claude is unavailable', configured: true } };
  }
}

const clean = (value) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 80) : '');

/** Only the fictional candidate's applications, only to the address set on the server: visitors choose neither recipient nor text. */
export function applicationEmail({ offerId, title, company, lang } = {}, origin) {
  if (!/^off-\d+$/.test(offerId) || !clean(title) || !clean(company)) return null;
  const link = `${origin}/#/employeur?candidature=${offerId}`;
  const job = clean(title);
  if (lang === 'ar') return { subject: `طلب عمل جديد (تجريبي): ${job}`, text: `تلقت ${clean(company)} طلب عمل من هبة لمنصب «${job}».\n\nلقراءة الملف والرد عليه:\n${link}\n\nهبة شخصية غير حقيقية. لا نذكر حاجيات المترشحين في البريد احترامًا لخصوصيتهم.` };
  if (lang === 'en') return { subject: `New application (demo): ${job}`, text: `${clean(company)} received an application from Hiba for “${job}”.\n\nRead the profile and answer:\n${link}\n\nHiba is a fictional person. To respect privacy, candidates’ needs are never written in e-mails.` };
  return { subject: `Nouvelle candidature (démo) : ${job}`, text: `${clean(company)} a reçu une candidature de Hiba pour le poste « ${job} ».\n\nLire le profil et répondre :\n${link}\n\nHiba est une personne fictive. Par respect de la vie privée, les besoins des candidats ne sont jamais écrits dans les e-mails.` };
}

export async function handleApplication(bodyObj, origin) {
  loadLocalEnv();
  const { RESEND_API_KEY: key, DEMO_COMPANY_EMAIL: to } = process.env;
  if (!key || !to) return { status: 503, json: { error: 'E-mail not configured' } };
  const email = applicationEmail(bodyObj ?? {}, origin);
  if (!email) return { status: 400, json: { error: 'Invalid application' } };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      // shortcut: this sender only writes to the Resend account's own address, use a verified domain for real companies
      body: JSON.stringify({ from: 'Qadirin <onboarding@resend.dev>', to, ...email }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { status: 200, json: { sent: true } };
    console.error('E-mail refused:', res.status);
  } catch (err) {
    console.error('E-mail failed:', err instanceof Error ? err.message : err);
  }
  return { status: 502, json: { error: 'E-mail not sent' } };
}

// Same voices as scripts/make_audio.ts, so recorded and live texts sound alike.
const VOICES = { ar: 'ar-MA-MounaNeural', fr: 'fr-FR-YvetteNeural', en: 'en-GB-HollieNeural' };
const MAX_SPEECH = 3000;

/** Reads any text with Azure Speech. Answers { status, audio } or { status, json }. */
export async function handleSpeech({ text, lang } = {}) {
  loadLocalEnv();
  const { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region } = process.env;
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_SPEECH || !Object.hasOwn(VOICES, lang)) return { status: 400, json: { error: 'Invalid text' } };
  if (!key || !region) return { status: 503, json: { error: 'Voice not configured' } };
  const voice = VOICES[lang];
  // Quotation marks, direction marks and control characters have no sound.
  const spoken = text.replace(/[«»\u2066\u2069]/g, '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  try {
    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'Qadirin',
      },
      body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.slice(0, 5)}"><voice name="${voice}"><prosody rate="-6%">${spoken}</prosody></voice></speak>`,
      signal: AbortSignal.timeout(20_000),
    });
    if (res.ok) return { status: 200, audio: Buffer.from(await res.arrayBuffer()) };
    console.error('Voice refused:', res.status);
  } catch (err) {
    console.error('Voice failed:', err instanceof Error ? err.message : err);
  }
  return { status: 502, json: { error: 'Voice unavailable' } };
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
    const isApplication = url === '/api/application';
    const isSpeech = url === '/api/tts';
    if ((isApplication || isSpeech || url.startsWith('/api/claude')) && req.method === 'POST') {
      const refused = refuseCall({ origin: req.headers.origin, host: req.headers.host, ip: (isSpeech ? 'tts ' : '') + req.socket.remoteAddress });
      if (refused) {
        res.statusCode = refused.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(refused.json));
        return;
      }
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 8_000_000) req.destroy();
      });
      req.on('end', async () => {
        try {
          const parsed = raw ? JSON.parse(raw) : {};
          const out = isSpeech ? await handleSpeech(parsed) : isApplication ? await handleApplication(parsed, req.headers.origin) : await handleClaudeRequest(parsed);
          res.statusCode = out.status;
          res.setHeader('Content-Type', out.audio ? 'audio/mpeg' : 'application/json');
          res.end(out.audio ?? JSON.stringify(out.json));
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

import { expect, test } from 'bun:test';
// @ts-expect-error plain JavaScript module without types
import { handleSpeech, refuseCall } from '../server/claudeProxy.mjs';

test('only this site may use the paid key, and not without limit', () => {
  const own = { origin: 'https://qadirin.vercel.app', host: 'qadirin.vercel.app', ip: '1.1.1.1' };
  expect(refuseCall({ ...own, origin: undefined }, 0)?.status).toBe(403);
  expect(refuseCall({ ...own, origin: 'https://other.example' }, 0)?.status).toBe(403);
  for (let i = 0; i < 20; i++) expect(refuseCall(own, i)).toBeNull();
  expect(refuseCall(own, 30)?.status).toBe(429);
  expect(refuseCall({ ...own, ip: '2.2.2.2' }, 30)).toBeNull();
  expect(refuseCall(own, 11 * 60 * 1000)).toBeNull();
});

test('a text is spoken with the voice of its language, and markup in it stays text', async () => {
  const realFetch = globalThis.fetch;
  const { AZURE_SPEECH_KEY, AZURE_SPEECH_REGION } = process.env;
  let ssml = '';
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    ssml = String(init.body);
    return new Response('mp3');
  }) as unknown as typeof fetch;
  process.env.AZURE_SPEECH_KEY = 'test';
  process.env.AZURE_SPEECH_REGION = 'test';
  try {
    expect((await handleSpeech({ text: 'a </voice> & «b»', lang: 'ar' })).audio.toString()).toBe('mp3');
    expect(ssml).toContain('ar-MA-MounaNeural');
    expect(ssml).toContain('a &lt;/voice&gt; &amp; b');
    for (const bad of [{ text: 'a', lang: 'de' }, { text: ' ', lang: 'fr' }, { text: 'a'.repeat(3001), lang: 'fr' }, undefined])
      expect((await handleSpeech(bad)).status).toBe(400);
    process.env.AZURE_SPEECH_KEY = '';
    expect((await handleSpeech({ text: 'a', lang: 'fr' })).status).toBe(503);
  } finally {
    globalThis.fetch = realFetch;
    for (const [name, value] of Object.entries({ AZURE_SPEECH_KEY, AZURE_SPEECH_REGION })) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

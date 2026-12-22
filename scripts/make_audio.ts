/**
 * Records the fixed texts of the site with Microsoft's neural voices (edge-tts, needs `uv` and a connection).
 * Run after changing a text: bun scripts/make_audio.ts
 * Only new texts are recorded; recordings no longer used are removed.
 */
import { mkdir, readdir, rm } from 'node:fs/promises';
import pageSpeech from '../src/data/page_speech.json';
import demarches from '../src/data/demarches.json';
import { RIGHTS_GUIDES, guideSpeech, titleSpeech } from '../src/data/rightsGuides';
import { TTS_CLIPS } from '../src/data/ttsClips';
import type { Demarche, Lang } from '../src/types';
import { audioKey } from '../src/utils/audioKey';
import { regionGaps } from '../src/utils/coverage';
import { mapTour } from '../src/utils/mapTour';

const VOICES: Record<Lang, string> = { ar: 'ar-MA-MounaNeural', fr: 'fr-FR-YvetteNeural', en: 'en-GB-HollieNeural' };
const DIR = 'public/audio';

const texts = new Map<string, [Lang, string]>();
const add = (lang: Lang, text: string) => texts.set(audioKey(text, lang), [lang, text]);
for (const lang of Object.keys(VOICES) as Lang[]) {
  Object.values(TTS_CLIPS).forEach((c) => add(lang, c.texts[lang]));
  mapTour(regionGaps()).forEach((s) => add(lang, s.text[lang]));
  Object.values(RIGHTS_GUIDES).forEach((g) => add(lang, guideSpeech(g, lang)));
  (demarches as Demarche[]).forEach((d) => add(lang, titleSpeech(d, lang)));
  // Headings, introductions and demo profiles of the pages, one entry per line read aloud.
  pageSpeech[lang].forEach((text) => add(lang, text));
  await mkdir(`${DIR}/${lang}`, { recursive: true });
}

// Quotation marks and direction marks have no sound.
const spoken = (text: string) => text.replace(/[«»]/g, '').replace(/\u2066|\u2069/g, '');
const queue = [...texts].filter(([key]) => Bun.file(`${DIR}/${key}.mp3`).size === 0);
console.log(texts.size, 'texts,', queue.length, 'to record');
const failed: string[] = [];
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let job = queue.pop(); job; job = queue.pop()) {
    const [key, [lang, text]] = job;
    const out = `${DIR}/${key}.mp3`;
    const run = Bun.spawn(['uvx', 'edge-tts', '--voice', VOICES[lang], '--rate=-6%', '--text', spoken(text), '--write-media', out], { stdout: 'ignore', stderr: 'ignore' });
    if ((await run.exited) !== 0 || Bun.file(out).size < 2000) {
      failed.push(key);
      await rm(out, { force: true });
    }
  }
}));
for (const lang of Object.keys(VOICES)) {
  for (const file of await readdir(`${DIR}/${lang}`)) if (!texts.has(`${lang}/${file.replace('.mp3', '')}`)) await rm(`${DIR}/${lang}/${file}`);
}
await Bun.write('src/data/audio_clips.json', JSON.stringify([...texts.keys()].filter((k) => !failed.includes(k)).sort(), null, 1));
console.log(failed.length ? `Failed, run again: ${failed.join(' ')}` : 'All recorded');

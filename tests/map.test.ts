import { expect, test } from 'bun:test';
import pageSpeech from '../src/data/page_speech.json';
import recorded from '../src/data/audio_clips.json';
import demarches from '../src/data/demarches.json';
import shapes from '../src/data/province_shapes.json';
import { PROVINCES } from '../src/data/provinces';
import { RIGHTS_GUIDES, guideSpeech, titleSpeech } from '../src/data/rightsGuides';
import { TTS_CLIPS } from '../src/data/ttsClips';
import type { Demarche, Lang } from '../src/types';
import { audioKey } from '../src/utils/audioKey';
import { loadAfter, openingOrder, regionGaps } from '../src/utils/coverage';
import { mapTour } from '../src/utils/mapTour';

const regions = regionGaps();

test('the plan opens every missing desk once, neediest region first, and lowers its load', () => {
  const order = openingOrder(regions);
  const names = order.map((s) => s.province.nameFr);
  expect(new Set(names).size).toBe(regions.flatMap((r) => r.uncovered).length);
  expect(order[0].region).toBe(regions[0]);
  expect(loadAfter(regions[0], new Set())).toBe(regions[0].peoplePerCentre);
  expect(loadAfter(regions[0], new Set(names))).toBeCloseTo(regions[0].people / (regions[0].coaphCount + regions[0].uncovered.length));
});

test('the 3D map draws all 75 provinces', () => expect(Object.keys(shapes).sort()).toEqual(PROVINCES.map((p) => p.nameFr).sort()));

test('every fixed text has its recording: otherwise run bun scripts/make_audio.ts', async () => {
  const missing: string[] = [];
  for (const lang of ['fr', 'ar', 'en'] as Lang[]) {
    const texts = [
      ...Object.values(TTS_CLIPS).map((c) => c.texts[lang]),
      ...mapTour(regions).map((s) => s.text[lang]),
      ...Object.values(RIGHTS_GUIDES).map((g) => guideSpeech(g, lang)),
      ...(demarches as Demarche[]).map((d) => titleSpeech(d, lang)),
      ...pageSpeech[lang],
    ];
    for (const text of texts) {
      const key = audioKey(text, lang);
      if (!recorded.includes(key) || !(await Bun.file(`public/audio/${key}.mp3`).exists())) missing.push(text);
    }
  }
  expect(missing).toEqual([]);
});

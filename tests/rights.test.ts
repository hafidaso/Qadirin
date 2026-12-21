import { expect, test } from 'bun:test';
import details from '../src/data/demarche_details.json';
import demarches from '../src/data/demarches.json';
import { RIGHTS_GUIDES, guideFor } from '../src/data/rightsGuides';

test('every procedure opens on a guide with a source, and no guide points to a missing procedure', () => {
  const items = details.items as Record<string, { page: string; docs: string[] }>;
  for (const d of demarches) expect([d.id, !!guideFor(d.id)]).toEqual([d.id, true]);
  for (const id of Object.values(RIGHTS_GUIDES).flatMap((g) => g.ids)) {
    expect(demarches.some((d) => d.id === id)).toBe(true);
    if (!['sp-626', 'sp-299', 'sp-300'].includes(id)) expect(items[id].docs.length).toBeGreaterThan(0);
  }
});

test('every official document has French and English wording, except bare form numbers', () => {
  const docs = details.docs as Record<string, string[]>;
  const missing = Object.values(details.items).flatMap((i) => i.docs).filter((d) => docs[d]?.length !== 2 && !/^استمارة رقم ?[A-Z]/.test(d));
  expect(missing).toEqual([]);
});

test('every video has its file, cover and captions', async () => {
  for (const { video } of Object.values(RIGHTS_GUIDES)) {
    if (video) for (const end of ['mp4', 'jpg', 'ar.vtt']) expect([video, end, await Bun.file(`public/media/droits/${video}.${end}`).exists()]).toEqual([video, end, true]);
  }
});

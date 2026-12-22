import { expect, test } from 'bun:test';
import { ALL_SKILLS } from '../src/data/adaptationCatalog';
import { CONTRACTS, DEMO_OFFERS, DIPLOMAS, DISABILITIES, currentOffers } from '../src/data/offerSheet';
import { PROVINCES } from '../src/data/provinces';
import { fromRow, toRow } from '../src/store/useOnlineOffers';
import { matchesSearch, offerLabel, offerText } from '../src/utils/discovery';

test('the five example offers fill the whole sheet with values from the lists', () => {
  expect(DEMO_OFFERS).toHaveLength(5);
  for (const offer of DEMO_OFFERS) {
    expect(Object.keys(offer).sort()).toEqual(Object.keys(DEMO_OFFERS[0]).sort());
    expect(offer.disabilities.length).toBeGreaterThan(0);
    expect(PROVINCES.find((p) => p.nameFr === offer.city)?.regionCode).toBe(offer.regionCode);
    expect(offer.skills.every((skill) => ALL_SKILLS.includes(skill))).toBe(true);
    for (const lang of ['ar', 'en'] as const) expect(offerLabel(offer, lang).tasks).not.toBe(offer.tasks);
  }
  const covered = new Set(DEMO_OFFERS.flatMap((offer) => offer.disabilities));
  expect(covered.size).toBe(Object.keys(DISABILITIES).length);
});

test('offers are found by type of disability', () => {
  expect(DEMO_OFFERS.filter((offer) => matchesSearch(offerText(offer), 'احتياجات بصرية')).map((offer) => offer.id)).toEqual(['off-4']);
});

test('an offer published with the earlier form is kept, old examples are replaced', () => {
  const old = { ...DEMO_OFFERS[0], id: 'off-x', isDemo: undefined, title: 'Comptable', contract: 'CDI · 4 500 MAD', salary: '4 500 MAD' };
  const offers = currentOffers([old, { ...old, id: 'off-1', isDemo: true }]);
  expect(offers.map((offer) => offer.id)).toEqual(['off-x', ...DEMO_OFFERS.map((offer) => offer.id)]);
  expect(offers[0]).toMatchObject({ title: 'Comptable', contract: 'cdi', salary: 4500, disabilities: [] });
  expect(currentOffers(offers)).toEqual(offers);
});

test('the database accepts exactly the answers of the sheet', async () => {
  const sql = await Bun.file('supabase/migrations/20261221223215_offers.sql').text();
  const listed = (start: string) => [...sql.slice(sql.indexOf(start) + start.length).split(/[\])]/)[0].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
  expect(listed('disabilities <@ array[')).toEqual(Object.keys(DISABILITIES).sort());
  expect(listed('contract in (')).toEqual(Object.keys(CONTRACTS).sort());
  expect(listed('diploma in (')).toEqual([...DIPLOMAS].sort());
  expect(listed('skills <@ array[')).toEqual([...ALL_SKILLS].sort());
  expect(listed('region_code in (')).toEqual([...new Set(PROVINCES.map((p) => p.regionCode))].sort());
});

test('an offer comes back from the database unchanged', () => {
  const { id, createdAt, company, isDemo, ...sheet } = DEMO_OFFERS[3];
  expect(fromRow({ ...toRow(DEMO_OFFERS[3]), id, company, created_at: createdAt })).toEqual({ ...sheet, id, createdAt, company, online: true });
  expect(toRow(DEMO_OFFERS[3])).not.toHaveProperty('company');
});

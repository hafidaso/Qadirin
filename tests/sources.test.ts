import { test, expect } from 'bun:test';
import { allStructures, demarches } from '../src/data/qadirinData';
import { counts, datasets, geo, exact, placeSource } from '../src/data/sourceFacts';
import base from '../src/data/structures.json';
test('snapshot counts distinguish the four corrected geoportal records', () => {
  expect(new Set(datasets.map((d) => d.id)).size).toBe(10);
  expect(new Set(allStructures.map((p) => p.id)).size).toBe(1414);
  expect(counts.coaph).toBe(80);
  expect(geo.length).toBe(413);
  expect(exact.length).toBe(409);
  expect(base.filter((x) => x.coordQuality === 'gps_exact').length).toBe(geo.length);
  expect(new Set(demarches.map((d) => d.id)).size).toBe(38);
  expect(Object.values(placeSource).every((id) => datasets.some((d) => d.id === id))).toBe(true);
});
import { procedureTitle } from '../src/data/guideLabels';
test('each listed procedure has an English heading', () => {
  for (const item of demarches) expect(procedureTitle(item, 'en')).not.toEqual(item.titleFr);
});

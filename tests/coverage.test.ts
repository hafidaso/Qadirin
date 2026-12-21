import { expect, test } from 'bun:test';
import { allStructures } from '../src/data/qadirinData';
import { regionGaps, uncoveredProvinces } from '../src/utils/coverage';

test('crossing the two files finds the provinces without a COAPH centre', () => {
  expect(uncoveredProvinces().map((p) => p.nameFr).sort()).toEqual(
    ['Al Hoceïma', 'Chefchaouen', 'El Hajeb', 'Fahs-Anjra', 'Midelt', 'M’diq-Fnideq', 'Ouezzane', 'Sefrou', 'Sidi Bennour', 'Tanger-Assilah']
  );
});

test('a new centre takes its province off the list', () => {
  const opened = { ...allStructures.find((s) => s.category === 'coaph')!, province: 'ميدلت' };
  expect(uncoveredProvinces([...allStructures, opened]).some((p) => p.nameFr === 'Midelt')).toBe(false);
});

test('only open youth centres are proposed, and the first region has the most gaps', () => {
  expect(uncoveredProvinces().every((p) => p.hosts.every((h) => h.operational))).toBe(true);
  const [first, ...others] = regionGaps();
  expect(first.code).toBe('TTA');
  expect(others.every((r) => r.uncovered.length < first.uncovered.length)).toBe(true);
});

test('regional estimates add up to the national census figure', () => {
  const total = regionGaps().reduce((sum, r) => sum + r.people, 0);
  expect(Math.abs(total / 1_734_000 - 1)).toBeLessThan(0.02);
});

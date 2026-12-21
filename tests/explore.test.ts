import { expect, test } from 'bun:test';
import { PROVINCES, provinceOf } from '../src/data/provinces';
import { allStructures } from '../src/data/qadirinData';
import { uncoveredProvinces } from '../src/utils/coverage';
import { NO_FILTERS, filterPlaces, filterProvinces, toCsv } from '../src/utils/explore';

test('every place belongs to one of the 75 provinces, in the right region', () => {
  expect(PROVINCES.length).toBe(75);
  expect(allStructures.filter((s) => !provinceOf(s)).map((s) => s.province)).toEqual([]);
  expect(filterPlaces({ ...NO_FILTERS, province: 'Essaouira' }).every((s) => s.regionCode === 'MSF')).toBe(true);
});

test('filters combine, and no filter keeps everything', () => {
  expect(filterPlaces(NO_FILTERS).length).toBe(allStructures.length);
  const closed = filterPlaces({ ...NO_FILTERS, region: 'TTA', type: 'mjcc', closedOnly: true });
  expect(closed.length).toBe(allStructures.filter((s) => s.regionCode === 'TTA' && s.operational === false).length);
  expect(filterPlaces({ ...NO_FILTERS, query: 'ميدلت', type: 'hospital' }).length).toBe(2);
});

test('the dashboard and the proposed decision name the same provinces', () => {
  const gaps = filterProvinces({ ...NO_FILTERS, gapsOnly: true }).map((p) => p.nameFr).sort();
  expect(gaps).toEqual(uncoveredProvinces().map((p) => p.nameFr).sort());
});

test('the exported file cannot run a formula', () => {
  expect(toCsv([['=1+1', 'a "b"', -2]])).toBe('\ufeff"\'=1+1";"a ""b""";"-2"');
});

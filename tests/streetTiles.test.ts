import { expect, test } from 'bun:test';
import { showsStreets } from '../src/utils/streetTiles';

test('street pictures cover towns, never the contested lines of the south', () => {
  expect(showsStreets(9, 33.4, 33.9, -7.8, -7.1)).toBe(true); // Casablanca
  expect(showsStreets(12, 26.7, 26.8, -11.7, -11.6)).toBe(true); // Es-Semara
  expect(showsStreets(9, 26.4, 27.0, -12.0, -11.2)).toBe(false); // the same town from too far
  expect(showsStreets(12, 26.7, 26.8, -11.45, -11.35)).toBe(false); // the desert east of it
  expect(showsStreets(5, 20, 28, -17, -8)).toBe(false);
});

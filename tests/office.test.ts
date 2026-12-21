import { expect, test } from 'bun:test';
import { ADAPTATION_RULES } from '../src/data/adaptationCatalog';
import { journey, LOBBY, RAMP, UPSTAIRS } from '../src/utils/office';
import { buildOffice } from '../src/utils/officeModel';

test('Hiba stops at the steps, then at the lift, then reaches her desk', () => {
  const height = (accepted: string[]) => journey(['mobility_ramp'], accepted).points.at(-1)![1];
  expect(journey(['mobility_ramp'], []).blockedBy).toBe('ramp-door');
  expect(height([])).toBe(0);
  // The lift alone does not help someone who cannot enter.
  expect(journey(['mobility_ramp'], ['elevator-braille']).blockedBy).toBe('ramp-door');
  expect(journey(['mobility_ramp'], ['ramp-door']).blockedBy).toBe('elevator-braille');
  expect(height(['ramp-door'])).toBe(LOBBY);
  expect(journey(['mobility_ramp'], ['ramp-door', 'elevator-braille']).blockedBy).toBeUndefined();
  expect(height(['ramp-door', 'elevator-braille'])).toBe(UPSTAIRS);
  expect(journey(['hearing_written'], []).blockedBy).toBeUndefined();
});

test('the drawn ramp follows the guide: 5 % at most, and no landing needed under 10 m', () => {
  expect(LOBBY / RAMP.length).toBeLessThanOrEqual(0.05 + 1e-9);
  expect(RAMP.length).toBeLessThanOrEqual(10);
  expect(RAMP.width).toBeGreaterThanOrEqual(1.2);
});

test('every measure changes something in the office', () => {
  const { parts } = buildOffice();
  expect([...parts.keys()].sort()).toEqual(ADAPTATION_RULES.map((r) => r.id).sort());
  for (const p of parts.values()) expect(Math.min(p.before.children.length, p.after.children.length)).toBeGreaterThan(0);
});

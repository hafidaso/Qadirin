import type { NeedKey } from '../data/adaptationCatalog';

type Point = [x: number, y: number, z: number];

// Metres. Three steps of 16 cm lead to the door; the offices are one storey higher.
export const LOBBY = 0.48;
export const UPSTAIRS = LOBBY + 2.6;
/** A 5 % slope (official guide) makes the ramp this long: it cannot be a short plank beside the steps. */
export const RAMP = { slope: 0.05, width: 1.2, length: LOBBY / 0.05 };
export const PORCH_X = 2.4;

const START: Point = [7.2, 0, 8.6];
const STEPS: Point = [4, 0, 7.8];
const DESK: Point = [-3, UPSTAIRS, -3.2];

// `gate`: the measure without which nobody in a wheelchair gets to this point.
const WHEELS: { at: Point; gate?: string }[] = [
  { at: START },
  { at: STEPS },
  { at: [PORCH_X - RAMP.length - 0.8, 0, 7.8], gate: 'ramp-door' },
  { at: [PORCH_X - RAMP.length - 0.8, 0, 4.8] },
  { at: [PORCH_X - RAMP.length, 0, 4.8] },
  { at: [PORCH_X, LOBBY, 4.8] },
  { at: [3.9, LOBBY, 4.8] },
  { at: [3.9, LOBBY, 2.6] },
  { at: [2.7, LOBBY, 0.9] },
  { at: [2.7, LOBBY, -1.9], gate: 'elevator-braille' },
  { at: [2.7, UPSTAIRS, -1.9] },
  { at: [2.7, UPSTAIRS, -3.2] },
  { at: DESK },
];
const ON_FOOT: { at: Point; gate?: string }[] = [
  { at: START },
  { at: STEPS },
  { at: [4, 0, 6.5] },
  { at: [4, LOBBY, 5.6] },
  { at: [3.9, LOBBY, 2.6] },
  { at: [1.3, LOBBY, -0.45] },
  { at: [0.9, LOBBY, -0.45] },
  { at: [-3.4, UPSTAIRS, -0.45] },
  { at: [-3.8, UPSTAIRS, -0.45] },
  { at: [-3.8, UPSTAIRS, -1.8] },
  { at: DESK },
];

/** How far the person gets with the measures accepted so far. */
export function journey(needs: NeedKey[], accepted: string[]): { wheels: boolean; points: Point[]; blockedBy?: string } {
  const wheels = needs.includes('mobility_ramp');
  const path = wheels ? WHEELS : ON_FOOT;
  const stop = path.findIndex((p) => p.gate && !accepted.includes(p.gate));
  return { wheels, points: (stop < 0 ? path : path.slice(0, stop)).map((p) => p.at), blockedBy: path[stop]?.gate };
}

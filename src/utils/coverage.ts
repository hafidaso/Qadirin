import { allStructures, regionalStats } from '../data/qadirinData';
import type { RegionStat, Structure } from '../types';
import { PROVINCES, provinceOf, type Province } from '../data/provinces';

// HCP, 2024 census: legal population by region (hcp.ma/file/242227, table 2) and
// disability prevalence in % (hcp.ma/file/247343, March 2026, table 7).
const CENSUS: Record<string, [population: number, prevalence: number]> = {
  TTA: [4030222, 4.9], ORI: [2294665, 5.9], FMK: [4467911, 5.8], RSK: [5132639, 4.4],
  BMK: [2525801, 5.2], CAS: [7688967, 4.1], MSF: [4892393, 4.8], DRT: [1655623, 4.8],
  SMS: [3020431, 4.5], GON: [448685, 4.6], LSH: [451028, 3.0], DOD: [219965, 2.2],
};
export const CENSUS_REPORT = 'https://www.hcp.ma/file/247343';

export interface UncoveredProvince extends Province {
  /** Open youth centres that could host an orientation desk, towns first. */
  hosts: Structure[];
  closed: number;
}

export interface RegionGap extends RegionStat {
  uncovered: UncoveredProvince[];
  /** % of residents with a disability. */
  prevalence: number;
  /** Our estimate: population × prevalence. The census report gives no count by region. */
  people: number;
  peoplePerCentre: number;
}

/** Crosses two data.gov.ma files: provinces that have youth centres but no COAPH centre. */
export function uncoveredProvinces(structures: Structure[] = allStructures): UncoveredProvince[] {
  const served = new Set(structures.filter((s) => s.category === 'coaph').map(provinceOf));
  const youth = structures.filter((s) => s.category === 'mjcc');
  return PROVINCES.filter((p) => !served.has(p) && youth.some((s) => provinceOf(s) === p))
    .map((p) => {
      const centres = youth.filter((s) => provinceOf(s) === p);
      return {
        ...p,
        hosts: centres.filter((s) => s.operational).sort((a, b) => Number(b.milieu === 'Urbain') - Number(a.milieu === 'Urbain')),
        closed: centres.filter((s) => !s.operational).length,
      };
    })
    .sort((a, b) => b.hosts.length - a.hosts.length);
}

/** Every region with its uncovered provinces, most people with disabilities per centre first. */
export function regionGaps(): RegionGap[] {
  const uncovered = uncoveredProvinces();
  return regionalStats.regions
    .map((r) => {
      const [population, prevalence] = CENSUS[r.code];
      const people = Math.round((population * prevalence) / 100);
      return { ...r, uncovered: uncovered.filter((p) => p.regionCode === r.code), prevalence, people, peoplePerCentre: people / r.coaphCount };
    })
    .sort((a, b) => b.peoplePerCentre - a.peoplePerCentre);
}

export interface PlanStep {
  region: RegionGap;
  province: UncoveredProvince;
}

/** Order of opening: each new desk goes to the region with the most people per centre at that moment. */
export function openingOrder(regions: RegionGap[]): PlanStep[] {
  const left = regions.map((region) => ({ region, centres: region.coaphCount, todo: [...region.uncovered] }));
  const order: PlanStep[] = [];
  for (;;) {
    const next = left.filter((r) => r.todo.length).sort((a, b) => b.region.people / b.centres - a.region.people / a.centres)[0];
    if (!next) return order;
    order.push({ region: next.region, province: next.todo.shift()! });
    next.centres++;
  }
}

/** People per centre once the desks of the plan are open. A desk counts as one centre. */
export const loadAfter = (r: RegionGap, opened: ReadonlySet<string>) =>
  r.people / (r.coaphCount + r.uncovered.filter((p) => opened.has(p.nameFr)).length);

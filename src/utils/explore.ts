import { PROVINCES, provinceOf, type Province } from '../data/provinces';
import { allStructures } from '../data/qadirinData';
import type { Structure, StructureCategory } from '../types';
import { searchPlaces } from './placeSearch';

export interface PlaceFilters {
  query: string;
  region: string; // '' = no filter, here and below
  province: string; // French name
  type: StructureCategory | '';
  gapsOnly: boolean; // only provinces without a COAPH centre
  closedOnly: boolean;
}

export const NO_FILTERS: PlaceFilters = { query: '', region: '', province: '', type: '', gapsOnly: false, closedOnly: false };

const served = new Set(allStructures.filter((s) => s.category === 'coaph').map(provinceOf));
export const hasCentre = (p: Province) => served.has(p);

export function filterProvinces({ region, province, gapsOnly }: PlaceFilters): Province[] {
  return PROVINCES.filter((p) => (!region || p.regionCode === region) && (!province || p.nameFr === province) && (!gapsOnly || !hasCentre(p)));
}

export function filterPlaces(filters: PlaceFilters): Structure[] {
  const provinces = new Set<Province | undefined>(filterProvinces(filters));
  return searchPlaces(
    allStructures.filter((s) => provinces.has(provinceOf(s)) && (!filters.type || s.category === filters.type) && (!filters.closedOnly || s.operational === false)),
    filters.query
  );
}

export function countBy<T, K>(items: T[], key: (item: T) => K): Map<K, number> {
  const counts = new Map<K, number>();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return counts;
}

/** Semicolons and a byte-order mark, so that Excel opens it in columns with readable Arabic. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    const text = typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value); // no spreadsheet formulas
    return `"${text.replace(/"/g, '""')}"`;
  };
  return `\ufeff${rows.map((row) => row.map(cell).join(';')).join('\r\n')}`;
}

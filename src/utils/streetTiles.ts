import { allStructures } from '../data/qadirinData';

/** No contested line or name is drawn on OpenStreetMap north of this latitude. */
export const SOUTH = 28;
export const STREETS_FROM = 9;
export const SOUTH_STREETS_FROM = 11;
const NEAR = 0.04; // degrees around a listed place

const southPlaces = allStructures.filter((s) => s.lat < SOUTH + 1);

/** In the south, street pictures only cover the towns: further out they carry the contested lines and names. */
export function showsStreets(zoom: number, south: number, north: number, west: number, east: number): boolean {
  if (south >= SOUTH) return zoom >= STREETS_FROM;
  return zoom >= SOUTH_STREETS_FROM
    && southPlaces.some((s) => s.lat > south - NEAR && s.lat < north + NEAR && s.lon > west - NEAR && s.lon < east + NEAR);
}

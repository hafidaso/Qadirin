/**
 * Writes src/data/province_shapes.json, the outlines of the 75 provinces for the 3D map.
 * Source: geoBoundaries MAR ADM2 (OpenStreetMap contributors, ODbL), simplified beforehand with
 *   bunx mapshaper adm2.geojson -simplify 3% weighted keep-shapes -clean -o precision=0.001 simple.geojson
 * Run: bun scripts/build_province_shapes.ts simple.geojson
 */
import { PROVINCES } from '../src/data/provinces';
import { terms } from '../src/utils/terms';

const RENAMED: Record<string, string> = {
  'marrakech': 'Marrakech', 'laayoune': 'Laâyoune', 'rhamna': 'Rehamna', 'mohammedia': 'Mohammadia', 'ouezzane': 'Ouezzane',
  'tangier assilah': 'Tanger-Assilah', 'agadir ida outanane': 'Agadir Ida-Ou-Tanane', 'el kelaat es sraghna': 'El Kelâa des Sraghna', 'fquih ben saleh': 'Fquih Ben Salah',
};
const key = (s: string) => terms(s.replace(/[^\u0000-\u024f'’-]+/g, ' ').replace(/\b(Province|Préfecture|Prefecture)\b/g, ' ').replace(/^\s*(de|of|d['’])\s*/i, ''));
const byName = new Map(PROVINCES.map((p) => [terms(p.nameFr), p.nameFr]));

const { features } = await Bun.file(process.argv[2]).json();
const shapes: Record<string, number[][][]> = {};
for (const { properties, geometry } of features) {
  const k = key(properties.shapeName);
  const name = RENAMED[k] ?? byName.get(k);
  if (!name) throw new Error(`Unknown province: ${properties.shapeName} (${k})`);
  const polygons: number[][][][] = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  shapes[name] = polygons.map((rings) => rings[0]); // no province has a hole worth drawing at this scale
}
const missing = PROVINCES.filter((p) => !shapes[p.nameFr]).map((p) => p.nameFr);
if (missing.length) throw new Error(`Missing: ${missing.join(', ')}`);
await Bun.write('src/data/province_shapes.json', JSON.stringify(shapes));
console.log(Object.keys(shapes).length, 'provinces');

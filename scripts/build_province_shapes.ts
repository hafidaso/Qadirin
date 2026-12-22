/**
 * Writes src/data/province_shapes.json, the outlines of the 75 provinces for the 3D map,
 * and public/media/morocco.svg, the flat map of the home page.
 * Source: geoBoundaries MAR ADM2 (OpenStreetMap contributors, ODbL), simplified beforehand with
 *   bunx mapshaper adm2.geojson -simplify 3% weighted keep-shapes -clean -o precision=0.001 simple.geojson
 * Run: bun scripts/build_province_shapes.ts simple.geojson
 * Without a file, only the flat map is drawn again from the existing outlines.
 */
import { PROVINCES } from '../src/data/provinces';
import { mapX, mapY, MAP_SIZE } from '../src/utils/flatMap';
import { terms } from '../src/utils/terms';

const RENAMED: Record<string, string> = {
  'marrakech': 'Marrakech', 'laayoune': 'Laâyoune', 'rhamna': 'Rehamna', 'mohammedia': 'Mohammadia', 'ouezzane': 'Ouezzane',
  'tangier assilah': 'Tanger-Assilah', 'agadir ida outanane': 'Agadir Ida-Ou-Tanane', 'el kelaat es sraghna': 'El Kelâa des Sraghna', 'fquih ben saleh': 'Fquih Ben Salah',
};
const key = (s: string) => terms(s.replace(/[^\u0000-\u024f'’-]+/g, ' ').replace(/\b(Province|Préfecture|Prefecture)\b/g, ' ').replace(/^\s*(de|of|d['’])\s*/i, ''));
const byName = new Map(PROVINCES.map((p) => [terms(p.nameFr), p.nameFr]));

const { features } = process.argv[2] ? await Bun.file(process.argv[2]).json() : { features: [] };
const shapes: Record<string, number[][][]> = process.argv[2] ? {} : await Bun.file('src/data/province_shapes.json').json();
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
const outline = Object.values(shapes).flat().map((ring) => {
  const points = ring.map(([lon, lat]) => `${mapX(lon).toFixed(1)} ${mapY(lat).toFixed(1)}`);
  return `M${points.filter((p, i) => p !== points[i - 1]).join('L')}Z`;
});
// Used as a mask: only the opacity counts, so the page chooses the colour.
await Bun.write('public/media/morocco.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_SIZE.join(' ')}"><path d="${outline.join('')}" fill-opacity=".55" stroke="#000" stroke-width=".7" stroke-linejoin="round"/></svg>`);
console.log(Object.keys(shapes).length, 'provinces');

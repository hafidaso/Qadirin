import L from 'leaflet';
import shapesRaw from '../data/province_shapes.json';
import { SOUTH, SOUTH_STREETS_FROM, STREETS_FROM, showsStreets } from './streetTiles';
import type { Lang } from '../types';

// OpenStreetMap's pictures draw a border across the Moroccan Sahara, so the country is drawn here
// from our own provinces, Tangier to Lagouira. Street pictures only appear close up.
const RINGS = Object.values(shapesRaw as unknown as Record<string, [number, number][][]>)
  .flatMap((rings) => rings.map((ring) => ring.map(([lon, lat]): [number, number] => [lat, lon])));

export const MOROCCO_BOUNDS: L.LatLngBoundsLiteral = [[20.7, -17.3], [36.1, -0.9]];

const CITIES: [lat: number, lon: number, side: 'l' | 'r', fr: string, ar: string, en: string][] = [
  [35.76, -5.83, 'l', 'Tanger', 'طنجة', 'Tangier'],
  [34.02, -6.84, 'l', 'Rabat', 'الرباط', 'Rabat'],
  [33.57, -7.59, 'l', 'Casablanca', 'الدار البيضاء', 'Casablanca'],
  [34.03, -5.0, 'r', 'Fès', 'فاس', 'Fes'],
  [34.68, -1.91, 'r', 'Oujda', 'وجدة', 'Oujda'],
  [32.34, -6.35, 'r', 'Béni Mellal', 'بني ملال', 'Beni Mellal'],
  [31.63, -7.98, 'l', 'Marrakech', 'مراكش', 'Marrakesh'],
  [31.93, -4.43, 'r', 'Errachidia', 'الرشيدية', 'Errachidia'],
  [30.42, -9.6, 'l', 'Agadir', 'أكادير', 'Agadir'],
  [28.99, -10.06, 'l', 'Guelmim', 'كلميم', 'Guelmim'],
  [27.15, -13.2, 'l', 'Laâyoune', 'العيون', 'Laayoune'],
  [26.74, -11.67, 'r', 'Es-Semara', 'السمارة', 'Es-Semara'],
  [23.68, -15.96, 'l', 'Dakhla', 'الداخلة', 'Dakhla'],
  [20.93, -17.05, 'r', 'Lagouira', 'الكويرة', 'Lagouira'],
];

const Streets = L.TileLayer.extend({
  getTileUrl(this: L.TileLayer & { _tileCoordsToBounds(c: L.Coords): L.LatLngBounds }, coords: L.Coords) {
    const b = this._tileCoordsToBounds(coords);
    return showsStreets(coords.z, b.getSouth(), b.getNorth(), b.getWest(), b.getEast())
      ? L.TileLayer.prototype.getTileUrl.call(this, coords)
      : L.Util.emptyImageUrl;
  },
}) as unknown as new (url: string, options: L.TileLayerOptions) => L.TileLayer;

export function addMoroccoBase(map: L.Map): void {
  map.createPane('morocco').style.zIndex = '150'; // under the street pictures
  map.createPane('cities').style.zIndex = '450'; // over the places
  const shape = { pane: 'morocco', interactive: false, smoothFactor: 0.5 };
  // The wide stroke shows only outside the fill, which leaves one outline around the whole country.
  L.polygon(RINGS.map((r) => [r]), { ...shape, className: 'morocco-outline', weight: 5, fill: false }).addTo(map);
  L.polygon(RINGS.map((r) => [r]), { ...shape, className: 'morocco-land', weight: 0.8, fillOpacity: 1 }).addTo(map);
  new Streets('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap · data.gov.ma (ODbL)',
    minZoom: STREETS_FROM,
    maxZoom: 18,
  }).addTo(map);
  // The street pictures bring their own names.
  const names = () => {
    const zoom = Math.round(map.getZoom()), pane = map.getPane('cities')!;
    pane.classList.toggle('north-named', zoom >= STREETS_FROM);
    pane.classList.toggle('south-named', zoom >= SOUTH_STREETS_FROM);
  };
  map.on('zoomend', names);
  names();
}

export function cityNames(lang: Lang): L.LayerGroup {
  return L.layerGroup(CITIES.map(([lat, lon, side, fr, ar, en]) => L.marker([lat, lon], {
    pane: 'cities',
    interactive: false,
    keyboard: false,
    icon: L.divIcon({ className: `city-name city-${side} ${lat < SOUTH ? 'city-south' : 'city-north'}`, iconSize: [0, 0], html: `<span lang="${lang}">${{ fr, ar, en }[lang]}</span>` }),
  })));
}

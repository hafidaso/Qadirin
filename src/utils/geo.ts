import type { Lang } from '../types';

export interface GpsPosition {
  lat: number;
  lon: number;
  accuracyM?: number;
  source: 'gps' | 'manual';
  label?: string;
}

export type RouteProfile = 'driving' | 'foot';

export interface RouteStep {
  instruction: string;
  distanceM: number;
}

export interface RouteResult {
  coords: [number, number][];
  distanceKm: number;
  durationMin: number;
  profile: RouteProfile;
  isDirectFallback: boolean;
  steps: RouteStep[];
}

export interface CityPreset {
  id: string;
  fr: string;
  ar: string;
  en: string;
  lat: number;
  lon: number;
}

export const MOROCCO_CITY_PRESETS: CityPreset[] = [
  { id: 'rabat', fr: 'Rabat', ar: 'الرباط', en: 'Rabat', lat: 34.0209, lon: -6.8416 },
  { id: 'casablanca', fr: 'Casablanca', ar: 'الدار البيضاء', en: 'Casablanca', lat: 33.5731, lon: -7.5898 },
  { id: 'tanger', fr: 'Tanger', ar: 'طنجة', en: 'Tangier', lat: 35.7595, lon: -5.834 },
  { id: 'ouarzazate', fr: 'Ouarzazate', ar: 'ورزازات', en: 'Ouarzazate', lat: 30.9335, lon: -6.937 },
  { id: 'errachidia', fr: 'Errachidia', ar: 'الرشيدية', en: 'Errachidia', lat: 31.9314, lon: -4.4266 },
  { id: 'midelt', fr: 'Midelt', ar: 'ميدلت', en: 'Midelt', lat: 32.6852, lon: -4.7451 },
  { id: 'marrakech', fr: 'Marrakech', ar: 'مراكش', en: 'Marrakech', lat: 31.6295, lon: -7.9811 },
  { id: 'fes', fr: 'Fès', ar: 'فاس', en: 'Fes', lat: 34.0181, lon: -5.0078 },
];

export const RADIUS_OPTIONS = [5, 10, 25, 50, 100] as const;

export function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(km: number, lang: Lang, approx = false): string {
  const prefix = approx ? '≈ ' : '';
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 10) * 10);
    const unit = lang === 'ar' ? 'م' : 'm';
    return `${prefix}${meters} ${unit}`;
  }
  const rounded = km < 10 ? km.toFixed(1) : String(Math.round(km));
  const unit = lang === 'ar' ? 'كم' : 'km';
  return `${prefix}${rounded} ${unit}`;
}

export function formatDuration(minutes: number, lang: Lang): string {
  const total = Math.max(1, Math.round(minutes));
  if (total < 60) {
    return lang === 'ar' ? `${total} د` : `${total} min`;
  }
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (lang === 'ar') {
    return m ? `${h} س ${m} د` : `${h} س`;
  }
  return m ? `${h} h ${m} min` : `${h} h`;
}

function describeManeuver(
  type: string,
  modifier: string | undefined,
  street: string,
  lang: Lang
): string {
  const modKey = modifier || '';
  const road = street ? (lang === 'ar' ? ` عبر ${street}` : lang === 'en' ? ` onto ${street}` : ` sur ${street}`) : '';

  if (type === 'depart') {
    return lang === 'ar' ? `ابدأ المسار${road}` : lang === 'en' ? `Start${road}` : `Départ${road}`;
  }
  if (type === 'arrive') {
    return lang === 'ar' ? 'الوصول إلى المركز' : lang === 'en' ? 'Arrive at destination' : 'Arrivée au centre';
  }
  if (type === 'roundabout' || type === 'rotary') {
    return lang === 'ar' ? `ادخل المدار ثم واصل${road}` : lang === 'en' ? `Take the roundabout${road}` : `Prenez le rond-point${road}`;
  }

  const isRight = modKey.includes('right');
  const isLeft = modKey.includes('left');
  const isUturn = modKey.includes('uturn');

  if (isUturn) {
    return lang === 'ar' ? `استدر للخلف${road}` : lang === 'en' ? `Make a U-turn${road}` : `Faites demi-tour${road}`;
  }
  if (isRight) {
    return lang === 'ar' ? `انعطف يمينًا${road}` : lang === 'en' ? `Turn right${road}` : `Tournez à droite${road}`;
  }
  if (isLeft) {
    return lang === 'ar' ? `انعطف يسارًا${road}` : lang === 'en' ? `Turn left${road}` : `Tournez à gauche${road}`;
  }
  return lang === 'ar' ? `تابع السير مباشرة${road}` : lang === 'en' ? `Continue straight${road}` : `Continuez tout droit${road}`;
}

export async function fetchOsrmRoute(
  origin: { lat: number; lon: number },
  dest: { lat: number; lon: number },
  profile: RouteProfile,
  lang: Lang
): Promise<RouteResult> {
  const directKm = haversineKm(origin.lat, origin.lon, dest.lat, dest.lon);
  const fallbackSpeedKmh = profile === 'foot' ? 4.5 : 40;
  const fallbackResult: RouteResult = {
    coords: [
      [origin.lat, origin.lon],
      [dest.lat, dest.lon],
    ],
    distanceKm: directKm,
    durationMin: Math.max(1, (directKm / fallbackSpeedKmh) * 60),
    profile,
    isDirectFallback: true,
    steps: [],
  };

  if (directKm < 0.05) {
    return fallbackResult;
  }

  const osrmProfile = profile === 'foot' ? 'foot' : 'driving';
  const url =
    `https://router.project-osrm.org/route/v1/${osrmProfile}/` +
    `${origin.lon},${origin.lat};${dest.lon},${dest.lat}` +
    `?overview=full&geometries=geojson&steps=true`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return fallbackResult;
    const data = (await res.json()) as {
      code?: string;
      routes?: Array<{
        distance: number;
        duration: number;
        geometry?: { coordinates?: [number, number][] };
        legs?: Array<{
          steps?: Array<{
            distance: number;
            name?: string;
            maneuver?: { type?: string; modifier?: string };
          }>;
        }>;
      }>;
    };
    const route = data.routes?.[0];
    if (!route || !route.geometry?.coordinates?.length) return fallbackResult;

    const coords: [number, number][] = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
    const rawSteps = route.legs?.[0]?.steps ?? [];
    const steps: RouteStep[] = rawSteps
      .slice(0, 18)
      .map((s) => ({
        instruction: describeManeuver(s.maneuver?.type || 'continue', s.maneuver?.modifier, (s.name || '').trim(), lang),
        distanceM: Math.round(s.distance || 0),
      }))
      .filter((s, idx, arr) => s.distanceM > 0 || idx === 0 || idx === arr.length - 1);

    // Note: OSRM public server occasionally returns driving speed on foot profile; sanity-check foot ETA.
    const distKm = route.distance / 1000;
    const rawDurMin = route.duration / 60;
    const durationMin = profile === 'foot' ? Math.max(rawDurMin, (distKm / 4.8) * 60) : rawDurMin;

    return {
      coords,
      distanceKm: distKm,
      durationMin,
      profile,
      isDirectFallback: false,
      steps,
    };
  } catch {
    return fallbackResult;
  } finally {
    window.clearTimeout(timer);
  }
}

export function buildGoogleMapsUrl(
  destLat: number,
  destLon: number,
  profile: RouteProfile,
  origin?: { lat: number; lon: number } | null
): string {
  const mode = profile === 'foot' ? 'walking' : 'driving';
  const params = new URLSearchParams({
    api: '1',
    destination: `${destLat},${destLon}`,
    travelmode: mode,
  });
  if (origin) {
    params.set('origin', `${origin.lat},${origin.lon}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function buildOsmDirectionsUrl(
  destLat: number,
  destLon: number,
  profile: RouteProfile,
  origin?: { lat: number; lon: number } | null
): string {
  const engine = profile === 'foot' ? 'fossgis_osrm_foot' : 'fossgis_osrm_car';
  const route = origin ? `${origin.lat},${origin.lon};${destLat},${destLon}` : `;${destLat},${destLon}`;
  return `https://www.openstreetmap.org/directions?engine=${engine}&route=${encodeURIComponent(route)}`;
}

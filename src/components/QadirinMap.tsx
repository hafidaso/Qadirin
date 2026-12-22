import { searchPlaces } from '../utils/placeSearch';
import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Camera,
  Car,
  CheckCircle2,
  ExternalLink,
  Footprints,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  Volume2,
  X,
} from 'lucide-react';
import { MOROCCO_BOUNDS, addMoroccoBase, cityNames } from '../utils/moroccoBase';
import { preAuditAccessibilityPhoto } from '../utils/claudeClient';
import {
  MOROCCO_CITY_PRESETS,
  RADIUS_OPTIONS,
  buildGoogleMapsUrl,
  buildOsmDirectionsUrl,
  fetchOsrmRoute,
  formatDistance,
  formatDuration,
  haversineKm,
  type GpsPosition,
  type RouteProfile,
  type RouteResult,
} from '../utils/geo';
import type {
  AccessibilityReport,
  Lang,
  RegionStat,
  Structure,
  StructureCategory,
} from '../types';
import { UI, t } from '../i18n';

interface QadirinMapProps {
  lang: Lang;
  structures: Structure[];
  regions: RegionStat[];
  reports: AccessibilityReport[];
  initialQuery?: string;
  initialCats?: string[]; // all kinds of places when absent
  initialView?: 'list' | 'map';
  reporterLabel?: string;
  onSubmitReport?: (r: Omit<AccessibilityReport, 'id' | 'createdAt' | 'status'>) => void;
  onSpeakClip: (clipId: string, fallback: string) => void;
}

const CAT_COLORS: Record<StructureCategory, string> = {
  coaph: '#0e5a6d',
  handicap_assoc: '#be123c',
  mjcc: '#7c3aed',
  ofppt: '#b45309',
  anapec: '#1d4ed8',
  entraide: '#15803d',
  hospital: '#0f766e',
  bts: '#4338ca',
};

const ALL_CATS: StructureCategory[] = [
  'coaph',
  'mjcc',
  'hospital',
  'bts',
  'handicap_assoc',
  'ofppt',
  'anapec',
  'entraide',
];

export default function QadirinMap({
  lang,
  structures,
  regions,
  reports,
  initialQuery = '',
  initialCats,
  initialView = 'list',
  reporterLabel,
  onSubmitReport,
  onSpeakClip,
}: QadirinMapProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);

  const [viewMode, setViewMode] = useState<'list' | 'map'>(initialView);
  const [scope, setScope] = useState<'drt' | 'rsk' | 'tta' | 'all'>(initialQuery || !onSubmitReport ? 'all' : 'drt');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [query, setQuery] = useState(initialQuery);
  const [activeCats, setActiveCats] = useState(
    () => Object.fromEntries(ALL_CATS.map((cat) => [cat, !initialCats || initialCats.includes(cat)])) as Record<StructureCategory, boolean>
  );

  // GPS nearby filter + live directions state
  const [gpsPos, setGpsPos] = useState<GpsPosition | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [showNearestFallback, setShowNearestFallback] = useState(false);
  const [routeProfile, setRouteProfile] = useState<RouteProfile>('driving');
  const [routeBusy, setRouteBusy] = useState(false);
  const [activeRoute, setActiveRoute] = useState<RouteResult | null>(null);
  const [showManualCity, setShowManualCity] = useState(false);

  const [limit, setLimit] = useState(40);
  const [selected, setSelected] = useState<Structure | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportSaved, setReportSaved] = useState(false);
  const [q1, setQ1] = useState(false);
  const [q2, setQ2] = useState(false);
  const [q3, setQ3] = useState(false);
  const [q4, setQ4] = useState(false);
  const [q5, setQ5] = useState(false);
  const [comment, setComment] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNote, setPhotoNote] = useState('');

  const openReportForm = () => {
    [setQ1, setQ2, setQ3, setQ4, setQ5].forEach((set) => set(false));
    setComment('');
    setPhotoNote('');
    setShowReportForm(true);
  };

  const requestGps = (opts?: { keepSelected?: boolean }) => {
    setGpsError('');
    setShowManualCity(false);
    setShowNearestFallback(false);

    if (!('geolocation' in navigator)) {
      setGpsError(
        t(lang, {
          fr: 'Le GPS n’est pas disponible sur cet appareil. Choisissez une ville de départ ci-dessous.',
          ar: 'خدمة GPS غير متوفرة في هذا الجهاز. يمكنك اختيار مدينتك يدويًا أسفله.',
          en: 'GPS is not available on this device. Choose a starting city below.',
        })
      );
      setShowManualCity(true);
      return;
    }

    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsPos({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyM: Math.round(pos.coords.accuracy),
          source: 'gps',
        });
        setGpsBusy(false);
        setViewMode('map');
        if (!opts?.keepSelected) {
          setSelected(null);
          setActiveRoute(null);
        }
      },
      (err) => {
        setGpsBusy(false);
        setShowManualCity(true);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(
            t(lang, {
              fr: 'Autorisation GPS refusée. Activez la localisation dans le navigateur ou choisissez une ville.',
              ar: 'تم رفض إذن تحديد الموقع (GPS). فعّل الموقع في المتصفح أو اختر مدينتك يدويًا.',
              en: 'GPS permission was denied. Enable location in your browser or pick a city.',
            })
          );
        } else if (err.code === err.TIMEOUT) {
          setGpsError(
            t(lang, {
              fr: 'Signal GPS trop lent. Réessayez ou choisissez une ville de départ.',
              ar: 'انتهت مهلة إشارة GPS. أعد المحاولة أو اختر مدينتك يدويًا.',
              en: 'GPS timed out. Retry or pick a starting city.',
            })
          );
        } else {
          setGpsError(
            t(lang, {
              fr: 'Position GPS introuvable. Choisissez une ville pour voir les centres proches.',
              ar: 'تعذّر تحديد الموقع الآن. اختر مدينتك لإظهار المراكز القريبة.',
              en: 'Location unavailable. Pick a city to see nearby centers.',
            })
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const applyManualCity = (cityId: string) => {
    const city = MOROCCO_CITY_PRESETS.find((c) => c.id === cityId);
    if (!city) return;
    setGpsError('');
    setShowManualCity(false);
    setShowNearestFallback(false);
    setGpsPos({
      lat: city.lat,
      lon: city.lon,
      source: 'manual',
      label: t(lang, { fr: city.fr, ar: city.ar, en: city.en }),
    });
    setViewMode('map');
    setSelected(null);
    setActiveRoute(null);
  };

  const showEverything = () => {
    setQuery('');
    setScope('all');
    setRegionFilter('ALL');
    setActiveCats(Object.fromEntries(ALL_CATS.map((cat) => [cat, true])) as Record<StructureCategory, boolean>);
  };

  const clearGps = () => {
    setGpsPos(null);
    setGpsError('');
    setShowManualCity(false);
    setShowNearestFallback(false);
    setActiveRoute(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    setPhotoNote('');
    const reader = new FileReader();
    reader.onload = async () => {
      const result = String(reader.result || '');
      const base64 = result.split(',')[1] || '';
      const out = await preAuditAccessibilityPhoto(base64, file.type || 'image/jpeg', lang);
      if (out) {
        setQ1(out.q1StepFree);
        setQ2(out.q2ElevatorOrGround);
        setQ3(out.q3SanitaryPmr);
        setQ4(out.q4SignageContrast);
        setQ5(out.q5WrittenOrLsm);
        setComment(out.comment);
      }
      setPhotoNote(
        out
          ? t(lang, { fr: 'Pré-rempli par Claude Vision (à vérifier sur place).', ar: 'تم الفحص عبر Claude Vision (يُؤكد ميدانيًا).', en: 'Pre-filled by Claude Vision (confirm on site).' })
          : t(lang, { fr: 'La photo n’a pas pu être analysée. Répondez vous-même aux 5 questions.', ar: 'تعذّر تحليل الصورة. أجب بنفسك عن الأسئلة الخمسة.', en: 'The photo could not be analysed. Please answer the 5 questions yourself.' })
      );
      setPhotoBusy(false);
    };
    reader.readAsDataURL(file);
  };

  const latestReportByStructure = useMemo(() => {
    const map = new Map<string, AccessibilityReport>();
    reports.forEach((r) => {
      if (!map.has(r.structureId)) map.set(r.structureId, r);
    });
    return map;
  }, [reports]);

  // Precompute Haversine distances when GPS (or manual city) is active
  const distanceById = useMemo(() => {
    const map = new Map<string, number>();
    if (!gpsPos) return map;
    structures.forEach((s) => {
      map.set(s.id, haversineKm(gpsPos.lat, gpsPos.lon, s.lat, s.lon));
    });
    return map;
  }, [structures, gpsPos]);

  const catAndQueryMatched = useMemo(
    () => searchPlaces(structures.filter((s) => activeCats[s.category]), query),
    [structures, activeCats, query]
  );

  const filtered = useMemo(() => {
    if (gpsPos) {
      const sorted = catAndQueryMatched
        .slice()
        .sort((a, b) => (distanceById.get(a.id) ?? Infinity) - (distanceById.get(b.id) ?? Infinity));
      const inRadius = sorted.filter((s) => (distanceById.get(s.id) ?? Infinity) <= radiusKm);
      if (inRadius.length > 0) return inRadius;
      return showNearestFallback ? sorted.slice(0, 5) : [];
    }

    return catAndQueryMatched.filter((s) => {
      if (scope === 'drt' && s.regionCode !== 'DRT') return false;
      if (scope === 'rsk' && !s.pilotZone) return false;
      if (scope === 'tta' && s.regionCode !== 'TTA') return false;
      if (scope === 'all' && regionFilter !== 'ALL' && s.regionCode !== regionFilter) return false;
      return true;
    });
  }, [catAndQueryMatched, gpsPos, distanceById, radiusKm, showNearestFallback, scope, regionFilter]);

  const nearestFallbackHint = useMemo(() => {
    if (!gpsPos || filtered.length > 0) return null;
    const sorted = catAndQueryMatched
      .slice()
      .sort((a, b) => (distanceById.get(a.id) ?? Infinity) - (distanceById.get(b.id) ?? Infinity));
    const closest = sorted[0];
    if (!closest) return null;
    return {
      km: distanceById.get(closest.id) ?? 0,
      count: Math.min(5, sorted.length),
    };
  }, [gpsPos, filtered.length, catAndQueryMatched, distanceById]);

  // Fetch route when GPS is active and a center is selected
  useEffect(() => {
    if (!gpsPos || !selected) {
      setActiveRoute(null);
      setRouteBusy(false);
      return;
    }
    let cancelled = false;
    setRouteBusy(true);
    void fetchOsrmRoute(gpsPos, { lat: selected.lat, lon: selected.lon }, routeProfile, lang).then((res) => {
      if (!cancelled) {
        setActiveRoute(res);
        setRouteBusy(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [gpsPos, selected, routeProfile, lang]);

  // Mount / tear down Leaflet map
  useEffect(() => {
    if (viewMode !== 'map' || !mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, { minZoom: 4, maxZoom: 18, zoomSnap: 0.25, scrollWheelZoom: true }).fitBounds(MOROCCO_BOUNDS, { padding: [30, 8] });
    addMoroccoBase(map);
    overlayLayerRef.current = L.layerGroup().addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      overlayLayerRef.current = null;
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'map' || !mapRef.current) return;
    const names = cityNames(lang).addTo(mapRef.current);
    return () => { names.remove(); };
  }, [viewMode, lang]);

  // Draw structure markers
  useEffect(() => {
    if (viewMode !== 'map') return;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    // Ensure selected center remains visible on the map even if radius changes
    const toDraw =
      selected && !filtered.some((s) => s.id === selected.id) ? [...filtered, selected] : filtered;

    toDraw.forEach((s) => {
      const rep = latestReportByStructure.get(s.id);
      const isSelected = selected?.id === s.id;
      const dist = distanceById.get(s.id);
      const stroke = isSelected
        ? '#0f2933'
        : rep?.status === 'verified'
        ? '#15803d'
        : rep?.status === 'declared'
        ? '#b45309'
        : '#ffffff';
      const marker = L.circleMarker([s.lat, s.lon], {
        radius: isSelected ? 11 : s.category === 'coaph' ? 8.5 : 6.5,
        fillColor: CAT_COLORS[s.category],
        color: stroke,
        weight: isSelected ? 3.5 : rep ? 2.5 : 1.5,
        opacity: 1,
        fillOpacity: s.operational === false ? 0.45 : 0.92,
      });
      const distLabel =
        dist !== undefined ? ` · ${formatDistance(dist, lang, s.coordQuality !== 'gps_exact')}` : '';
      marker.bindTooltip(`${lang === 'ar' ? s.nameAr : s.nameFr} (${s.city || s.province})${distLabel}`, {
        direction: 'top',
      });
      marker.on('click', () => {
        setSelected(s);
        setShowReportForm(false);
        setReportSaved(false);
      });
      marker.addTo(layer);
    });
  }, [viewMode, filtered, selected, lang, latestReportByStructure, distanceById]);

  // Draw GPS marker, search radius circle, and route polyline
  useEffect(() => {
    if (viewMode !== 'map') return;
    const overlay = overlayLayerRef.current;
    if (!overlay) return;
    overlay.clearLayers();

    if (gpsPos) {
      L.circle([gpsPos.lat, gpsPos.lon], {
        radius: radiusKm * 1000,
        color: '#0e5a6d',
        weight: 1.5,
        dashArray: '6 6',
        fillColor: '#0e5a6d',
        fillOpacity: 0.06,
        interactive: false,
      }).addTo(overlay);

      if (gpsPos.accuracyM && gpsPos.accuracyM > 30 && gpsPos.accuracyM < 5000) {
        L.circle([gpsPos.lat, gpsPos.lon], {
          radius: gpsPos.accuracyM,
          color: '#2563eb',
          weight: 1,
          fillColor: '#2563eb',
          fillOpacity: 0.12,
          interactive: false,
        }).addTo(overlay);
      }

      L.circleMarker([gpsPos.lat, gpsPos.lon], {
        radius: 8,
        fillColor: '#2563eb',
        color: '#ffffff',
        weight: 3,
        fillOpacity: 1,
      })
        .bindTooltip(
          gpsPos.source === 'gps'
            ? t(lang, { fr: 'Votre position GPS', ar: 'موقعك الحالي (GPS)', en: 'Your GPS location' })
            : `${t(lang, { fr: 'Départ choisi', ar: 'نقطة الانطلاق', en: 'Selected city' })}: ${gpsPos.label || ''}`,
          { direction: 'top' }
        )
        .addTo(overlay);
    }

    if (activeRoute && activeRoute.coords.length >= 2) {
      L.polyline(activeRoute.coords, {
        color: activeRoute.isDirectFallback ? '#b45309' : '#0e5a6d',
        weight: activeRoute.isDirectFallback ? 3 : 5,
        opacity: 0.9,
        dashArray: activeRoute.isDirectFallback ? '8 8' : undefined,
        lineJoin: 'round',
      }).addTo(overlay);
    }
  }, [viewMode, gpsPos, radiusKm, activeRoute, lang]);

  // Frame map viewport smoothly on zone change, GPS lock, or route load
  useEffect(() => {
    if (viewMode !== 'map' || !mapRef.current) return;
    const map = mapRef.current;

    if (activeRoute && activeRoute.coords.length >= 2) {
      const bounds = L.latLngBounds(activeRoute.coords);
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 15, animate: true });
      return;
    }

    if (gpsPos) {
      if (selected) {
        const bounds = L.latLngBounds([
          [gpsPos.lat, gpsPos.lon],
          [selected.lat, selected.lon],
        ]);
        map.fitBounds(bounds, { padding: [52, 52], maxZoom: 15, animate: true });
      } else if (filtered.length > 0) {
        const pts: [number, number][] = [[gpsPos.lat, gpsPos.lon], ...filtered.map((s) => [s.lat, s.lon] as [number, number])];
        map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 13, animate: true });
      } else {
        const circleBounds = L.circle([gpsPos.lat, gpsPos.lon], { radius: radiusKm * 1000 }).getBounds();
        map.fitBounds(circleBounds, { padding: [24, 24], animate: true });
      }
      return;
    }

    if (scope === 'drt') map.setView([31.35, -5.55], 7, { animate: true });
    else if (scope === 'rsk') map.setView([33.99, -6.86], 11, { animate: true });
    else if (scope === 'tta') map.setView([35.35, -5.55], 8, { animate: true });
    else if (regionFilter !== 'ALL') {
      const reg = regions.find((r) => r.code === regionFilter);
      if (reg) map.setView([reg.lat, reg.lon], 8, { animate: true });
    } else map.fitBounds(MOROCCO_BOUNDS, { padding: [30, 8], animate: true });
  }, [viewMode, scope, regionFilter, regions, gpsPos, radiusKm, selected, activeRoute, filtered.length]);

  const handleSaveReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !onSubmitReport || !reporterLabel) return;
    onSubmitReport({
      structureId: selected.id,
      structureName: lang === 'ar' ? selected.nameAr : selected.nameFr,
      province: selected.city || selected.province,
      regionCode: selected.regionCode,
      reporterLabel,
      q1StepFree: q1,
      q2ElevatorOrGround: q2,
      q3SanitaryPmr: q3,
      q4SignageContrast: q4,
      q5WrittenOrLsm: q5,
      comment: comment.trim(),
    });
    setReportSaved(true);
    setShowReportForm(false);
    setComment('');
  };

  const openDirections = (item: Structure) => {
    setSelected(item);
    setShowReportForm(false);
    setReportSaved(false);
    setViewMode('map');
    if (!gpsPos) {
      requestGps({ keepSelected: true });
    }
  };

  const heading = t(lang, {
    fr: 'Où peut-on m’aider près de chez moi ?',
    ar: 'فين يعاونوني قريب ليا؟',
    en: 'Where can I get help nearby?',
  });

  const subtitle = t(lang, {
    fr: 'Activez le GPS pour voir uniquement les centres proches et l’itinéraire sur la carte.',
    ar: 'فعّل GPS لتظهر لك المراكز القريبة فقط مع خريطة الطريق للوصول إليها.',
    en: 'Enable GPS to filter nearby centers only and see how to reach them on the map.',
  });

  const renderDetail = (item: Structure) => {
    const rep = latestReportByStructure.get(item.id);
    const distKm = distanceById.get(item.id);
    const isApprox = item.coordQuality !== 'gps_exact';
    const googleUrl = buildGoogleMapsUrl(item.lat, item.lon, routeProfile, gpsPos);
    const osmUrl = buildOsmDirectionsUrl(item.lat, item.lon, routeProfile, gpsPos);

    return (
      <div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setSelected(null);
            setShowReportForm(false);
          }}
          style={{ marginBottom: '0.75rem' }}
        >
          {t(lang, { fr: '← Retour', ar: 'رجوع →', en: '← Back' })}
        </button>
        <h2 className="section-title" style={{ marginBottom: '0.25rem' }}>
          {lang === 'ar' ? item.nameAr : item.nameFr}
        </h2>
        <p className="rights-meta">{lang === 'ar' ? item.nameFr : item.nameAr}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', margin: '0.75rem 0' }}>
          {distKm !== undefined && (
            <span className="dist-badge">
              <Navigation size={12} aria-hidden="true" />
              {formatDistance(distKm, lang, isApprox)}
            </span>
          )}
          <span className={`status-cell ${item.coordQuality === 'gps_exact' ? 'status-ok' : 'status-warn'}`}>
            {item.coordQuality === 'gps_exact'
              ? t(lang, { fr: 'Position GPS exacte', ar: 'موقع GPS دقيق', en: 'Exact GPS coordinates' })
              : t(lang, { fr: 'Position approximative', ar: 'موقع تقريبي', en: 'Approximate location' })}
          </span>
          <span className={`status-cell ${rep?.status === 'verified' ? 'status-ok' : rep?.status === 'declared' ? 'status-warn' : 'status-miss'}`}>
            {rep?.status === 'verified'
              ? t(lang, { fr: 'Accessibilité : vérifié', ar: 'مؤكد ميدانيًا', en: 'Accessibility: verified' })
              : rep?.status === 'declared'
              ? t(lang, { fr: 'Accessibilité : déclaré', ar: 'مصرّح به', en: 'Accessibility: reported' })
              : t(lang, { fr: 'Pas encore signalé', ar: 'غير موثّق بعد', en: 'Not yet reported' })}
          </span>
        </div>
        {item.operational === false && (
          <p className="caveat-note warn" style={{ marginTop: 0, marginBottom: '0.75rem' }}>
            {item.statusNote}
          </p>
        )}
        <p className="rights-meta" style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
          <MapPin size={15} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{lang === 'ar' ? item.addressAr : item.addressFr}</span>
        </p>
        {item.phone && (
          <p className="rights-meta" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', marginTop: '0.35rem' }}>
            <Phone size={15} aria-hidden="true" />
            <a href={`tel:${item.phone.replace(/\s+/g, '')}`} className="tabular">{item.phone}</a>
          </p>
        )}

        {/* Directions & route guidance block */}
        <div className="route-box" aria-live="polite">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: 'var(--text-sm)' }}>
              <Navigation size={15} aria-hidden="true" />
              {t(lang, { fr: 'Comment y arriver ?', ar: 'كيف أصل إلى هنا؟', en: 'How to get there?' })}
            </strong>
            <div className="seg-group-light" role="group" aria-label={t(lang, { fr: 'Moyen de transport', ar: 'وسيلة التنقل', en: 'Travel mode' })}>
              <button type="button" className="seg-btn" aria-pressed={routeProfile === 'driving'} onClick={() => setRouteProfile('driving')}>
                <Car size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 3 }} />
                {t(lang, { fr: 'Voiture', ar: 'سيارة', en: 'Drive' })}
              </button>
              <button type="button" className="seg-btn" aria-pressed={routeProfile === 'foot'} onClick={() => setRouteProfile('foot')}>
                <Footprints size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 3 }} />
                {t(lang, { fr: 'À pied', ar: 'مشيًا', en: 'Walk' })}
              </button>
            </div>
          </div>

          {!gpsPos ? (
            <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={() => requestGps({ keepSelected: true })}>
              <LocateFixed size={15} aria-hidden="true" />
              {t(lang, {
                fr: 'Tracer l’itinéraire depuis ma position GPS',
                ar: 'ارسم الطريق من موقعي الحالي (GPS)',
                en: 'Draw route from my GPS location',
              })}
            </button>
          ) : routeBusy ? (
            <span className="rights-meta">
              {t(lang, { fr: 'Calcul de l’itinéraire…', ar: 'جارٍ حساب المسار…', en: 'Calculating route…' })}
            </span>
          ) : activeRoute ? (
            <>
              <div className="route-summary">
                <span className="route-metrics">
                  {formatDistance(activeRoute.distanceKm, lang, isApprox)} · {formatDuration(activeRoute.durationMin, lang)}
                </span>
                <span className="rights-meta">
                  {activeRoute.isDirectFallback
                    ? t(lang, {
                        fr: 'Ligne directe (route indisponible hors ligne)',
                        ar: 'خط مباشر (تفاصيل الطريق غير متاحة دون اتصال)',
                        en: 'Direct line (street route unavailable offline)',
                      })
                    : t(lang, {
                        fr: 'Itinéraire routier OpenStreetMap',
                        ar: 'مسار طرقي عبر OpenStreetMap',
                        en: 'OpenStreetMap street route',
                      })}
                </span>
              </div>
              {isApprox && (
                <span className="rights-meta">
                  {t(lang, {
                    fr: 'Attention : coordonnées du centre approximatives (centre-ville). Appelez avant de vous déplacer.',
                    ar: 'تنبيه: إحداثيات هذا المركز تقريبية (مركز المدينة). يُنصح بالاتصال قبل التنقل.',
                    en: 'Note: this center has approximate town coordinates. Call ahead before traveling.',
                  })}
                </span>
              )}
              {viewMode === 'list' && (
                <button type="button" className="btn-secondary" onClick={() => setViewMode('map')}>
                  <MapIcon size={15} aria-hidden="true" />
                  {t(lang, { fr: 'Voir le trajet sur la carte', ar: 'عرض المسار على الخريطة', en: 'Show route on map' })}
                </button>
              )}
              {activeRoute.steps.length > 0 && (
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--accent)' }}>
                    {t(lang, {
                      fr: `Étapes du trajet (${activeRoute.steps.length})`,
                      ar: `خطوات الوصول (${activeRoute.steps.length})`,
                      en: `Turn-by-turn steps (${activeRoute.steps.length})`,
                    })}
                  </summary>
                  <ol className="route-steps" style={{ marginTop: '0.45rem' }}>
                    {activeRoute.steps.map((st, idx) => (
                      <li key={idx}>
                        {st.instruction}
                        {st.distanceM > 0 && (
                          <span className="rights-meta"> ({formatDistance(st.distanceM / 1000, lang)})</span>
                        )}
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </>
          ) : null}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <a className="btn-secondary" href={googleUrl} target="_blank" rel="noopener noreferrer" style={{ flex: 1, justifyContent: 'center', fontSize: 'var(--text-sm)' }}>
              <ExternalLink size={14} aria-hidden="true" />
              Google Maps
            </a>
            <a className="btn-secondary" href={osmUrl} target="_blank" rel="noopener noreferrer" style={{ flex: 1, justifyContent: 'center', fontSize: 'var(--text-sm)' }}>
              <ExternalLink size={14} aria-hidden="true" />
              OpenStreetMap
            </a>
          </div>
        </div>

        <a className="btn-secondary" href={`#/reclamations?lieu=${item.id}`} style={{ marginTop: '0.75rem', width: '100%', justifyContent: 'center' }}>
          {t(lang, { fr: 'Faire une réclamation sur ce lieu', ar: 'تقديم شكاية حول هذا المكان', en: 'Make a complaint about this place' })}
        </a>

        {onSubmitReport && <div className="divider-top">
          {reportSaved && (
            <div className="feedback-banner" role="status" style={{ marginBottom: '0.65rem' }}>
              <CheckCircle2 size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 4 }} />
              {t(lang, {
                fr: 'Merci ! Signalement envoyé à l’association pour vérification.',
                ar: 'شكرًا! أُرسل التبليغ للجمعية من أجل التحقق.',
                en: 'Thank you! Report sent to the association for field verification.',
              })}
            </div>
          )}
          {!showReportForm ? (
            <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={openReportForm}>
              {t(lang, { fr: 'Signaler ce lieu (5 questions)', ar: 'بلّغ عن هذا المكان (5 أسئلة)', en: 'Report accessibility (5 questions)' })}
            </button>
          ) : (
            <form onSubmit={handleSaveReport} style={{ display: 'grid', gap: '0.45rem' }}>
              <label className="btn-secondary" style={{ cursor: 'pointer', justifyContent: 'center' }}>
                <Camera size={15} aria-hidden="true" />
                {photoBusy
                  ? t(lang, { fr: 'Analyse photo…', ar: 'تحليل الصورة…', en: 'Analyzing photo…' })
                  : t(lang, { fr: 'Pré-audit par photo (Claude Vision)', ar: 'فحص أولي بالصورة (Claude Vision)', en: 'Photo pre-audit (Claude Vision)' })}
                <input type="file" accept="image/*" onChange={(e) => void handlePhotoUpload(e)} style={{ display: 'none' }} />
              </label>
              <span className="rights-meta">{t(lang, { fr: 'Cochez seulement ce que vous avez vu sur place. La photo est envoyée à un service d’IA (Claude) : évitez les visages.', ar: 'ضع علامة فقط على ما رأيته في المكان. تُرسل الصورة إلى خدمة ذكاء اصطناعي (Claude): تجنب تصوير الوجوه.', en: 'Tick only what you have seen on site. The photo is sent to an AI service (Claude): avoid faces.' })}</span>
              {photoNote && <span className="rights-meta" role="status">{photoNote}</span>}
              <label className="check-row" style={{ padding: '0.3rem 0' }}><input type="checkbox" checked={q1} onChange={() => setQ1((v) => !v)} /><span>{t(lang, { fr: '1. Entrée sans marches / rampe ?', ar: '1. مدخل بدون درج؟', en: '1. Step-free entrance or ramp?' })}</span></label>
              <label className="check-row" style={{ padding: '0.3rem 0' }}><input type="checkbox" checked={q2} onChange={() => setQ2((v) => !v)} /><span>{t(lang, { fr: '2. Rez-de-chaussée ou ascenseur ?', ar: '2. طابق أرضي أو مصعد؟', en: '2. Ground floor or usable elevator?' })}</span></label>
              <label className="check-row" style={{ padding: '0.3rem 0' }}><input type="checkbox" checked={q3} onChange={() => setQ3((v) => !v)} /><span>{t(lang, { fr: '3. Toilettes adaptées ?', ar: '3. مرافق صحية مهيأة؟', en: '3. Accessible restroom?' })}</span></label>
              <label className="check-row" style={{ padding: '0.3rem 0' }}><input type="checkbox" checked={q4} onChange={() => setQ4((v) => !v)} /><span>{t(lang, { fr: '4. Panneaux lisibles ?', ar: '4. لوحات واضحة؟', en: '4. Clear, high-contrast signage?' })}</span></label>
              <label className="check-row" style={{ padding: '0.3rem 0' }}><input type="checkbox" checked={q5} onChange={() => setQ5((v) => !v)} /><span>{t(lang, { fr: '5. Accueil écrit / langue des signes ?', ar: '5. كتابة أو لغة الإشارة؟', en: '5. Written support or sign language?' })}</span></label>
              <textarea className="input-text" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t(lang, { fr: 'Note facultative…', ar: 'ملاحظة اختيارية…', en: 'Optional note…' })} />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>{t(lang, { fr: 'Envoyer', ar: 'إرسال', en: 'Submit' })}</button>
                <button type="button" className="btn-secondary" onClick={() => setShowReportForm(false)}>{t(lang, { fr: 'Annuler', ar: 'إلغاء', en: 'Cancel' })}</button>
              </div>
            </form>
          )}
        </div>}
      </div>
    );
  };

  return (
    <section aria-labelledby="qmap-heading">
      <div className="view-head">
        <div>
          <h1 id="qmap-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <div className="seg-group-light" role="group" aria-label="View mode">
            <button type="button" className="seg-btn" aria-pressed={viewMode === 'list'} onClick={() => setViewMode('list')}>
              <List size={15} aria-hidden="true" style={{ verticalAlign: '-3px', marginInlineEnd: 4 }} />
              {t(lang, { fr: 'Liste rapide', ar: 'قائمة سريعة', en: 'Fast list' })}
            </button>
            <button type="button" className="seg-btn" aria-pressed={viewMode === 'map'} onClick={() => setViewMode('map')}>
              <MapIcon size={15} aria-hidden="true" style={{ verticalAlign: '-3px', marginInlineEnd: 4 }} />
              {t(lang, { fr: 'Carte', ar: 'الخريطة', en: 'Map' })}
            </button>
          </div>
          <button type="button" className="btn-secondary" onClick={() => onSpeakClip('map_intro', `${heading}. ${subtitle}`)}>
            <Volume2 size={16} aria-hidden="true" />
            {t(lang, UI.readAloud)}
          </button>
        </div>
      </div>

      {/* GPS Near-me Control Bar */}
      <div className={`gps-bar${gpsPos ? ' active' : ''}`} aria-live="polite">
        <div className="gps-bar-main">
          <button
            type="button"
            className="btn-primary"
            disabled={gpsBusy}
            onClick={() => requestGps()}
          >
            <LocateFixed size={16} aria-hidden="true" />
            {gpsBusy
              ? t(lang, { fr: 'Localisation en cours…', ar: 'جارٍ تحديد الموقع…', en: 'Locating…' })
              : gpsPos
              ? t(lang, { fr: 'Actualiser GPS', ar: 'تحديث GPS', en: 'Refresh GPS' })
              : t(lang, { fr: 'Autour de moi (GPS)', ar: 'المراكز القريبة مني (GPS)', en: 'Near me (GPS)' })}
          </button>

          {gpsPos ? (
            <>
              <div className="seg-group-light" role="group" aria-label={t(lang, { fr: 'Rayon de recherche', ar: 'نطاق البحث', en: 'Search radius' })}>
                {RADIUS_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className="seg-btn"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                    aria-pressed={radiusKm === r}
                    onClick={() => {
                      setRadiusKm(r);
                      setShowNearestFallback(false);
                    }}
                  >
                    {r} {lang === 'ar' ? 'كم' : 'km'}
                  </button>
                ))}
              </div>
              <button type="button" className="btn-secondary" onClick={clearGps}>
                <X size={15} aria-hidden="true" />
                {t(lang, { fr: 'Tout afficher', ar: 'إظهار الكل', en: 'Show all' })}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowManualCity((v) => !v)}
            >
              <MapPin size={15} aria-hidden="true" />
              {t(lang, { fr: 'Choisir une ville', ar: 'أو اختر مدينة يدويًا', en: 'Or pick a city' })}
            </button>
          )}
        </div>

        {gpsPos && (
          <div className="gps-status">
            <strong>
              {gpsPos.source === 'gps'
                ? t(lang, { fr: 'GPS actif', ar: 'GPS مفعّل', en: 'GPS active' })
                : `${t(lang, { fr: 'Départ choisi', ar: 'المدينة المختارة', en: 'Manual start' })}: ${gpsPos.label || ''}`}
            </strong>
            {gpsPos.accuracyM ? <span className="tabular">(±{gpsPos.accuracyM} m)</span> : null}
            <span className="rights-meta">
              · {t(lang, { fr: `${filtered.length} centres proches · position non enregistrée`, ar: `\u2066${filtered.length}\u2069 مركز قريب · موقعك لا يُحفظ`, en: `${filtered.length} nearby · location not saved` })}
            </span>
          </div>
        )}

        {!gpsPos && !gpsError && (
          <span className="rights-meta">
            {t(lang, {
              fr: 'Votre position sert à afficher les centres proches et n’est pas enregistrée. Si vous choisissez un centre, elle est envoyée au service de cartes OSRM pour calculer le trajet.',
              ar: 'نستعمل موقعك لإظهار المراكز القريبة ولا نحفظه. عند اختيار مركز، يُرسل إلى خدمة الخرائط OSRM لحساب الطريق.',
              en: 'Your location is used to show nearby centers and is not saved. If you choose a center, it is sent to the OSRM map service to calculate the route.',
            })}
          </span>
        )}

        {(gpsError || showManualCity) && (
          <div className="gps-error" role={gpsError ? 'alert' : 'region'}>
            {gpsError && <span>{gpsError}</span>}
            <label className="rights-meta" htmlFor="qmap-manual-city" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>{t(lang, { fr: 'Ville de départ :', ar: 'مدينة الانطلاق:', en: 'Starting city:' })}</span>
              <select
                id="qmap-manual-city"
                className="input-select"
                style={{ width: 'auto', minWidth: 160 }}
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) applyManualCity(e.target.value);
                }}
              >
                <option value="">{t(lang, { fr: 'Choisir…', ar: 'اختر…', en: 'Select…' })}</option>
                {MOROCCO_CITY_PRESETS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'ar' ? c.ar : lang === 'en' ? c.en : c.fr}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      <div className="map-toolbar">
        <div>
          <label className="field-label" htmlFor="qmap-search">
            {t(lang, { fr: 'Ville ou lieu', ar: 'المدينة أو المؤسسة', en: 'City or place' })}
          </label>
          <input
            id="qmap-search"
            type="search"
            className="input-text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setScope('all'); }}
            placeholder={lang === 'ar' ? 'ورزازات، ميدلت، الرشيدية…' : 'Ouarzazate, Midelt, Errachidia…'}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="qmap-region">{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</label>
          <select
            id="qmap-region"
            className="input-select"
            value={regionFilter}
            disabled={Boolean(gpsPos)}
            onChange={(e) => { setRegionFilter(e.target.value); if (e.target.value !== 'ALL') setScope('all'); }}
          >
            <option value="ALL">{t(lang, { fr: 'Toutes (12)', ar: 'الكل (12)', en: 'All regions (12)' })}</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>{lang === 'ar' ? r.nameAr : r.nameFr}</option>
            ))}
          </select>
        </div>
        <div>
          <span className="field-label">{t(lang, { fr: 'Zone rapide', ar: 'منطقة سريعة', en: 'Quick area' })}</span>
          <div className="seg-group-light" role="group" aria-label="Area" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="seg-btn" aria-pressed={!gpsPos && scope === 'drt'} onClick={() => { clearGps(); setScope('drt'); setRegionFilter('ALL'); }}>{t(lang, { fr: 'Drâa-Tafilalet', ar: 'درعة-تافيلالت', en: 'Drâa-Tafilalet' })}</button>
            <button type="button" className="seg-btn" aria-pressed={!gpsPos && scope === 'rsk'} onClick={() => { clearGps(); setScope('rsk'); setRegionFilter('ALL'); }}>{t(lang, { fr: 'Rabat-Salé', ar: 'الرباط-سلا', en: 'Rabat-Salé' })}</button>
            <button type="button" className="seg-btn" aria-pressed={!gpsPos && scope === 'tta'} onClick={() => { clearGps(); setScope('tta'); setRegionFilter('ALL'); }}>{t(lang, { fr: 'Tanger', ar: 'طنجة', en: 'Tangier' })}</button>
            <button type="button" className="seg-btn" aria-pressed={!gpsPos && scope === 'all'} onClick={() => { clearGps(); setScope('all'); }}>{t(lang, { fr: 'Maroc', ar: 'المغرب', en: 'Morocco' })}</button>
          </div>
        </div>
      </div>

      <div className="cat-filters" role="group" aria-label="Categories">
        {ALL_CATS.map((cat) => (
          <label key={cat} className="cat-check">
            <input type="checkbox" checked={activeCats[cat]} onChange={() => setActiveCats((p) => ({ ...p, [cat]: !p[cat] }))} />
            <span className="dot" style={{ backgroundColor: CAT_COLORS[cat] }} aria-hidden="true" />
            <span>{t(lang, UI.categories[cat])}</span>
          </label>
        ))}
        <span className="tabular" style={{ marginInlineStart: 'auto', color: 'var(--ink-muted)', fontSize: 'var(--text-sm)' }}>
          {filtered.length}
        </span>
      </div>

      {viewMode === 'list' ? (
        selected ? (
          <div className="panel">{renderDetail(selected)}</div>
        ) : (
          <div className="panel-flush">
            {filtered.length === 0 && gpsPos ? (
              <div className="nearby-empty">
                <p style={{ margin: 0, fontWeight: 700 }}>
                  {t(lang, {
                    fr: `Aucun centre dans un rayon de ${radiusKm} km.`,
                    ar: `لا يوجد أي مركز داخل نطاق ${radiusKm} كم.`,
                    en: `No center found within ${radiusKm} km.`,
                  })}
                </p>
                {nearestFallbackHint && (
                  <p className="rights-meta" style={{ margin: 0 }}>
                    {t(lang, {
                      fr: `Le centre le plus proche est à ${formatDistance(nearestFallbackHint.km, lang)}.`,
                      ar: `أقرب مركز يبعد ${formatDistance(nearestFallbackHint.km, lang)}.`,
                      en: `Closest center is ${formatDistance(nearestFallbackHint.km, lang)} away.`,
                    })}
                  </p>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
                  {radiusKm < 100 && (
                    <button type="button" className="btn-primary" onClick={() => setRadiusKm(radiusKm < 50 ? 50 : 100)}>
                      {t(lang, {
                        fr: `Élargir à ${radiusKm < 50 ? 50 : 100} km`,
                        ar: `توسيع إلى ${radiusKm < 50 ? 50 : 100} كم`,
                        en: `Expand to ${radiusKm < 50 ? 50 : 100} km`,
                      })}
                    </button>
                  )}
                  <button type="button" className="btn-secondary" onClick={() => setShowNearestFallback(true)}>
                    {t(lang, { fr: 'Afficher les 5 plus proches', ar: 'إظهار أقرب 5 مراكز', en: 'Show 5 closest' })}
                  </button>
                </div>
              </div>
            ) : (
              filtered.slice(0, limit).map((s) => {
                const rep = latestReportByStructure.get(s.id);
                const distKm = distanceById.get(s.id);
                return (
                  <div
                    key={s.id}
                    className="rights-row"
                    style={{ borderBottom: '1px solid var(--border)', alignItems: 'center' }}
                  >
                    <button
                      type="button"
                      style={{ background: 'transparent', border: 0, padding: 0, textAlign: 'start', cursor: 'pointer', color: 'inherit' }}
                      onClick={() => {
                        setSelected(s);
                        setShowReportForm(false);
                        setReportSaved(false);
                      }}
                    >
                      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="dot" style={{ backgroundColor: CAT_COLORS[s.category] }} aria-hidden="true" />
                        {lang === 'ar' ? s.nameAr : s.nameFr}
                      </h3>
                      <p className="rights-meta">{s.city || s.province} · {t(lang, UI.categories[s.category]).replace(/ \(\d+\)$/, '')}</p>
                      {s.phone && <p className="rights-meta tabular">{s.phone}</p>}
                    </button>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', justifyContent: 'flex-end' }}>
                      {distKm !== undefined && (
                        <span className="dist-badge">
                          {formatDistance(distKm, lang, s.coordQuality !== 'gps_exact')}
                        </span>
                      )}
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.6rem', fontSize: 'var(--text-xs)' }}
                        onClick={() => openDirections(s)}
                      >
                        <Navigation size={13} aria-hidden="true" />
                        {t(lang, { fr: 'Itinéraire', ar: 'كيف أصل؟', en: 'Route' })}
                      </button>
                      <span className={`status-cell ${rep?.status === 'verified' ? 'status-ok' : rep?.status === 'declared' ? 'status-warn' : 'status-miss'}`}>
                        {rep?.status === 'verified'
                          ? t(lang, { fr: 'Vérifié', ar: 'مؤكد', en: 'Verified' })
                          : rep?.status === 'declared'
                          ? t(lang, { fr: 'Déclaré', ar: 'مصرّح به', en: 'Reported' })
                          : t(lang, { fr: 'Accessibilité à vérifier', ar: 'الولوجية غير مؤكدة', en: 'Accessibility to verify' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            {filtered.length > limit && (
              <button type="button" className="btn-secondary" style={{ margin: '1rem' }} onClick={() => setLimit((n) => n + 40)}>
                {t(lang, { fr: `Afficher plus (${limit} sur ${filtered.length})`, ar: `عرض المزيد (${limit} من ${filtered.length})`, en: `Show more (${limit} of ${filtered.length})` })}
              </button>
            )}
            {filtered.length === 0 && !gpsPos && (
              <div className="nearby-empty" role="status">
                <p style={{ margin: 0 }}>{t(lang, { fr: 'Aucun lieu ne correspond à votre recherche.', ar: 'لا يوجد مكان مطابق لبحثك.', en: 'No place matches your search.' })}</p>
                <button type="button" className="btn-secondary" onClick={showEverything}>{t(lang, { fr: 'Effacer la recherche et les filtres', ar: 'مسح البحث والفلاتر', en: 'Clear search and filters' })}</button>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="map-grid">
          <div className="panel-flush">
            <div ref={mapElRef} className="leaflet-shell" role="application" aria-label="Interactive Qadirin map" />
          </div>
          <aside className={`map-inspector${selected ? ' is-place' : ''}`} aria-live="polite">
            {selected ? renderDetail(selected) : (
              <div>
                <h2 className="section-title">
                  {gpsPos
                    ? t(lang, { fr: 'Centres proches', ar: 'المراكز القريبة', en: 'Nearby centers' })
                    : t(lang, { fr: 'Résultats', ar: 'النتائج', en: 'Results' })}{' '}
                  ({filtered.length})
                </h2>
                {filtered.length === 0 && gpsPos ? (
                  <div className="nearby-empty" style={{ padding: '1rem 0.25rem' }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      {t(lang, {
                        fr: `Aucun centre dans ${radiusKm} km.`,
                        ar: `لا يوجد مركز داخل ${radiusKm} كم.`,
                        en: `No center within ${radiusKm} km.`,
                      })}
                    </p>
                    {nearestFallbackHint && (
                      <p className="rights-meta" style={{ margin: 0 }}>
                        {t(lang, {
                          fr: `Plus proche : ${formatDistance(nearestFallbackHint.km, lang)}.`,
                          ar: `الأقرب على بعد ${formatDistance(nearestFallbackHint.km, lang)}.`,
                          en: `Closest: ${formatDistance(nearestFallbackHint.km, lang)}.`,
                        })}
                      </p>
                    )}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', justifyContent: 'center' }}>
                      {radiusKm < 100 && (
                        <button type="button" className="btn-primary" onClick={() => setRadiusKm(radiusKm < 50 ? 50 : 100)}>
                          {t(lang, {
                            fr: `${radiusKm < 50 ? 50 : 100} km`,
                            ar: `${radiusKm < 50 ? 50 : 100} كم`,
                            en: `${radiusKm < 50 ? 50 : 100} km`,
                          })}
                        </button>
                      )}
                      <button type="button" className="btn-secondary" onClick={() => setShowNearestFallback(true)}>
                        {t(lang, { fr: '5 plus proches', ar: 'أقرب 5', en: '5 closest' })}
                      </button>
                    </div>
                  </div>
                ) : (
                  filtered.slice(0, limit).map((s) => {
                    const distKm = distanceById.get(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className="inspector-list-item"
                        onClick={() => {
                          setSelected(s);
                          setShowReportForm(false);
                          setReportSaved(false);
                          if (!gpsPos) {
                            mapRef.current?.setView([s.lat, s.lon], 13, { animate: true });
                          }
                        }}
                      >
                        <span className="dot" style={{ backgroundColor: CAT_COLORS[s.category], marginTop: 6 }} aria-hidden="true" />
                        <div style={{ flex: 1 }}>
                          <strong>{lang === 'ar' ? s.nameAr : s.nameFr}</strong>
                          <span>
                            {s.city || s.province}
                            {distKm !== undefined && ` · ${formatDistance(distKm, lang, s.coordQuality !== 'gps_exact')}`}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
                {filtered.length > limit && (
                  <button type="button" className="btn-secondary" style={{ margin: '1rem' }} onClick={() => setLimit((n) => n + 40)}>
                    {t(lang, { fr: `Afficher plus (${limit} sur ${filtered.length})`, ar: `عرض المزيد (${limit} من ${filtered.length})`, en: `Show more (${limit} of ${filtered.length})` })}
                  </button>
                )}
                {filtered.length === 0 && !gpsPos && (
                  <div className="nearby-empty" role="status">
                    <p style={{ margin: 0 }}>{t(lang, { fr: 'Aucun lieu ne correspond à votre recherche.', ar: 'لا يوجد مكان مطابق لبحثك.', en: 'No place matches your search.' })}</p>
                    <button type="button" className="btn-secondary" onClick={showEverything}>{t(lang, { fr: 'Effacer la recherche et les filtres', ar: 'مسح البحث والفلاتر', en: 'Clear search and filters' })}</button>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}

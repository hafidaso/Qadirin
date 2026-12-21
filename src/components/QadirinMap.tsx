import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Camera, CheckCircle2, List, Map as MapIcon, MapPin, Phone, Volume2 } from 'lucide-react';
import { preAuditAccessibilityPhoto } from '../utils/claudeClient';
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
  reporterLabel: string;
  onSubmitReport: (r: Omit<AccessibilityReport, 'id' | 'createdAt' | 'status'>) => void;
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
  reporterLabel,
  onSubmitReport,
  onSpeakClip,
}: QadirinMapProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [scope, setScope] = useState<'drt' | 'rsk' | 'tta' | 'all'>('drt');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [activeCats, setActiveCats] = useState<Record<StructureCategory, boolean>>({
    coaph: true,
    handicap_assoc: true,
    mjcc: true,
    ofppt: true,
    anapec: true,
    entraide: true,
    hospital: true,
    bts: true,
  });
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return structures.filter((s) => {
      if (!activeCats[s.category]) return false;
      if (scope === 'drt' && s.regionCode !== 'DRT') return false;
      if (scope === 'rsk' && !s.pilotZone) return false;
      if (scope === 'tta' && s.regionCode !== 'TTA') return false;
      if (scope === 'all' && regionFilter !== 'ALL' && s.regionCode !== regionFilter) return false;
      if (q) {
        const hay = `${s.nameFr} ${s.nameAr} ${s.addressFr} ${s.addressAr} ${s.city} ${s.province}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [structures, activeCats, scope, regionFilter, query]);

  useEffect(() => {
    if (viewMode !== 'map' || !mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, { center: [31.35, -5.55], zoom: 7, scrollWheelZoom: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap · data.gov.ma (ODbL)',
      maxZoom: 18,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'map') return;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    filtered.forEach((s) => {
      const rep = latestReportByStructure.get(s.id);
      const isSelected = selected?.id === s.id;
      const stroke = rep?.status === 'verified' ? '#15803d' : rep?.status === 'declared' ? '#b45309' : '#ffffff';
      const marker = L.circleMarker([s.lat, s.lon], {
        radius: isSelected ? 10 : s.category === 'coaph' ? 8.5 : 6,
        fillColor: CAT_COLORS[s.category],
        color: stroke,
        weight: isSelected ? 3.5 : rep ? 2.5 : 1.5,
        opacity: 1,
        fillOpacity: s.operational === false ? 0.45 : 0.9,
      });
      marker.bindTooltip(`${lang === 'ar' ? s.nameAr : s.nameFr} (${s.city || s.province})`, { direction: 'top' });
      marker.on('click', () => {
        setSelected(s);
        setShowReportForm(false);
        setReportSaved(false);
      });
      marker.addTo(layer);
    });
  }, [viewMode, filtered, selected, lang, latestReportByStructure]);

  useEffect(() => {
    if (viewMode !== 'map' || !mapRef.current) return;
    const map = mapRef.current;
    if (scope === 'drt') map.setView([31.35, -5.55], 7, { animate: true });
    else if (scope === 'rsk') map.setView([33.99, -6.86], 11, { animate: true });
    else if (scope === 'tta') map.setView([35.35, -5.55], 8, { animate: true });
    else if (regionFilter !== 'ALL') {
      const reg = regions.find((r) => r.code === regionFilter);
      if (reg) map.setView([reg.lat, reg.lon], 8, { animate: true });
    } else map.setView([31.7, -7.2], 5, { animate: true });
  }, [viewMode, scope, regionFilter, regions]);

  const handleSaveReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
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

  const heading = t(lang, {
    fr: 'Où peut-on m’aider près de chez moi ?',
    ar: 'فين يعاونوني قريب ليا؟',
    en: 'Where can I get help nearby?',
  });

  const subtitle = t(lang, {
    fr: 'Liste rapide d’abord (économise votre forfait internet). Affichez la carte à tout moment.',
    ar: 'تظهر القائمة السريعة أولًا لتوفير رصيد الأنترنت. افتح الخريطة في أي وقت.',
    en: 'Fast list loads first to save mobile data. Open the map anytime.',
  });

  const renderDetail = (item: Structure) => {
    const rep = latestReportByStructure.get(item.id);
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
        <div className="divider-top">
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
              <span className="rights-meta">{t(lang, { fr: 'Cochez seulement ce que vous avez vu sur place.', ar: 'ضع علامة فقط على ما رأيته في المكان.', en: 'Tick only what you have seen on site.' })}</span>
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
        </div>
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'ورزازات، ميدلت، الرشيدية…' : 'Ouarzazate, Midelt, Errachidia…'}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="qmap-region">{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</label>
          <select id="qmap-region" className="input-select" value={regionFilter} onChange={(e) => { setRegionFilter(e.target.value); if (e.target.value !== 'ALL') setScope('all'); }}>
            <option value="ALL">{t(lang, { fr: 'Toutes (12)', ar: 'الكل (12)', en: 'All regions (12)' })}</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>{lang === 'ar' ? r.nameAr : r.nameFr}</option>
            ))}
          </select>
        </div>
        <div>
          <span className="field-label">{t(lang, { fr: 'Zone rapide', ar: 'منطقة سريعة', en: 'Quick area' })}</span>
          <div className="seg-group-light" role="group" aria-label="Area" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="seg-btn" aria-pressed={scope === 'drt'} onClick={() => { setScope('drt'); setRegionFilter('ALL'); }}>Drâa-Tafilalet</button>
            <button type="button" className="seg-btn" aria-pressed={scope === 'rsk'} onClick={() => { setScope('rsk'); setRegionFilter('ALL'); }}>Rabat-Salé</button>
            <button type="button" className="seg-btn" aria-pressed={scope === 'tta'} onClick={() => { setScope('tta'); setRegionFilter('ALL'); }}>Tangier</button>
            <button type="button" className="seg-btn" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>{t(lang, { fr: 'Maroc', ar: 'المغرب', en: 'Morocco' })}</button>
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
            {filtered.slice(0, 40).map((s) => {
              const rep = latestReportByStructure.get(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className="rights-row"
                  style={{ width: '100%', background: 'transparent', border: 0, borderBottom: '1px solid var(--border)', textAlign: 'start', cursor: 'pointer' }}
                  onClick={() => {
                    setSelected(s);
                    setShowReportForm(false);
                    setReportSaved(false);
                  }}
                >
                  <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="dot" style={{ backgroundColor: CAT_COLORS[s.category] }} aria-hidden="true" />
                      {lang === 'ar' ? s.nameAr : s.nameFr}
                    </h3>
                    <p className="rights-meta">{s.city || s.province} · {t(lang, UI.categories[s.category])}</p>
                    {s.phone && <p className="rights-meta tabular">{s.phone}</p>}
                  </div>
                  <span className={`status-cell ${rep?.status === 'verified' ? 'status-ok' : rep?.status === 'declared' ? 'status-warn' : 'status-miss'}`}>
                    {rep?.status === 'verified'
                      ? t(lang, { fr: 'Vérifié', ar: 'مؤكد', en: 'Verified' })
                      : rep?.status === 'declared'
                      ? t(lang, { fr: 'Déclaré', ar: 'مصرّح به', en: 'Reported' })
                      : t(lang, { fr: 'Signaler', ar: 'بلّغ', en: 'Report' })}
                  </span>
                </button>
              );
            })}
          </div>
        )
      ) : (
        <div className="map-grid">
          <div className="panel-flush">
            <div ref={mapElRef} className="leaflet-shell" role="application" aria-label="Interactive Qadirin map" />
          </div>
          <aside className="map-inspector" aria-live="polite">
            {selected ? renderDetail(selected) : (
              <div>
                <h2 className="section-title">{t(lang, { fr: 'Résultats', ar: 'النتائج', en: 'Results' })} ({filtered.length})</h2>
                {filtered.slice(0, 35).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="inspector-list-item"
                    onClick={() => {
                      setSelected(s);
                      setShowReportForm(false);
                      setReportSaved(false);
                      mapRef.current?.setView([s.lat, s.lon], 13, { animate: true });
                    }}
                  >
                    <span className="dot" style={{ backgroundColor: CAT_COLORS[s.category], marginTop: 6 }} aria-hidden="true" />
                    <div>
                      <strong>{lang === 'ar' ? s.nameAr : s.nameFr}</strong>
                      <span>{s.city || s.province}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}

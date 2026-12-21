import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckSquare, Download, Volume2 } from 'lucide-react';
import { allStructures, qadirinSummary } from '../data/qadirinData';
import DeciderPolicyBrief from './DeciderPolicyBrief';
import ObservatoryView from './ObservatoryView';
import type {
  AccessibilityReport,
  CnssPrestation,
  ConcoursData,
  Lang,
  Metadata,
  RegionalStatsData,
  SharedPassport,
} from '../types';
import { UI, t } from '../i18n';

interface DeciderAccountViewProps {
  lang: Lang;
  reports: AccessibilityReport[];
  passports: SharedPassport[];
  regionalStats: RegionalStatsData;
  concours: ConcoursData;
  cnssPrestations: CnssPrestation[];
  metadata: Metadata;
  onSpeak: (text: string) => void;
}

interface MinisterialProject {
  id: string;
  regionScope: string[]; // 'ALL' or region codes
  title: { fr: string; ar: string; en: string };
  lead: { fr: string; ar: string; en: string };
  trigger: { fr: string; ar: string; en: string };
  action: { fr: string; ar: string; en: string };
  kpi: { fr: string; ar: string; en: string };
  budgetMinMd: number; // Million MAD (indicative pilot)
  budgetMaxMd: number;
  horizon: { fr: string; ar: string; en: string };
  priority: 'critical' | 'high' | 'medium';
}

const MINISTERIAL_PROJECTS: MinisterialProject[] = [
  {
    id: 'proj-midelt-mobile',
    regionScope: ['DRT'],
    title: {
      fr: 'Guichet mobile d’orientation à Midelt (relais MJCC)',
      ar: 'شباك توجيه متنقل في ميدلت عبر دور الشباب',
      en: 'Midelt mobile orientation desk via youth centers',
    },
    lead: { fr: 'MSISF · MJCC · INDH', ar: 'التضامن · الشباب · المبادرة الوطنية', en: 'MSISF · MJCC · INDH' },
    trigger: {
      fr: 'Midelt = 0 COAPH et 0 BTS malgré 7 maisons de jeunes actives et 2 hôpitaux (data.gov.ma).',
      ar: 'ميدلت: 0 مركز COAPH و0 مؤسسة BTS رغم وجود 7 دور شباب نشطة ومستشفيين.',
      en: 'Midelt: 0 COAPH and 0 BTS colleges despite 7 active youth centers and 2 hospitals.',
    },
    action: {
      fr: 'Installer une permanence COAPH hebdomadaire dans 2 maisons de jeunes accessibles + équipe itinérante rurale.',
      ar: 'إحداث مداومة أسبوعية لـ COAPH داخل داري شباب مهيأتين مع فريق متنقل للعالم القروي.',
      en: 'Host weekly COAPH outreach inside 2 accessible youth centers with a rural mobile unit.',
    },
    kpi: {
      fr: '100 % des 5 provinces de Drâa-Tafilalet couvertes · +40 % contact COAPH',
      ar: 'تغطية جميع أقاليم درعة-تافيلالت الـ5 · +40% تواصل مع COAPH',
      en: '100% of Draa-Tafilalet provinces covered · +40% COAPH outreach',
    },
    budgetMinMd: 0.6,
    budgetMaxMd: 1.2,
    horizon: { fr: '3 à 6 mois', ar: '3 إلى 6 أشهر', en: '3–6 months' },
    priority: 'critical',
  },
  {
    id: 'proj-tta-coaph',
    regionScope: ['TTA'],
    title: {
      fr: 'Plan d’urgence Tanger-Tétouan : COAPH + réhabilitation MJCC',
      ar: 'مخطط استعجالي لطنجة-تطوان: تعزيز COAPH وتأهيل دور الشباب',
      en: 'Tangier-Tetouan surge: expand COAPH & rehab youth centers',
    },
    lead: { fr: 'MSISF · MJCC · Région TTA', ar: 'التضامن · الشباب · جهة طنجة-تطوان', en: 'MSISF · MJCC · Region TTA' },
    trigger: {
      fr: '2 COAPH pour 439\u00A0007 salariés CNSS (219\u00A0504/centre) + 25/92 MJCC signalées arrêtées/non ouvertes (27 %).',
      ar: 'مركزان فقط لـ \u2066439\u00A0007\u2069 أجير (\u2066219\u00A0504\u2069/مركز) + \u206625/92\u2069 دار شباب متوقفة أو غير مفتوحة (\u206627%\u2069).',
      en: 'Only 2 COAPH for 439,007 CNSS employees (219,504/center) + 25/92 MJCC flagged inactive (27%).',
    },
    action: {
      fr: 'Ouvrir 3 nouveaux points COAPH (Tanger, Al Hoceïma, Chefchaouen) et intégrer la norme Loi 10-03 aux 25 MJCC en travaux.',
      ar: 'فتح 3 نقط COAPH جديدة (طنجة، الحسيمة، شفشاون) ودمج معايير القانون 10-03 في تأهيل دور الشباب الـ25.',
      en: 'Open 3 new COAPH desks (Tangier, Al Hoceima, Chefchaouen) and enforce Law 10-03 on the 25 MJCC upgrades.',
    },
    kpi: {
      fr: 'Ratio divisé par 2,5 (≤ 88\u00A0000 salariés/COAPH)',
      ar: 'تقليص الضغط 2.5 مرة (≤ \u206688\u00A0000\u2069 أجير/مركز)',
      en: '2.5× better ratio (≤ 88,000 employees/COAPH)',
    },
    budgetMinMd: 4.5,
    budgetMaxMd: 9.0,
    horizon: { fr: '6 à 18 mois', ar: '6 إلى 18 شهرًا', en: '6–18 months' },
    priority: 'critical',
  },
  {
    id: 'proj-no-diploma',
    regionScope: ['ALL'],
    title: {
      fr: 'Filières sans diplôme : Services, Commerce & Numérique accessible',
      ar: 'مسارات إدماج بدون شهادة في الخدمات والتجارة والرقمنة',
      en: 'No-degree job tracks: Services, Retail & accessible digital',
    },
    lead: { fr: 'MIEPEEC · OFPPT · ANAPEC · Patronat', ar: 'التشغيل · OFPPT · أنابيك · المقاولات', en: 'MIEPEEC · OFPPT · ANAPEC' },
    trigger: {
      fr: '67,7 % des PSH sans niveau scolaire (RGPH 2024) et 0 % de concours réservés sans diplôme (data.gov.ma).',
      ar: '67.7% بدون مستوى دراسي (إحصاء 2024) و0% مباريات عمومية مخصصة بدون شهادة.',
      en: '67.7% have no formal schooling (Census 2024) and 0% of reserved public exams accept no degree.',
    },
    action: {
      fr: 'Créer des modules courts (3 mois) axés métiers écrits/back-office/commerce dans les secteurs Services (848k salariés) et Commerce (582k).',
      ar: 'إحداث تكوينات قصيرة (3 أشهر) في الخدمات (848 ألف أجير) والتجارة (582 ألف) مع تهيئة مقرات العمل.',
      en: 'Launch 3-month practical tracks targeting Services (848k workers) and Commerce (582k workers).',
    },
    kpi: {
      fr: '1\u00A0000 jeunes formés / an · 40 % insérés à 6 mois',
      ar: 'تكوين \u20661\u00A0000\u2069 شاب سنويًا · إدماج 40% خلال 6 أشهر',
      en: '1,000 youth trained/year · 40% placed within 6 months',
    },
    budgetMinMd: 3.0,
    budgetMaxMd: 6.5,
    horizon: { fr: '6 à 12 mois', ar: '6 إلى 12 شهرًا', en: '6–12 months' },
    priority: 'high',
  },
  {
    id: 'proj-quota-open',
    regionScope: ['ALL'],
    title: {
      fr: 'Transparence mensuelle du quota 7 % sur data.gov.ma',
      ar: 'لوحة شفافية شهرية لحصة 7% على data.gov.ma',
      en: 'Monthly 7% quota transparency registry on data.gov.ma',
    },
    lead: { fr: 'MTNRA · Emploi Public · ADD', ar: 'الانتقال الرقمي · الوظيفة العمومية · ADD', en: 'MTNRA · Public Employment · ADD' },
    trigger: {
      fr: '0 concours réservé balisé dans les Établissements publics (259\u00A0239 postes) et Collectivités (9\u00A0167 postes).',
      ar: '0 مباراة مخصصة مصنفة في المؤسسات العمومية (\u2066259\u00A0239\u2069 منصب) والجماعات الترابية (\u20669\u00A0167\u2069).',
      en: '0 tagged reserved exams across Public Agencies (259,239 seats) and Municipalities (9,167 seats).',
    },
    action: {
      fr: 'Ajouter une colonne obligatoire « postes réservés PSH » et « pourvus » dans tous les exports Open Data des ministères et établissements.',
      ar: 'إضافة عمود إلزامي لعدد المناصب المخصصة والمشغولة فعليًا في جميع ملفات data.gov.ma.',
      en: 'Add mandatory "reserved seats" and "seats filled" columns to all ministry and agency open-data exports.',
    },
    kpi: {
      fr: '100 % des administrations publiées · audit trimestriel',
      ar: 'نشر معطيات 100% من الإدارات · تقييم كل 3 أشهر',
      en: '100% of agencies publishing · quarterly audit',
    },
    budgetMinMd: 0.3,
    budgetMaxMd: 0.8,
    horizon: { fr: '2 à 4 mois', ar: '2 إلى 4 أشهر', en: '2–4 months' },
    priority: 'high',
  },
  {
    id: 'proj-retrofit-1003',
    regionScope: ['ALL'],
    title: {
      fr: 'Fonds de mise en accessibilité rapide (Loi 10-03)',
      ar: 'صندوق التهيئة السريعة للولوجيات (القانون 10-03)',
      en: 'Fast-track accessibility retrofit fund (Law 10-03)',
    },
    lead: { fr: 'MATNUHPV · MSISF · Collectivités', ar: 'إعداد التراب · التضامن · الجماعات', en: 'MATNUHPV · MSISF · Municipalities' },
    trigger: {
      fr: 'Signaux citoyens live : marches à l’entrée, sanitaires PMR absents et défaut d’accueil écrit/LSM.',
      ar: 'التبليغات الحية تكشف غياب المنحدرات والمرافق الصحية المهيأة والتواصل الكتابي/الإشارة.',
      en: 'Live citizen signals flag missing ramps, inaccessible restrooms, and lack of written/sign-language support.',
    },
    action: {
      fr: 'Financer rampes ≤ 5 %, sanitaires Ø 1,50 m, signalétique contrastée et formation LSM dans les lieux signalés en priorité.',
      ar: 'تمويل المنحدرات ≤ 5%، المرافق 1.50 م، التشوير المتباين والتكوين في لغة الإشارة للأماكن المبلّغ عنها أولًا.',
      en: 'Fund ≤5% ramps, 1.50 m restrooms, contrast signage, and sign-language desks at top-reported sites.',
    },
    kpi: {
      fr: '80 % des centres publics documentés et vérifiés (cible 12 mois)',
      ar: 'توثيق وتأكيد 80% من المراكز العمومية خلال 12 شهرًا',
      en: '80% of public centers verified within 12 months',
    },
    budgetMinMd: 5.0,
    budgetMaxMd: 12.0,
    horizon: { fr: '6 à 18 mois', ar: '6 إلى 18 شهرًا', en: '6–18 months' },
    priority: 'medium',
  },
  {
    id: 'proj-gps-refresh',
    regionScope: ['DRT', 'BMK', 'ALL'],
    title: {
      fr: 'Mise à jour GPS nationale des OFPPT, COAPH & associations',
      ar: 'تحديث الإحداثيات الجغرافية لمراكز OFPPT وCOAPH والجمعيات',
      en: 'National GPS refresh for OFPPT, COAPH & associations',
    },
    lead: { fr: 'MTNRA · MSISF · OFPPT', ar: 'الانتقال الرقمي · التضامن · OFPPT', en: 'MTNRA · MSISF · OFPPT' },
    trigger: {
      fr: 'DRT et BMK affichent 0 association PSH géolocalisée dans l’export 05/2022 (angle mort Open Data).',
      ar: 'تُظهر بيانات 05/2022 فراغًا جغرافيًا (0 جمعية مرصودة) في درعة-تافيلالت وبني ملال-خنيفرة.',
      en: 'The 05/2022 geodata export lists 0 mapped disability associations in DRT and BMK (open data blind spot).',
    },
    action: {
      fr: 'Géolocaliser exactement les 80 COAPH, 687 MJCC, 184 hôpitaux et 50 BTS et republier sous licence ODbL.',
      ar: 'تزويد الـ80 COAPH و687 دار شباب و184 مستشفى و50 BTS بإحداثيات GPS دقيقة على data.gov.ma.',
      en: 'Add exact GPS coordinates for all 80 COAPH, 687 MJCC, 184 hospitals, and 50 BTS and republish under ODbL.',
    },
    kpi: {
      fr: '100 % des 1\u00A0414 structures géocodées avec statut d’accessibilité',
      ar: 'تحديد GPS دقيق لـ 100% من الـ \u20661\u00A0414\u2069 بنية',
      en: '100% of 1,414 facilities mapped with accessibility status',
    },
    budgetMinMd: 0.4,
    budgetMaxMd: 0.9,
    horizon: { fr: '3 mois', ar: '3 أشهر', en: '3 months' },
    priority: 'high',
  },
];

export default function DeciderAccountView({
  lang,
  reports,
  passports,
  regionalStats,
  concours,
  cnssPrestations,
  metadata,
  onSpeak,
}: DeciderAccountViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedProjects, setSelectedProjects] = useState<string[]>([
    'proj-midelt-mobile',
    'proj-tta-coaph',
    'proj-no-diploma',
    'proj-quota-open',
  ]);

  const verifiedCount = reports.filter((r) => r.status === 'verified').length;
  const declaredCount = reports.filter((r) => r.status === 'declared').length;
  const rampMissing = reports.filter((r) => !r.q1StepFree).length;
  const sanitaryMissing = reports.filter((r) => !r.q3SanitaryPmr).length;
  const lsmMissing = reports.filter((r) => !r.q5WrittenOrLsm).length;

  // Compute full 12-region infrastructure matrix strictly from real data.gov.ma JSON
  const regionMatrix = useMemo(() => {
    const countCat = (cat: string, code: string) =>
      allStructures.filter((s) => s.category === cat && s.regionCode === code).length;
    const countMjccOff = (code: string) =>
      allStructures.filter((s) => s.category === 'mjcc' && s.regionCode === code && s.operational === false).length;

    const maxEmpPerCoaph = Math.max(...regionalStats.regions.map((r) => r.employeesPerCoaph ?? 0), 1);

    return regionalStats.regions
      .map((r) => {
        const mjcc = countCat('mjcc', r.code);
        const mjccOff = countMjccOff(r.code);
        const mjccOffPct = mjcc ? Math.round((mjccOff / mjcc) * 100) : 0;
        const hospitals = countCat('hospital', r.code);
        const bts = countCat('bts', r.code);
        const ofppt = countCat('ofppt', r.code);
        const anapec = countCat('anapec', r.code);
        const assoc = countCat('handicap_assoc', r.code);
        const entraide = countCat('entraide', r.code);

        // Transparent urgency score (0-100): 50% workforce load/COAPH + 30% stopped MJCC share + 20% missing BTS/OFPPT/assoc data
        const loadPart = ((r.employeesPerCoaph ?? 0) / maxEmpPerCoaph) * 50;
        const mjccPart = Math.min(30, mjccOffPct * 1.1);
        const blindSpotPart = (ofppt === 0 ? 10 : 0) + (assoc === 0 ? 10 : 0);
        const urgency = Math.min(100, Math.round(loadPart + mjccPart + blindSpotPart));

        return {
          ...r,
          mjcc,
          mjccOff,
          mjccOffPct,
          hospitals,
          bts,
          ofppt,
          anapec,
          assoc,
          entraide,
          urgency,
        };
      })
      .sort((a, b) => b.urgency - a.urgency);
  }, [regionalStats.regions]);

  const activeRegionRow = regionMatrix.find((r) => r.code === selectedRegion) ?? null;

  const totalMjccOff = regionMatrix.reduce((s, r) => s + r.mjccOff, 0);
  const totalQuotaTarget = concours.timeline
    .filter((y) => y.year >= 2018)
    .reduce((s, y) => s + y.quotaTarget7Pct, 0);

  const visibleProjects = useMemo(() => {
    if (selectedRegion === 'ALL') return MINISTERIAL_PROJECTS;
    return MINISTERIAL_PROJECTS.filter(
      (p) => p.regionScope.includes('ALL') || p.regionScope.includes(selectedRegion)
    );
  }, [selectedRegion]);

  const chosenProjects = MINISTERIAL_PROJECTS.filter((p) => selectedProjects.includes(p.id));
  const budgetMinSum = chosenProjects.reduce((s, p) => s + p.budgetMinMd, 0);
  const budgetMaxSum = chosenProjects.reduce((s, p) => s + p.budgetMaxMd, 0);

  const toggleProject = (id: string) => {
    setSelectedProjects((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const exportPortfolio = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      scope: selectedRegion === 'ALL' ? 'National (12 regions)' : selectedRegion,
      budgetDisclaimer: 'Estimations indicatives de pilotage (à valider par étude de faisabilité).',
      indicativeBudgetMillionMad: { min: Number(budgetMinSum.toFixed(1)), max: Number(budgetMaxSum.toFixed(1)) },
      selectedProjects: chosenProjects.map((p) => ({
        id: p.id,
        title: p.title.fr,
        lead: p.lead.fr,
        trigger: p.trigger.fr,
        kpi: p.kpi.fr,
        horizon: p.horizon.fr,
        budgetMinMillionMad: p.budgetMinMd,
        budgetMaxMillionMad: p.budgetMaxMd,
      })),
      anonymizedLiveSignals: { verifiedCount, declaredCount, rampMissing, sanitaryMissing, lsmMissing },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qadirin-ministerial-plan-${selectedRegion.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sectorShortLabel = (raw: string) => {
    const map: Record<string, { fr: string; ar: string; en: string }> = {
      Services: { fr: 'Services', ar: 'الخدمات', en: 'Services' },
      Commerce: { fr: 'Commerce', ar: 'التجارة', en: 'Retail / Commerce' },
      'Industrie Manufacturière': { fr: 'Industrie', ar: 'الصناعة', en: 'Manufacturing' },
      Construction: { fr: 'Construction', ar: 'البناء', en: 'Construction' },
      'Agriculture, Sylviculture Et Pêche': { fr: 'Agriculture', ar: 'الفلاحة', en: 'Agriculture' },
      'Hébergement Et Restauration': { fr: 'Hébergement', ar: 'الإيواء والمطاعم', en: 'Hospitality' },
      'Transports Et Entreposage': { fr: 'Transports', ar: 'النقل', en: 'Transport' },
      Autres: { fr: 'Autres', ar: 'قطاعات أخرى', en: 'Other sectors' },
    };
    if (map[raw]) return t(lang, map[raw]);
    return raw.length > 16 ? `${raw.slice(0, 15)}…` : raw;
  };

  const quotaChartData = concours.timeline.filter((y) => y.year >= 2018);
  const sectorsChartData = regionalStats.sectors2022
    .slice()
    .sort((a, b) => b.employees - a.employees)
    .slice(0, 7)
    .map((s) => ({
      sector: sectorShortLabel(s.sector),
      employeesK: Math.round(s.employees / 1000),
    }));
  const mjccChartData = regionMatrix.map((r) => ({
    code: r.code,
    active: r.mjcc - r.mjccOff,
    inactive: r.mjccOff,
  }));

  const heading = t(lang, {
    fr: 'Pilotage de l’emploi inclusif',
    ar: 'تدبير التشغيل الدامج',
    en: 'Inclusive employment planning',
  });

  const subtitle = t(lang, {
    fr: 'Croisement des 10 jeux officiels data.gov.ma pour identifier les zones blanches, suivre le quota de 7 %, cibler les secteurs recruteurs et bâtir un portefeuille de projets concrets.',
    ar: 'تقاطع الـ10 قواعد بيانات رسمية من data.gov.ma لرصد المناطق البيضاء، تتبع حصة 7%، استهداف القطاعات المشغّلة وبناء حزمة مشاريع عملية.',
    en: 'Cross-analysis of 10 official data.gov.ma datasets to pinpoint coverage gaps, track the 7% quota, target hiring sectors, and build an actionable project portfolio.',
  });

  return (
    <section aria-labelledby="dec-heading">
      <div className="view-head">
        <div>
          <h1 id="dec-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <select
            aria-label={t(lang, { fr: 'Filtrer par région', ar: 'تصفية حسب الجهة', en: 'Filter by region' })}
            className="input-select"
            style={{ width: 'auto' }}
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
          >
            <option value="ALL">{t(lang, { fr: 'Maroc entier (12 régions)', ar: 'المغرب كاملًا (12 جهة)', en: 'All Morocco (12 regions)' })}</option>
            {regionMatrix.map((r) => (
              <option key={r.code} value={r.code}>
                {lang === 'ar' ? `${r.nameAr} (${r.urgency}/100)` : `${r.nameFr} (${r.urgency}/100)`}
              </option>
            ))}
          </select>
          <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}. ${subtitle}`)}>
            <Volume2 size={16} aria-hidden="true" />
            {t(lang, UI.readAloud)}
          </button>
        </div>
      </div>

      {/* Executive KPI row */}
      <div className="metrics-row">
        <div className="metric-cell">
          <div className="metric-value alert tabular">{qadirinSummary.rgph2024.employedPct} %</div>
          <div className="metric-label">
            {t(lang, { fr: 'En emploi (RGPH 2024 · 1,73 M)', ar: 'نسبة الشغل (إحصاء 2024 · 1.73 م)', en: 'Employed (Census 2024 · 1.73M)' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{activeRegionRow ? activeRegionRow.coaphCount : 80}</div>
          <div className="metric-label">
            {activeRegionRow
              ? t(lang, {
                  fr: `COAPH (${activeRegionRow.nameFr})`,
                  ar: `COAPH (${activeRegionRow.nameAr})`,
                  en: `COAPH (${activeRegionRow.nameFr})`,
                })
              : t(lang, { fr: 'Centres COAPH (80 national)', ar: 'مراكز COAPH وطنيًا', en: 'COAPH centers nationwide' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value alert tabular">{activeRegionRow ? activeRegionRow.mjccOff : totalMjccOff}</div>
          <div className="metric-label">
            {t(lang, { fr: 'MJCC arrêtées / travaux / non ouvertes', ar: 'دور شباب متوقفة / قيد الإصلاح', en: 'MJCC flagged inactive / renovation' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value accent tabular">1&nbsp;450 / {totalQuotaTarget.toLocaleString('fr-FR')}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Postes unifiés vs cible 7 % (2018-2025)', ar: 'المناصب الموحدة مقابل هدف 7%', en: 'Visible reserved vs 7% target' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{verifiedCount} / {declaredCount + verifiedCount}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Signalements terrain vérifiés (anonyme)', ar: 'تبليغات ميدانية مؤكدة (مجهولة)', en: 'Verified field signals (anon.)' })}
          </div>
        </div>
      </div>

      {/* Actionable Project Portfolio Planner */}
      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <h2 className="section-title" style={{ margin: 0 }}>
              {t(lang, {
                fr: 'Portefeuille de projets recommandés à financer',
                ar: 'حزمة المشاريع العملية المقترح تمويلها',
                en: 'Recommended actionable project portfolio',
              })}
            </h2>
            <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
              {t(lang, {
                fr: 'Cochez les projets prioritaires pour simuler votre budget pilote indicatif et exporter la fiche ministérielle.',
                ar: 'حدّد المشاريع ذات الأولوية لمحاكاة الميزانية التقديرية وتصدير بطاقة القرار.',
                en: 'Select priority projects to simulate an indicative pilot budget and export a funding memo.',
              })}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span className="status-cell status-ok tabular">
              <CheckSquare size={14} aria-hidden="true" />
              {chosenProjects.length} · {budgetMinSum.toFixed(1)}–{budgetMaxSum.toFixed(1)} M MAD
            </span>
            <button type="button" className="btn-primary" onClick={exportPortfolio} disabled={chosenProjects.length === 0}>
              <Download size={15} aria-hidden="true" />
              {t(lang, { fr: 'Exporter le plan (JSON)', ar: 'تصدير خطة المشاريع', en: 'Export plan (JSON)' })}
            </button>
          </div>
        </div>

        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Retenir', ar: 'اختيار', en: 'Select' })}</th>
                <th>{t(lang, { fr: 'Projet & ministère pilote', ar: 'المشروع والجهة المنسقة', en: 'Project & lead' })}</th>
                <th>{t(lang, { fr: 'Preuve data.gov.ma', ar: 'الدليل من data.gov.ma', en: 'data.gov.ma trigger' })}</th>
                <th>{t(lang, { fr: 'Indicateur cible', ar: 'مؤشر الأثر', en: 'Target KPI' })}</th>
                <th>{t(lang, { fr: 'Budget indicatif', ar: 'ميزانية تقديرية', en: 'Est. budget' })}</th>
                <th>{t(lang, { fr: 'Priorité', ar: 'الأولوية', en: 'Priority' })}</th>
              </tr>
            </thead>
            <tbody>
              {visibleProjects.map((proj) => {
                const checked = selectedProjects.includes(proj.id);
                return (
                  <tr key={proj.id} className={checked ? 'row-highlight' : ''}>
                    <td>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProject(proj.id)}
                        aria-label={t(lang, proj.title)}
                        style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
                      />
                    </td>
                    <td>
                      <strong>{t(lang, proj.title)}</strong>
                      <div className="rights-meta">{t(lang, proj.lead)} · {t(lang, proj.horizon)}</div>
                    </td>
                    <td>{t(lang, proj.trigger)}</td>
                    <td>{t(lang, proj.kpi)}</td>
                    <td className="tabular" style={{ whiteSpace: 'nowrap' }}>
                      <strong>{proj.budgetMinMd}–{proj.budgetMaxMd} M MAD</strong>
                    </td>
                    <td>
                      <span className={`status-cell ${proj.priority === 'critical' ? 'status-alert' : proj.priority === 'high' ? 'status-warn' : 'status-miss'}`}>
                        {proj.priority === 'critical'
                          ? t(lang, { fr: 'Urgente', ar: 'مستعجلة', en: 'Critical' })
                          : proj.priority === 'high'
                          ? t(lang, { fr: 'Élevée', ar: 'مرتفعة', en: 'High' })
                          : t(lang, { fr: 'Structurante', ar: 'مهيكلة', en: 'Medium' })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="caveat-note warn">
          {t(lang, {
            fr: 'Avertissement : les montants en M MAD sont des ordres de grandeur indicatifs pour l’aide à la décision (à valider par étude de faisabilité et marchés publics). Les constats territoriaux et ratios sont 100 % calculés depuis data.gov.ma.',
            ar: 'تنبيه شفافية: المبالغ بالمليون درهم هي تقديرات أولية للمساعدة على التخطيط (تُدقق بدراسة جدوى). أما جميع المؤشرات والنسب الترابية فمحسوبة 100% من ملفات data.gov.ma.',
            en: 'Transparency note: MAD budgets are indicative planning ranges (subject to feasibility review). All gaps and ratios are 100% computed from official data.gov.ma files.',
          })}
        </p>
      </div>

      {/* 3 Executive Charts */}
      <div className="charts-grid">
        <div className="panel">
          <h2 className="section-title">
            {t(lang, {
              fr: 'Cible légale 7 % vs postes unifiés visibles (2018-2025)',
              ar: 'هدف 7% القانوني مقابل المناصب الموحدة المعلنة',
              en: 'Statutory 7% target vs visible unified seats',
            })}
          </h2>
          <p className="rights-meta" style={{ marginBottom: '0.65rem' }}>
            {t(lang, {
              fr: 'Écart apparent : 11\u00A0893 postes non ventilés dans les fichiers ouverts (partiellement couverts par concours ordinaires non balisés).',
              ar: 'الفجوة المرئية: \u206611\u00A0893\u2069 منصبًا غير مفصلة في البيانات المفتوحة (تُغطى جزئيًا عبر المباريات العادية).',
              en: 'Visible gap: 11,893 seats not itemized in open data (partly covered via unlabeled ordinary exams).',
            })}
          </p>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={quotaChartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--ink)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="quotaTarget7Pct" name={t(lang, { fr: 'Cible 7 %', ar: 'هدف 7%', en: '7% Target' })} fill="#be123c" radius={[3, 3, 0, 0]} />
                <Bar dataKey="reservedPosts" name={t(lang, { fr: 'Unifiés publiés', ar: 'المعلنة الموحدة', en: 'Published unified' })} fill="#0e5a6d" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <h2 className="section-title">
            {t(lang, {
              fr: 'Secteurs CNSS 2022 prioritaires (milliers de salariés)',
              ar: 'قطاعات CNSS 2022 ذات الأولوية (بآلاف الأجراء)',
              en: 'Top CNSS 2022 hiring sectors (thousands of workers)',
            })}
          </h2>
          <p className="rights-meta" style={{ marginBottom: '0.65rem' }}>
            {t(lang, {
              fr: 'Services (848k) et Commerce (582k) concentrent 37 % de l’emploi formel et les plus forts potentiels d’aménagement à faible coût.',
              ar: 'الخدمات (848 ألف) والتجارة (582 ألف) تمثلان 37% من الأجراء وأعلى فرص التكييف منخفض الكلفة.',
              en: 'Services (848k) and Commerce (582k) represent 37% of formal workers with strong low-cost adaptation potential.',
            })}
          </p>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectorsChartData} layout="vertical" margin={{ top: 4, right: 18, left: 6, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} />
                <YAxis type="category" dataKey="sector" width={120} interval={0} tick={{ fontSize: 12, fill: 'var(--ink)' }} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                  formatter={(v: number) => [
                    t(lang, { fr: `${v}k salariés`, ar: `\u2066${v}k\u2069 أجير`, en: `${v}k employees` }),
                    'CNSS 2022',
                  ]}
                />
                <Bar dataKey="employeesK" fill="#0e5a6d" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 12-Region Full Infrastructure Priority Matrix + MJCC Stacked Chart */}
      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <h2 className="section-title">
          {t(lang, {
            fr: 'Matrice de priorité des 12 régions (infrastructure réelle data.gov.ma)',
            ar: 'مصفوفة الأولويات للجهات الـ12 (البنيات الفعلية من data.gov.ma)',
            en: '12-region priority matrix (actual data.gov.ma infrastructure)',
          })}
        </h2>
        <p className="rights-meta" style={{ marginBottom: '0.75rem' }}>
          {t(lang, {
            fr: 'Score d’urgence /100 = 50 % pression salariés/COAPH + 30 % part de MJCC inactives + 20 % angles morts OFPPT/associations (export 05/2022). Cliquez une ligne pour filtrer.',
            ar: 'مؤشر الأولوية /100 = 50% ضغط الأجراء/COAPH + 30% نسبة دور الشباب المتوقفة + 20% فراغ بيانات OFPPT والجمعيات. انقر على جهة للتصفية.',
            en: 'Urgency score /100 = 50% employees/COAPH load + 30% inactive youth centers share + 20% OFPPT/association data blind spots. Click any row to filter.',
          })}
        </p>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</th>
                <th>{t(lang, { fr: 'Urgence', ar: 'الأولوية', en: 'Urgency' })}</th>
                <th>COAPH</th>
                <th>{t(lang, { fr: 'Sal./COAPH', ar: 'أجير/COAPH', en: 'Emp./COAPH' })}</th>
                <th>MJCC ({t(lang, { fr: 'arrêtées', ar: 'متوقفة', en: 'off' })})</th>
                <th>{t(lang, { fr: 'Hôp.', ar: 'مستشفى', en: 'Hosp.' })}</th>
                <th>BTS</th>
                <th>OFPPT*</th>
                <th>ANAPEC*</th>
                <th>Assoc.*</th>
              </tr>
            </thead>
            <tbody>
              {regionMatrix.map((r) => (
                <tr
                  key={r.code}
                  className={selectedRegion === r.code ? 'row-highlight' : r.urgency >= 60 ? 'row-alert' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedRegion(r.code === selectedRegion ? 'ALL' : r.code)}
                >
                  <td><strong>{lang === 'ar' ? r.nameAr : r.nameFr}</strong></td>
                  <td className="tabular"><strong>{r.urgency}/100</strong></td>
                  <td className="tabular">{r.coaphCount}</td>
                  <td className="tabular">{(r.employeesPerCoaph ?? 0).toLocaleString('fr-FR')}</td>
                  <td className="tabular">{r.mjcc} ({r.mjccOff})</td>
                  <td className="tabular">{r.hospitals}</td>
                  <td className="tabular">{r.bts}</td>
                  <td className="tabular">{r.ofppt}</td>
                  <td className="tabular">{r.anapec}</td>
                  <td className="tabular">{r.assoc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="chart-box" style={{ height: 240, marginTop: '1.25rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mjccChartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="code" tick={{ fontSize: 12, fill: 'var(--ink)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="active" stackId="a" name={t(lang, { fr: 'MJCC actives', ar: 'دور شباب نشطة', en: 'Active MJCC' })} fill="#0e5a6d" />
              <Bar dataKey="inactive" stackId="a" name={t(lang, { fr: 'Arrêtées / travaux / non ouvertes', ar: 'متوقفة / قيد الإصلاح', en: 'Inactive / renovation' })} fill="#be123c" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="rights-meta" style={{ marginTop: '0.5rem' }}>
          {t(lang, {
            fr: '*OFPPT, ANAPEC et Associations PSH proviennent du Géoportail maps.service-public.ma (05/2022) : une valeur 0 signale un besoin de mise à jour Open Data, pas nécessairement une absence physique.',
            ar: '*معطيات OFPPT وANAPEC والجمعيات من بوابة maps.service-public.ma (05/2022): القيمة 0 تعني حاجة لتحديث البيانات المفتوحة وليس بالضرورة غيابًا فعليًا.',
            en: '*OFPPT, ANAPEC & Associations come from maps.service-public.ma (05/2022): a zero signals an open-data update need rather than confirmed physical absence.',
          })}
        </p>
      </div>

      {/* Drâa-Tafilalet Zoom + Live Anonymized Signals */}
      <div className="charts-grid">
        <div className="panel">
          <h2 className="section-title">
            {t(lang, { fr: 'Zoom pilote : 5 provinces de Drâa-Tafilalet', ar: 'تركيز: أقاليم درعة-تافيلالت الـ5', en: 'Pilot focus: 5 provinces of Draa-Tafilalet' })}
          </h2>
          <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' })}</th>
                  <th>COAPH</th>
                  <th>MJCC</th>
                  <th>{t(lang, { fr: 'Hôp.', ar: 'مستشفى', en: 'Hosp.' })}</th>
                  <th>BTS</th>
                </tr>
              </thead>
              <tbody>
                {qadirinSummary.draaProvinces.map((pr) => (
                  <tr key={pr.province} className={pr.isWhiteZone ? 'row-alert' : ''}>
                    <td><strong>{lang === 'ar' ? pr.provinceAr : pr.province}</strong></td>
                    <td className="tabular"><strong>{pr.coaph}</strong></td>
                    <td className="tabular">{pr.mjccActive}/{pr.mjcc}</td>
                    <td className="tabular">{pr.hospitals}</td>
                    <td className="tabular">{pr.bts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <h2 className="section-title">
            {t(lang, { fr: 'Signaux citoyens anonymisés (Loi 09-08)', ar: 'إشارات ميدانية مجهولة (قانون 09-08)', en: 'Anonymized live citizen signals (Law 09-08)' })}
          </h2>
          <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Obstacle / besoin agrégé', ar: 'العائق / الحاجة المجمّعة', en: 'Aggregated barrier / need' })}</th>
                  <th>{t(lang, { fr: 'Nombre', ar: 'العدد', en: 'Count' })}</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>{t(lang, { fr: 'Lieux signalés sans sanitaires PMR', ar: 'بدون مرافق صحية مهيأة', en: 'Without accessible restroom' })}</td><td className="tabular"><strong>{sanitaryMissing}</strong></td></tr>
                <tr><td>{t(lang, { fr: 'Lieux signalés sans accueil écrit / LSM', ar: 'بدون كتابة / لغة الإشارة', en: 'Without written / sign language' })}</td><td className="tabular"><strong>{lsmMissing}</strong></td></tr>
                <tr><td>{t(lang, { fr: 'Lieux signalés avec marche à l’entrée', ar: 'بدرج عند المدخل', en: 'With entrance steps' })}</td><td className="tabular"><strong>{rampMissing}</strong></td></tr>
                <tr><td>{t(lang, { fr: 'Passeports émis (anonymes)', ar: 'جوازات مسجّلة (مجهولة)', en: 'Active passports (anonymized)' })}</td><td className="tabular"><strong>{passports.length}</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DeciderPolicyBrief
        lang={lang}
        verifiedReports={verifiedCount}
        declaredReports={declaredCount}
        rampMissing={rampMissing}
        sanitaryMissing={sanitaryMissing}
        lsmMissing={lsmMissing}
        passportsCount={passports.length}
      />

      <ObservatoryView
        lang={lang}
        regionalStats={regionalStats}
        concours={concours}
        cnssPrestations={cnssPrestations}
        metadata={metadata}
        onSpeak={onSpeak}
      />
    </section>
  );
}

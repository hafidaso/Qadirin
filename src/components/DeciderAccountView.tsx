import { useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { allStructures, qadirinSummary } from '../data/qadirinData';
import type { Lang } from '../types';
import { UI, t } from '../i18n';
import { CENSUS_REPORT, regionGaps } from '../utils/coverage';
import MinistryDashboard from './MinistryDashboard';
import MinistryMap3D from './MinistryMap3D';

interface MinisterialProject {
  id: string;
  title: { fr: string; ar: string; en: string };
  lead: { fr: string; ar: string; en: string };
  trigger: { fr: string; ar: string; en: string };
  action: { fr: string; ar: string; en: string };
  budgetMinMd: number; // Million MAD (indicative pilot)
  budgetMaxMd: number;
  horizon: { fr: string; ar: string; en: string };
}

// In order of priority: the first one is the page's recommendation.
const MINISTERIAL_PROJECTS: MinisterialProject[] = [
  {
    id: 'proj-tta-coaph',
    title: {
      fr: 'Plan d’urgence Tanger-Tétouan : COAPH + réhabilitation MJCC',
      ar: 'مخطط استعجالي لطنجة-تطوان: تعزيز COAPH وتأهيل دور الشباب',
      en: 'Tangier-Tetouan surge: expand COAPH & rehab youth centers',
    },
    lead: { fr: 'MSISF · MJCC · Région TTA', ar: 'التضامن · الشباب · جهة طنجة-تطوان', en: 'MSISF · MJCC · Region TTA' },
    trigger: {
      fr: '6 provinces sur 8 sans COAPH ; 2 COAPH pour environ 197\u00A0000 personnes à mobilité réduite + 25/92 MJCC signalées arrêtées/non ouvertes (27 %).',
      ar: '6 أقاليم من 8 بلا مركز COAPH؛ مركزان فقط لحوالي \u2066197\u00A0000\u2069 شخص من ذوي الاحتياجات الخاصة + \u206625/92\u2069 دار شباب متوقفة أو غير مفتوحة (\u206627%\u2069).',
      en: '6 of 8 provinces have no COAPH; only 2 COAPH for about 197,000 people with disabilities + 25/92 MJCC flagged inactive (27%).',
    },
    action: {
      fr: 'Première étape : ouvrir 3 nouveaux points COAPH (Tanger, Al Hoceïma, Chefchaouen) et intégrer la norme Loi 10-03 aux 25 MJCC en travaux.',
      ar: 'المرحلة الأولى: فتح 3 نقط COAPH جديدة (طنجة، الحسيمة، شفشاون) ودمج معايير القانون 10-03 في تأهيل دور الشباب الـ25.',
      en: 'First step: open 3 new COAPH desks (Tangier, Al Hoceima, Chefchaouen) and enforce Law 10-03 on the 25 MJCC upgrades.',
    },
    budgetMinMd: 4.5,
    budgetMaxMd: 9.0,
    horizon: { fr: '6 à 18 mois', ar: '6 إلى 18 شهرًا', en: '6–18 months' },
  },
  {
    id: 'proj-midelt-mobile',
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
    budgetMinMd: 0.6,
    budgetMaxMd: 1.2,
    horizon: { fr: '3 à 6 mois', ar: '3 إلى 6 أشهر', en: '3–6 months' },
  },
  {
    id: 'proj-no-diploma',
    title: {
      fr: 'Filières sans diplôme : Services, Commerce & Numérique accessible',
      ar: 'مسارات إدماج بدون شهادة في الخدمات والتجارة والرقمنة',
      en: 'No-degree job tracks: Services, Retail & accessible digital',
    },
    lead: { fr: 'MIEPEEC · OFPPT · ANAPEC · Patronat', ar: 'التشغيل · OFPPT · أنابيك · المقاولات', en: 'MIEPEEC · OFPPT · ANAPEC' },
    trigger: {
      fr: '67,7 % des PMR sans niveau scolaire (RGPH 2024) et 0 % de concours réservés sans diplôme (data.gov.ma).',
      ar: '67.7% بدون مستوى دراسي (إحصاء 2024) و0% مباريات عمومية مخصصة بدون شهادة.',
      en: '67.7% have no formal schooling (Census 2024) and 0% of reserved public exams accept no degree.',
    },
    action: {
      fr: 'Créer des modules courts (3 mois) axés métiers écrits/back-office/commerce dans les secteurs Services (848k salariés) et Commerce (582k).',
      ar: 'إحداث تكوينات قصيرة (3 أشهر) في الخدمات (848 ألف أجير) والتجارة (582 ألف) مع تهيئة مقرات العمل.',
      en: 'Launch 3-month practical tracks targeting Services (848k workers) and Commerce (582k workers).',
    },
    budgetMinMd: 3.0,
    budgetMaxMd: 6.5,
    horizon: { fr: '6 à 12 mois', ar: '6 إلى 12 شهرًا', en: '6–12 months' },
  },
  {
    id: 'proj-quota-open',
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
      fr: 'Ajouter une colonne obligatoire « postes réservés PMR » et « pourvus » dans tous les exports Open Data des ministères et établissements.',
      ar: 'إضافة عمود إلزامي لعدد المناصب المخصصة والمشغولة فعليًا في جميع ملفات data.gov.ma.',
      en: 'Add mandatory "reserved seats" and "seats filled" columns to all ministry and agency open-data exports.',
    },
    budgetMinMd: 0.3,
    budgetMaxMd: 0.8,
    horizon: { fr: '2 à 4 mois', ar: '2 إلى 4 أشهر', en: '2–4 months' },
  },
  {
    id: 'proj-retrofit-1003',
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
    budgetMinMd: 5.0,
    budgetMaxMd: 12.0,
    horizon: { fr: '6 à 18 mois', ar: '6 إلى 18 شهرًا', en: '6–18 months' },
  },
  {
    id: 'proj-gps-refresh',
    title: {
      fr: 'Mise à jour GPS nationale des OFPPT, COAPH & associations',
      ar: 'تحديث الإحداثيات الجغرافية لمراكز OFPPT وCOAPH والجمعيات',
      en: 'National GPS refresh for OFPPT, COAPH & associations',
    },
    lead: { fr: 'MTNRA · MSISF · OFPPT', ar: 'الانتقال الرقمي · التضامن · OFPPT', en: 'MTNRA · MSISF · OFPPT' },
    trigger: {
      fr: 'DRT et BMK affichent 0 association PMR géolocalisée dans l’export 05/2022 (angle mort Open Data).',
      ar: 'تُظهر بيانات 05/2022 فراغًا جغرافيًا (0 جمعية مرصودة) في درعة-تافيلالت وبني ملال-خنيفرة.',
      en: 'The 05/2022 geodata export lists 0 mapped disability associations in DRT and BMK (open data blind spot).',
    },
    action: {
      fr: 'Géolocaliser exactement les 80 COAPH, 687 MJCC, 184 hôpitaux et 50 BTS et republier sous licence ODbL.',
      ar: 'تزويد الـ80 COAPH و687 دار شباب و184 مستشفى و50 BTS بإحداثيات GPS دقيقة على data.gov.ma.',
      en: 'Add exact GPS coordinates for all 80 COAPH, 687 MJCC, 184 hospitals, and 50 BTS and republish under ODbL.',
    },
    budgetMinMd: 0.4,
    budgetMaxMd: 0.9,
    horizon: { fr: '3 mois', ar: '3 أشهر', en: '3 months' },
  },
];

const REGIONS = regionGaps();
const UNCOVERED = REGIONS.flatMap((r) => r.uncovered);
const CENTRES = allStructures.filter((s) => s.category === 'coaph').length;
const HOSTS = UNCOVERED.reduce((sum, p) => sum + p.hosts.length, 0);

interface DeciderAccountViewProps {
  lang: Lang;
  onSpeak: (text: string) => void;
  children?: ReactNode; // figures on registered people, for a real ministry account
}

export default function DeciderAccountView({ lang, onSpeak, children }: DeciderAccountViewProps) {
  const [tab, setTab] = useState<'map' | 'decide' | 'explore'>('map');
  const [regionCode, setRegionCode] = useState(REGIONS[0].code);
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const { rgph2024 } = qadirinSummary;
  const millions = number.format(parseFloat(rgph2024.totalPsh.replace(',', '.')));
  const [first, ...others] = MINISTERIAL_PROJECTS;
  const name = (place: { nameAr: string; nameFr: string }) => (lang === 'ar' ? place.nameAr : place.nameFr);
  const region = REGIONS.find((r) => r.code === regionCode) ?? REGIONS[0];
  const desks = region.uncovered.length;
  // Estimates, so rounded: hundreds per centre, thousands per region.
  const perCentre = (r: typeof region, centres = r.coaphCount) => number.format(Math.round(r.people / centres / 100) * 100);
  const people = (r: typeof region) => number.format(Math.round(r.people / 1000) * 1000);
  const worst = REGIONS[0];

  const heading = t(lang, { fr: 'Décider en 3 questions', ar: 'القرار في 3 أسئلة', en: 'Decide in 3 questions' });
  const decision = t(lang, {
    fr: `Ouvrir un point d’orientation COAPH dans les ${UNCOVERED.length} provinces qui n’en ont pas, en commençant par ${worst.nameFr}.`,
    ar: `فتح شباك توجيه COAPH في الأقاليم الـ${UNCOVERED.length} التي لا تتوفر عليه، بدءًا بجهة ${worst.nameAr}.`,
    en: `Open a COAPH orientation desk in the ${UNCOVERED.length} provinces that have none, starting with ${worst.nameFr}.`,
  });
  const why = t(lang, {
    fr: `${worst.uncovered.length} de ces provinces sont dans cette région. Des maisons de jeunes ouvertes peuvent accueillir le service, sans attendre un nouveau bâtiment.`,
    ar: `${worst.uncovered.length} من هذه الأقاليم توجد في هذه الجهة. ويمكن لدور الشباب المفتوحة أن تستضيف الخدمة دون انتظار بناية جديدة.`,
    en: `${worst.uncovered.length} of these provinces are in this region. Open youth centres can host the service without waiting for a new building.`,
  });
  const figures = [
    { value: number.format(UNCOVERED.length), label: t(lang, { fr: 'provinces sans centre COAPH', ar: 'أقاليم بلا مركز COAPH', en: 'provinces without a COAPH centre' }) },
    { value: number.format(CENTRES), label: t(lang, { fr: 'centres COAPH au Maroc', ar: 'مركز COAPH في المغرب', en: 'COAPH centres in Morocco' }) },
    { value: number.format(HOSTS), label: t(lang, { fr: 'maisons de jeunes ouvertes dans ces provinces', ar: 'دار شباب مفتوحة في هذه الأقاليم', en: 'open youth centres in these provinces' }) },
  ];
  const howMany = t(lang, {
    fr: `${millions} million de personnes à mobilité réduite vivent au Maroc.`,
    ar: `يعيش في المغرب ${millions} مليون شخص من ذوي الاحتياجات الخاصة.`,
    en: `${millions} million people with disabilities live in Morocco.`,
  });
  const budget = (p: MinisterialProject) =>
    t(lang, {
      fr: `${number.format(p.budgetMinMd)} à ${number.format(p.budgetMaxMd)} millions de DH`,
      ar: `من ${number.format(p.budgetMinMd)} إلى ${number.format(p.budgetMaxMd)} مليون درهم`,
      en: `${number.format(p.budgetMinMd)} to ${number.format(p.budgetMaxMd)} million MAD`,
    });

  const exploreTitle = t(lang, { fr: 'Explorer les données', ar: 'استكشاف البيانات', en: 'Explore the data' });
  const tabs = (
    <div className="seg-group-light dash-tabs" role="group" aria-label={t(lang, { fr: 'Affichage', ar: 'طريقة العرض', en: 'View' })}>
      <button type="button" className="seg-btn" aria-pressed={tab === 'map'} onClick={() => setTab('map')}>{t(lang, { fr: 'Carte 3D', ar: 'الخريطة 3D', en: '3D map' })}</button>
      <button type="button" className="seg-btn" aria-pressed={tab === 'decide'} onClick={() => setTab('decide')}>{heading}</button>
      <button type="button" className="seg-btn" aria-pressed={tab === 'explore'} onClick={() => setTab('explore')}>{exploreTitle}</button>
    </div>
  );

  if (tab === 'map') {
    return (
      <section aria-labelledby="dec-heading">
        <div className="view-head model-head">
          <h1 id="dec-heading">{t(lang, { fr: 'Où ouvrir le prochain point d’accueil ?', ar: 'أين نفتح الشباك القادم؟', en: 'Where should the next desk open?' })}</h1>
          {tabs}
        </div>
        <MinistryMap3D lang={lang} />
      </section>
    );
  }

  if (tab === 'explore') {
    return (
      <section aria-labelledby="dec-heading">
        <div className="view-head"><h1 id="dec-heading">{exploreTitle}</h1></div>
        {tabs}
        <MinistryDashboard lang={lang} />
      </section>
    );
  }

  return (
    <section aria-labelledby="dec-heading">
      <div className="view-head">
        <h1 id="dec-heading">{heading}</h1>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}\n${decision} ${why} ${howMany}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>
      {tabs}

      <section className="panel decision decision-main" aria-labelledby="dec-main">
        <h2 id="dec-main">{t(lang, { fr: 'Décision proposée', ar: 'القرار المقترح', en: 'Proposed decision' })}</h2>
        <p className="decision-answer">{decision}</p>
        <p>{why}</p>
        <dl className="decision-figures">
          {figures.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
        </dl>
        <p className="rights-meta">{t(lang, {
          fr: 'Méthode : nous avons croisé deux fichiers de data.gov.ma, les centres COAPH (2024) et les maisons de jeunes (2024). Un centre ouvert après 2024 n’y figure pas.',
          ar: 'الطريقة: قارنّا ملفين من data.gov.ma: مراكز COAPH (2024) ودور الشباب (2024). أي مركز فُتح بعد 2024 لا يظهر هنا.',
          en: 'Method: we crossed two data.gov.ma files, COAPH centres (2024) and youth centres (2024). A centre opened after 2024 does not appear here.',
        })} <a href="#/sources">{t(lang, { fr: 'Nos sources', ar: 'مصادرنا', en: 'Our sources' })}</a></p>
      </section>

      <section className="panel decision" aria-labelledby="q-where">
        <h2 id="q-where">{t(lang, { fr: '1. Où sont les manques ?', ar: '1. أين النقص؟', en: '1. Where are the gaps?' })}</h2>
        <p>{t(lang, {
          fr: 'Personnes à mobilité réduite pour un centre COAPH (estimation). Plus la barre est longue, plus le manque est grand. Choisissez une région pour voir ses provinces.',
          ar: 'عدد الأشخاص من ذوي الاحتياجات الخاصة لكل مركز COAPH (تقدير). كلما طال الشريط، زاد النقص. اختر جهة لترى أقاليمها.',
          en: 'People with disabilities per COAPH centre (estimate). The longer the bar, the bigger the gap. Choose a region to see its provinces.',
        })}</p>
        <div className="region-bars" role="group" aria-label={t(lang, { fr: 'Régions', ar: 'الجهات', en: 'Regions' })}>
          {REGIONS.map((r) => (
            <button key={r.code} type="button" aria-pressed={r.code === region.code} onClick={() => setRegionCode(r.code)}>
              <span className="region-name">{name(r)}</span>
              <span className="region-track" aria-hidden="true"><span style={{ inlineSize: `${(r.peoplePerCentre / worst.peoplePerCentre) * 100}%` }} /></span>
              <span className="region-value tabular">{perCentre(r)}</span>
              <span className="region-gap">{r.uncovered.length > 0 && t(lang, {
                fr: `Sans centre : ${r.uncovered.length}`,
                ar: `أقاليم بلا مركز: ${r.uncovered.length}`,
                en: `No centre: ${r.uncovered.length}`,
              })}</span>
            </button>
          ))}
        </div>

        <div className="region-detail" aria-live="polite">
          <h3>{name(region)}</h3>
          {desks > 0 ? (
            <>
              <p>{t(lang, {
                fr: `Environ ${people(region)} personnes à mobilité réduite. Centres COAPH : ${region.coaphCount} aujourd’hui, ${region.coaphCount + desks} avec un point dans chaque province. Personnes par centre : ${perCentre(region)} aujourd’hui, ${perCentre(region, region.coaphCount + desks)} après.`,
                ar: `حوالي ${people(region)} شخص من ذوي الاحتياجات الخاصة. عدد المراكز: ${region.coaphCount} اليوم، و${region.coaphCount + desks} بعد فتح شباك في كل إقليم. عدد الأشخاص لكل مركز: ${perCentre(region)} اليوم، و${perCentre(region, region.coaphCount + desks)} بعد ذلك.`,
                en: `About ${people(region)} people with disabilities. COAPH centres: ${region.coaphCount} today, ${region.coaphCount + desks} with a desk in every province. People per centre: ${perCentre(region)} today, ${perCentre(region, region.coaphCount + desks)} after.`,
              })}</p>
              <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Provinces sans centre', ar: 'أقاليم بلا مركز', en: 'Provinces without a centre' })}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t(lang, { fr: 'Province sans centre', ar: 'إقليم بلا مركز', en: 'Province without a centre' })}</th>
                      <th>{t(lang, { fr: 'Maisons de jeunes ouvertes', ar: 'دور شباب مفتوحة', en: 'Open youth centres' })}</th>
                      <th>{t(lang, { fr: 'Fermées ou en travaux', ar: 'مغلقة أو متوقفة', en: 'Closed or in works' })}</th>
                      <th>{t(lang, { fr: 'Exemples de lieux d’accueil', ar: 'أمثلة لأماكن الاستقبال', en: 'Examples of host places' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {region.uncovered.map((p) => (
                      <tr key={p.nameAr}>
                        <th scope="row">{name(p)}</th>
                        <td className="tabular">{p.hosts.length}</td>
                        <td className="tabular">{p.closed}</td>
                        <td><bdi>{p.hosts.slice(0, 2).map((h) => (lang === 'ar' ? h.nameAr : h.nameFr.replace(/ \([^()]*\)$/, ''))).join(lang === 'ar' ? '، ' : ', ')}</bdi></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="rights-meta">{t(lang, {
                fr: 'L’accessibilité de ces lieux n’est pas dans les données : une visite est nécessaire avant de choisir.',
                ar: 'لا تتضمن البيانات معلومات عن ولوجية هذه الأماكن: يجب زيارتها قبل الاختيار.',
                en: 'The data does not say whether these places are accessible: visit them before choosing.',
              })}</p>
            </>
          ) : (
            <p>{t(lang, {
              fr: `Aucune province sans centre dans les fichiers. Avec ${region.coaphCount} centres et environ ${perCentre(region)} personnes par centre, la question est de renforcer les centres existants.`,
              ar: `لا يظهر في الملفات أي إقليم بلا مركز. عدد المراكز ${region.coaphCount}، ولكل مركز حوالي ${perCentre(region)} شخص. السؤال هنا هو تقوية المراكز الموجودة.`,
              en: `The files show no province without a centre. With ${region.coaphCount} centres and about ${perCentre(region)} people per centre, the question is how to strengthen existing centres.`,
            })}</p>
          )}
        </div>
        <p className="rights-meta">{t(lang, {
          fr: 'Sources : COAPH et maisons de jeunes (data.gov.ma, 2024), recensement 2024 (HCP). Estimation : population de la région × taux de mobilité réduite de la région.',
          ar: 'المصادر: مراكز COAPH ودور الشباب (data.gov.ma، 2024) وإحصاء 2024 (المندوبية السامية للتخطيط). طريقة التقدير: سكان الجهة × نسبة ذوي الاحتياجات الخاصة في الجهة.',
          en: 'Sources: COAPH and youth centres (data.gov.ma, 2024), 2024 census (HCP). Estimate: population of the region × disability rate of the region.',
        })}</p>
      </section>

      <section className="panel decision" aria-labelledby="q-many">
        <h2 id="q-many">{t(lang, { fr: '2. Combien de personnes ?', ar: '2. كم شخصًا؟', en: '2. How many people?' })}</h2>
        <p className="decision-answer">{howMany}</p>
        <ul>
          <li>{t(lang, { fr: `${number.format(rgph2024.employedPct)} % ont un emploi.`, ar: `${number.format(rgph2024.employedPct)}% لديهم عمل.`, en: `${number.format(rgph2024.employedPct)}% have a job.` })}</li>
          <li>{t(lang, { fr: `${number.format(rgph2024.noSchoolPct)} % n’ont aucun niveau scolaire.`, ar: `${number.format(rgph2024.noSchoolPct)}% بدون أي مستوى دراسي.`, en: `${number.format(rgph2024.noSchoolPct)}% have no schooling.` })}</li>
        </ul>
        <details>
          <summary>{t(lang, { fr: 'Voir les 12 régions', ar: 'عرض الجهات الـ12', en: 'See the 12 regions' })}</summary>
          <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Les 12 régions', ar: 'الجهات الـ12', en: 'The 12 regions' })}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</th>
                  <th>{t(lang, { fr: 'Personnes (estimation)', ar: 'عدد الأشخاص (تقدير)', en: 'People (estimate)' })}</th>
                  <th>{t(lang, { fr: 'Part des habitants', ar: 'النسبة من السكان', en: 'Share of residents' })}</th>
                </tr>
              </thead>
              <tbody>
                {[...REGIONS].sort((x, y) => y.people - x.people).map((r) => (
                  <tr key={r.code}>
                    <th scope="row">{name(r)}</th>
                    <td className="tabular">{people(r)}</td>
                    <td className="tabular">{number.format(r.prevalence)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <p className="rights-meta">{t(lang, {
          fr: 'Source : recensement 2024. Les taux par région sont officiels ; le nombre de personnes par région est notre calcul.',
          ar: 'المصدر: إحصاء 2024. النسب حسب الجهة رسمية، أما عدد الأشخاص حسب الجهة فهو من حسابنا.',
          en: 'Source: 2024 census. Rates by region are official; the number of people by region is our calculation.',
        })} <a href={CENSUS_REPORT} target="_blank" rel="noreferrer">{t(lang, { fr: 'Rapport du HCP', ar: 'تقرير المندوبية السامية للتخطيط', en: 'HCP report' })}<span className="sr-only"> {t(lang, { fr: '(nouvel onglet)', ar: '(نافذة جديدة)', en: '(new tab)' })}</span></a></p>
        {children}
      </section>

      <section className="panel decision" aria-labelledby="q-first">
        <h2 id="q-first">{t(lang, { fr: '3. Quel est le premier projet ?', ar: '3. ما المشروع الأول؟', en: '3. What is the first project?' })}</h2>
        <p className="decision-answer">{t(lang, first.title)}</p>
        <dl className="decision-facts">
          <div><dt>{t(lang, { fr: 'Pourquoi', ar: 'لماذا', en: 'Why' })}</dt><dd>{t(lang, first.trigger)}</dd></div>
          <div><dt>{t(lang, { fr: 'Quoi', ar: 'ماذا', en: 'What' })}</dt><dd>{t(lang, first.action)}</dd></div>
          <div><dt>{t(lang, { fr: 'Durée', ar: 'المدة', en: 'Duration' })}</dt><dd>{t(lang, first.horizon)}</dd></div>
          <div><dt>{t(lang, { fr: 'Budget estimé', ar: 'الميزانية التقديرية', en: 'Estimated budget' })}</dt><dd>{budget(first)}</dd></div>
          <div><dt>{t(lang, { fr: 'Avec', ar: 'مع', en: 'With' })}</dt><dd>{t(lang, first.lead)}</dd></div>
        </dl>
        <details>
          <summary>{t(lang, { fr: `Voir les ${others.length} projets suivants`, ar: `المشاريع التالية (${others.length})`, en: `See the next ${others.length} projects` })}</summary>
          <ol start={2}>
            {others.map((p) => (
              <li key={p.id}>
                <strong>{t(lang, p.title)}</strong>
                <p>{t(lang, p.trigger)}</p>
                <p className="rights-meta">{t(lang, p.horizon)} · {budget(p)}</p>
              </li>
            ))}
          </ol>
        </details>
        <p className="rights-meta">{t(lang, {
          fr: 'L’ordre des projets et les budgets sont des propositions de l’équipe Qadirin, à confirmer par une étude.',
          ar: 'ترتيب المشاريع والميزانيات اقتراح من فريق قادرين، ويجب تأكيدهما بدراسة.',
          en: 'The project order and budgets are proposals by the Qadirin team, to be confirmed by a study.',
        })}</p>
      </section>
    </section>
  );
}

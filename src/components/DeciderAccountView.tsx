import type { ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { qadirinSummary, regionalStats } from '../data/qadirinData';
import type { Lang } from '../types';
import { UI, t } from '../i18n';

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
    id: 'proj-tta-coaph',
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
    budgetMinMd: 4.5,
    budgetMaxMd: 9.0,
    horizon: { fr: '6 à 18 mois', ar: '6 إلى 18 شهرًا', en: '6–18 months' },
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
      fr: '67,7 % des PSH sans niveau scolaire (RGPH 2024) et 0 % de concours réservés sans diplôme (data.gov.ma).',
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
      fr: 'Ajouter une colonne obligatoire « postes réservés PSH » et « pourvus » dans tous les exports Open Data des ministères et établissements.',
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
      fr: 'DRT et BMK affichent 0 association PSH géolocalisée dans l’export 05/2022 (angle mort Open Data).',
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

// Most employees per centre first.
const REGIONS = [...regionalStats.regions].sort((a, b) => (b.employeesPerCoaph ?? 0) - (a.employeesPerCoaph ?? 0));

interface DeciderAccountViewProps {
  lang: Lang;
  onSpeak: (text: string) => void;
  children?: ReactNode; // figures on registered people, for a real ministry account
}

export default function DeciderAccountView({ lang, onSpeak, children }: DeciderAccountViewProps) {
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const { rgph2024, draaProvinces } = qadirinSummary;
  const millions = number.format(parseFloat(rgph2024.totalPsh.replace(',', '.')));
  const [first, ...others] = MINISTERIAL_PROJECTS;
  const [busiest] = REGIONS;
  const uncovered = draaProvinces.filter((p) => p.coaph === 0).map((p) => (lang === 'ar' ? p.provinceAr : p.province)).join(', ');
  const busiestName = lang === 'ar' ? busiest.nameAr : busiest.nameFr;

  const heading = t(lang, { fr: 'Décider en 3 questions', ar: 'القرار في 3 أسئلة', en: 'Decide in 3 questions' });
  const where = t(lang, {
    fr: `${uncovered} n’a aucun centre COAPH. La région ${busiestName} n’en a que ${busiest.coaphCount}.`,
    ar: `لا يوجد أي مركز COAPH في ${uncovered}. وفي جهة ${busiestName} يوجد ${busiest.coaphCount === 2 ? 'مركزان' : busiest.coaphCount} فقط.`,
    en: `${uncovered} has no COAPH centre. The ${busiestName} region has only ${busiest.coaphCount}.`,
  });
  const howMany = t(lang, {
    fr: `${millions} million de personnes en situation de handicap vivent au Maroc.`,
    ar: `يعيش في المغرب ${millions} مليون شخص في وضعية إعاقة.`,
    en: `${millions} million people with disabilities live in Morocco.`,
  });
  const budget = (p: MinisterialProject) =>
    t(lang, {
      fr: `${number.format(p.budgetMinMd)} à ${number.format(p.budgetMaxMd)} millions de DH`,
      ar: `من ${number.format(p.budgetMinMd)} إلى ${number.format(p.budgetMaxMd)} مليون درهم`,
      en: `${number.format(p.budgetMinMd)} to ${number.format(p.budgetMaxMd)} million MAD`,
    });

  return (
    <section aria-labelledby="dec-heading">
      <div className="view-head">
        <h1 id="dec-heading">{heading}</h1>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}. ${where} ${howMany} ${t(lang, first.title)}. ${t(lang, first.action)}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <section className="panel decision" aria-labelledby="q-where">
        <h2 id="q-where">{t(lang, { fr: '1. Où sont les manques ?', ar: '1. أين النقص؟', en: '1. Where are the gaps?' })}</h2>
        <p className="decision-answer">{where}</p>
        <p>{t(lang, {
          fr: `Dans la région ${busiestName}, il y a un centre pour ${number.format(busiest.employeesPerCoaph ?? 0)} salariés déclarés à la CNSS.`,
          ar: `في جهة ${busiestName} يوجد مركز واحد لكل ${number.format(busiest.employeesPerCoaph ?? 0)} أجير مصرّح به لدى الضمان الاجتماعي.`,
          en: `In the ${busiestName} region, there is one centre for every ${number.format(busiest.employeesPerCoaph ?? 0)} employees registered with the CNSS.`,
        })}</p>
        <details>
          <summary>{t(lang, { fr: 'Comparer les 12 régions', ar: 'مقارنة الجهات الـ12', en: 'Compare the 12 regions' })}</summary>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</th>
                <th>{t(lang, { fr: 'Centres', ar: 'المراكز', en: 'Centres' })}</th>
                <th>{t(lang, { fr: 'Salariés par centre', ar: 'الأجراء لكل مركز', en: 'Employees per centre' })}</th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((r) => (
                <tr key={r.code}>
                  <th scope="row">{lang === 'ar' ? r.nameAr : r.nameFr}</th>
                  <td className="tabular">{r.coaphCount}</td>
                  <td className="tabular">{number.format(r.employeesPerCoaph ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="rights-meta">{t(lang, {
          fr: 'Sources : liste des COAPH (2024) et CNSS (2022). Le détail par province n’a été vérifié que pour Drâa-Tafilalet. Le nombre de salariés sert à comparer les régions, il ne compte pas les personnes en situation de handicap.',
          ar: 'المصادر: لائحة مراكز COAPH (2024) والضمان الاجتماعي (2022). تحققنا من الأقاليم في درعة-تافيلالت فقط. عدد الأجراء للمقارنة بين الجهات، ولا يمثل عدد الأشخاص في وضعية إعاقة.',
          en: 'Sources: COAPH list (2024) and CNSS (2022). Provinces were checked only in Drâa-Tafilalet. Employee numbers help compare regions; they do not count people with disabilities.',
        })}</p>
      </section>

      <section className="panel decision" aria-labelledby="q-many">
        <h2 id="q-many">{t(lang, { fr: '2. Combien de personnes ?', ar: '2. كم شخصًا؟', en: '2. How many people?' })}</h2>
        <p className="decision-answer">{howMany}</p>
        <ul>
          <li>{t(lang, { fr: `${number.format(rgph2024.employedPct)} % ont un emploi.`, ar: `${number.format(rgph2024.employedPct)}% لديهم عمل.`, en: `${number.format(rgph2024.employedPct)}% have a job.` })}</li>
          <li>{t(lang, { fr: `${number.format(rgph2024.noSchoolPct)} % n’ont aucun niveau scolaire.`, ar: `${number.format(rgph2024.noSchoolPct)}% بدون أي مستوى دراسي.`, en: `${number.format(rgph2024.noSchoolPct)}% have no schooling.` })}</li>
        </ul>
        <p className="rights-meta">{t(lang, {
          fr: 'Source : recensement 2024 (RGPH), chiffres nationaux. Nous n’avons pas encore ce nombre par région.',
          ar: 'المصدر: إحصاء 2024، أرقام وطنية. لا نتوفر بعد على هذا العدد حسب الجهات.',
          en: 'Source: 2024 census (RGPH), national figures. We do not have this number by region yet.',
        })}</p>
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

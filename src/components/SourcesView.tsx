import { ExternalLink } from 'lucide-react';
import { allStructures, metadata, qadirinSummary } from '../data/qadirinData';
import { t, type TrText } from '../i18n';
import type { Lang } from '../types';
import { CENSUS_REPORT } from '../utils/coverage';

const PUBLISHERS: Record<string, TrText> = {
  MSISF: { fr: 'Ministère de la Solidarité', ar: 'وزارة التضامن', en: 'Ministry of Solidarity' },
  MTNRA: { fr: 'Ministère de la Transition numérique', ar: 'وزارة الانتقال الرقمي', en: 'Ministry of Digital Transition' },
  CNSS: { fr: 'CNSS', ar: 'الصندوق الوطني للضمان الاجتماعي', en: 'CNSS (social security)' },
  MATNUHPV: { fr: 'Ministère de l’Aménagement du territoire', ar: 'وزارة إعداد التراب الوطني', en: 'Ministry of Territorial Planning' },
  MJCC: { fr: 'Ministère de la Jeunesse', ar: 'وزارة الشباب', en: 'Ministry of Youth' },
  'Ministère de la Santé': { fr: 'Ministère de la Santé', ar: 'وزارة الصحة', en: 'Ministry of Health' },
  MENPS: { fr: 'Ministère de l’Éducation nationale', ar: 'وزارة التربية الوطنية', en: 'Ministry of Education' },
};

const { counts } = metadata;
const exactPlaces = allStructures.filter((s) => s.coordQuality === 'gps_exact').length;

const USES: Record<string, TrText> = {
  coaph: {
    fr: `${counts.coaph} centres d’orientation et d’assistance (COAPH) sur la carte.`,
    ar: `${counts.coaph} مركزًا للتوجيه والمساعدة (COAPH) على الخريطة.`,
    en: `${counts.coaph} guidance and support centres (COAPH) on the map.`,
  },
  geoportail: {
    fr: `${exactPlaces} lieux sur la carte : emploi (ANAPEC), formation (OFPPT), Entraide nationale et associations.`,
    ar: `${exactPlaces} مكانًا على الخريطة: التشغيل (ANAPEC) والتكوين (OFPPT) والتعاون الوطني والجمعيات.`,
    en: `${exactPlaces} places on the map: jobs (ANAPEC), training (OFPPT), Entraide nationale and associations.`,
  },
  'concours-etat': {
    fr: `Les concours de l’État, dont ${counts.reservedConcoursPosts} postes réservés aux personnes en situation de handicap.`,
    ar: `مباريات الدولة، ومنها ${counts.reservedConcoursPosts} منصبًا مخصصًا للأشخاص في وضعية إعاقة.`,
    en: `State competitions, including ${counts.reservedConcoursPosts} posts reserved for people with disabilities.`,
  },
  'concours-ep': {
    fr: 'Les concours des établissements publics et des communes. Nous n’y avons trouvé aucun poste réservé.',
    ar: 'مباريات المؤسسات العمومية والجماعات. لم نجد فيها أي منصب مخصص.',
    en: 'Competitions of public bodies and municipalities. We found no reserved posts in them.',
  },
  idarati: {
    fr: `${counts.demarches} démarches expliquées dans « Droits, aides et démarches ».`,
    ar: `${counts.demarches} إجراءً مشروحًا في «الحقوق والمساعدات والإجراءات».`,
    en: `${counts.demarches} procedures explained in “Rights, support and procedures”.`,
  },
  cnss: {
    fr: 'Le nombre de salariés par région et par secteur, pour choisir les métiers à viser.',
    ar: 'عدد الأجراء حسب الجهة والقطاع، لاختيار المهن المستهدفة.',
    en: 'The number of employees by region and sector, to choose which jobs to target.',
  },
  'guide-access': {
    fr: 'Les règles d’accessibilité qui aident les entreprises à adapter un poste.',
    ar: 'قواعد الولوجيات التي تساعد الشركات على تهيئة منصب العمل.',
    en: 'The accessibility rules that help companies adapt a job.',
  },
  'mjcc-2024': {
    fr: `${qadirinSummary.mjccTotal} maisons de jeunes sur la carte.`,
    ar: `${qadirinSummary.mjccTotal} دارًا للشباب على الخريطة.`,
    en: `${qadirinSummary.mjccTotal} youth centres on the map.`,
  },
  'hopitaux-2025': {
    fr: `${qadirinSummary.hospitalsTotal} hôpitaux publics sur la carte.`,
    ar: `${qadirinSummary.hospitalsTotal} مستشفى عموميًا على الخريطة.`,
    en: `${qadirinSummary.hospitalsTotal} public hospitals on the map.`,
  },
  'bts-2026': {
    fr: `${qadirinSummary.btsTotal} établissements qui préparent au BTS sur la carte.`,
    ar: `${qadirinSummary.btsTotal} مؤسسة لتحضير شهادة BTS على الخريطة.`,
    en: `${qadirinSummary.btsTotal} schools offering the BTS diploma on the map.`,
  },
};

export default function SourcesView({ lang }: { lang: Lang }) {
  const datasets = [...metadata.datasets, ...qadirinSummary.newDatasets];
  const approximate = allStructures.length - exactPlaces;
  const month = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang, { year: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <section id="sources" className="landing-section">
      <p className="landing-lead">
        {t(lang, {
          fr: `Qadirin utilise ${datasets.length} fichiers publics de data.gov.ma. Voici d’où vient chaque information et ce que nous en faisons.`,
          ar: `تعتمد قادرين على ${datasets.length} ملفات عمومية من data.gov.ma. هنا تجد مصدر كل معلومة وكيف نستعملها.`,
          en: `Qadirin uses ${datasets.length} public files from data.gov.ma. Here is where each piece of information comes from and how we use it.`,
        })}
      </p>
      <ul className="source-list">
        {datasets.map((ds) => (
          <li key={ds.id}>
            <h2>{t(lang, PUBLISHERS[ds.org] ?? { fr: ds.org, ar: ds.org, en: ds.org })}</h2>
            <p>{USES[ds.id] && t(lang, USES[ds.id])}</p>
            <p className="rights-meta">
              {t(lang, { fr: 'Mis à jour :', ar: 'آخر تحديث:', en: 'Updated:' })} <time dateTime={ds.updated}>{month.format(new Date(`${ds.updated}-01`))}</time>
            </p>
            <a href={ds.url} target="_blank" rel="noreferrer">
              <span lang="fr" dir="ltr">{ds.title}</span> <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only">{t(lang, { fr: '(nouvel onglet)', ar: '(نافذة جديدة)', en: '(new tab)' })}</span>
            </a>
          </li>
        ))}
      </ul>
      <h2>{t(lang, { fr: 'Ce qu’il faut savoir', ar: 'ما يجب معرفته', en: 'What to know' })}</h2>
      <ul>
        <li>{t(lang, {
          fr: `${approximate} lieux sur ${allStructures.length} ont une position approximative, car le fichier public ne donne pas leur position exacte. Appelez avant de vous déplacer.`,
          ar: `${approximate} مكانًا من أصل ${allStructures.length} موقعها تقريبي، لأن الملف العمومي لا يحدد موقعها بدقة. اتصل قبل أن تتنقل.`,
          en: `${approximate} of ${allStructures.length} places have an approximate location, because the public file does not give the exact one. Call before you travel.`,
        })}</li>
        <li>{t(lang, {
          fr: 'Les chiffres sur le handicap et l’emploi viennent du recensement 2024 (RGPH), et non de ces fichiers.',
          ar: 'أرقام الإعاقة والشغل مصدرها إحصاء 2024 وليس هذه الملفات.',
          en: 'Disability and employment figures come from the 2024 census (RGPH), not from these files.',
        })} <a href={CENSUS_REPORT} target="_blank" rel="noreferrer">{t(lang, { fr: 'Rapport du HCP', ar: 'تقرير المندوبية السامية للتخطيط', en: 'HCP report' })}<span className="sr-only"> {t(lang, { fr: '(nouvel onglet)', ar: '(نافذة جديدة)', en: '(new tab)' })}</span></a></li>
        <li>{t(lang, {
          fr: 'Ces fichiers sont copiés dans l’application. Ils ne se mettent pas à jour automatiquement.',
          ar: 'هذه الملفات منسوخة داخل التطبيق، ولا تتحدث تلقائيًا.',
          en: 'These files are copied into the app. They do not update automatically.',
        })}</li>
        <li>{t(lang, { fr: 'Licence des données :', ar: 'رخصة البيانات:', en: 'Data licence:' })} <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noreferrer" dir="ltr">ODbL</a></li>
      </ul>
    </section>
  );
}

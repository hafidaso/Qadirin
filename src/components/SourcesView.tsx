import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { allStructures, demarches } from '../data/qadirinData';
import raw from '../data/structures.json';
import { counts, exact, geo, datasets } from '../data/sourceFacts';
import { t, copyFor, type TrText } from '../i18n';
import type { Lang } from '../types';
import { CENSUS_REPORT } from '../utils/coverage';
import { terms } from '../utils/terms';
import Constellation from './Constellation';
const PUBLISHERS: Record<string, TrText> = {
  MSISF: { fr: 'Ministère de la Solidarité', ar: 'وزارة التضامن', en: 'Ministry of Solidarity' },
  MTNRA: {
    fr: 'Ministère de la Transition numérique',
    ar: 'وزارة الانتقال الرقمي',
    en: 'Ministry of Digital Transition',
  },
  CNSS: { fr: 'CNSS', ar: 'الصندوق الوطني للضمان الاجتماعي', en: 'CNSS (social security)' },
  MATNUHPV: {
    fr: 'Ministère de l’Aménagement du territoire',
    ar: 'وزارة إعداد التراب الوطني',
    en: 'Ministry of Territorial Planning',
  },
  MJCC: { fr: 'Ministère de la Jeunesse', ar: 'وزارة الشباب', en: 'Ministry of Youth' },
  'Ministère de la Santé': { fr: 'Ministère de la Santé', ar: 'وزارة الصحة', en: 'Ministry of Health' },
  MENPS: { fr: 'Ministère de l’Éducation nationale', ar: 'وزارة التربية الوطنية', en: 'Ministry of Education' },
};
type Dataset = (typeof datasets)[number];
const original = raw.find((x) => x.id === 'anapec-1179')!;
const corrected = allStructures.find((x) => x.id === original.id)!;
export default function SourcesView({ lang }: { lang: Lang }) {
  const l = copyFor(lang);
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const [query, search] = useState('');
  const [org, filterOrg] = useState('');
  const [cat, filterCat] = useState('');
  const [id, select] = useState('coaph');
  const [side, compare] = useState(0);
  const locations = l('Lieux', 'المواقع', 'Places'),
    jobs = l('Emploi', 'التشغيل', 'Employment'),
    rights = l('Démarches', 'المساطر', 'Procedures'),
    access = l('Accessibilité', 'الولوجية', 'Accessibility');
  const map = l('Carte et recherche locale', 'الخريطة والبحث المحلي', 'Map and local search');
  const area = l('Analyse territoriale', 'التحليل الترابي', 'Regional analysis');
  const approximate = l(
    'Position approximative, à confirmer avant le trajet.',
    'موقع تقريبي، تأكد قبل التنقل.',
    'Approximate position. Check before travelling.',
  );
  const archive = l('Archives, concours clôturés.', 'أرشيف لمباريات منتهية.', 'Archive of closed competitions.');
  const locationFields = l('Nom, province, région', 'الاسم والإقليم والجهة', 'Name, province, region');
  const locate = l(
    'Rattachement à une province et placement approximatif',
    'تحديد الإقليم والموقع التقريبي',
    'Province matching and approximate placement',
  );
  const categories: Record<string, string[]> = {
    coaph: [locations, locationFields, locate, map, 'lieux?type=coaph', approximate],
    geoportail: [
      locations,
      l('Nom, ville, coordonnées WKT', 'الاسم والمدينة وإحداثيات WKT', 'Name, city, WKT coordinates'),
      l(
        'Filtrage par activité et lecture des coordonnées',
        'تصفية حسب النشاط وقراءة الإحداثيات',
        'Select activities and parse coordinates',
      ),
      map,
      'lieux?vue=carte',
      l(
        'Des villes et adresses se contredisent.',
        'بعض المدن لا تطابق العناوين.',
        'Some cities and addresses conflict.',
      ),
    ],
    'concours-etat': [
      jobs,
      l('Grade, dates, postes', 'الدرجة والتواريخ والمناصب', 'Grade, dates, posts'),
      l('Sélection des concours réservés', 'اختيار المباريات المخصصة', 'Select reserved competitions'),
      l('Archives des concours', 'أرشيف المباريات', 'Competition archive'),
      'emploi?archives',
      archive,
    ],
    'concours-ep': [
      jobs,
      l('Intitulés, postes', 'التسميات والمناصب', 'Titles, posts'),
      l(
        'Comptage des lignes des établissements et collectivités',
        'عدّ سجلات المؤسسات والجماعات',
        'Count public body and municipal rows',
      ),
      l('Contexte des archives', 'سياق الأرشيف', 'Archive context'),
      'emploi?archives',
      archive +
        ' ' +
        l(
          'Lignes analysées, seul le bilan est conservé.',
          'السجلات المحللة، حُفظ الملخص فقط.',
          'Rows analysed, only totals retained.',
        ),
    ],
    idarati: [
      rights,
      l('Acte, organisme, dépôt', 'الإجراء والإدارة ومكان الإيداع', 'Procedure, agency, filing location'),
      l('Sélection et classement par besoin', 'الاختيار والتصنيف حسب الحاجة', 'Select and group by need'),
      l('Guide des démarches', 'دليل المساطر', 'Procedure guide'),
      'droits',
      l(
        'Deux millésimes, 2021 et 2025. Confirmez auprès de l’organisme.',
        'نسختا 2021 و2025. تأكد لدى الإدارة.',
        '2021 and 2025 editions. Confirm with the agency.',
      ),
    ],
    cnss: [
      jobs,
      l(
        'Prestation, bénéficiaires, salariés par région',
        'الخدمات والمستفيدون والأجراء حسب الجهة',
        'Benefits, recipients, employees by region',
      ),
      l(
        'Comparaison 2021–2022 et regroupement régional',
        'مقارنة 2021 و2022 وتجميع جهوي',
        '2021–22 comparison and regional grouping',
      ),
      area,
      'decideur',
      l(
        'Le compte porte sur les prestations. Les salariés déclarés proviennent d’un tableau CNSS distinct.',
        'العدد يخص الخدمات. أعداد الأجراء من جدول آخر للصندوق.',
        'Count covers benefits. Registered employees come from a separate CNSS table.',
      ),
    ],
    'guide-access': [
      access,
      l('Règles du guide', 'قواعد الدليل', 'Guide criteria'),
      l('Sélection de mesures pratiques', 'اختيار تهيئات عملية', 'Select practical adjustments'),
      l('Simulation de bureau', 'محاكاة المكتب', 'Office simulation'),
      'amenagement',
      l(
        'Scénario fictif, sans certification.',
        'سيناريو افتراضي دون اعتماد.',
        'Fictional scenario without certification.',
      ),
    ],
    'mjcc-2024': [
      locations,
      locationFields + l(', état', '، الحالة', ', status'),
      locate,
      area,
      'decideur',
      approximate + ' ' + l('Certains lieux sont fermés.', 'بعض المراكز مغلقة.', 'Some places are closed.'),
    ],
    'hopitaux-2025': [locations, locationFields, locate, map, 'lieux?type=hospital', approximate],
    'bts-2026': [locations, locationFields, locate, map, 'lieux?type=bts', approximate],
  };
  const producer = (d: Dataset) => t(lang, PUBLISHERS[d.org]);
  const selected = datasets.find((d) => d.id === id)!;
  const found = datasets.filter(
    (d) =>
      (!org || d.org === org) &&
      (!cat || cat === categories[d.id][0]) &&
      terms([d.title, d.org, producer(d), ...categories[d.id]].join(' ')).includes(terms(query)),
  );
  const unknown = l('Non documenté', 'غير موثّق', 'Undocumented');
  const detail = (d: Dataset) => {
    const [category, fields, process, dest, path, limit] = categories[d.id];
    return (
      <div className="record">
        <dl>
          {[
            [l('Producteur', 'الجهة المنتجة', 'Producer'), producer(d)],
            [l('Catégorie', 'الفئة', 'Category'), category],
            [
              l('Format d’origine', 'الصيغة الأصلية', 'Original format'),
              d.id === 'guide-access' ? unknown : 'XLSX',
            ],
            [l('Première publication', 'أول نشر', 'First publication'), unknown],
            [
              l('Mise à jour indiquée dans la copie', 'تاريخ التحديث في النسخة', 'Update recorded in snapshot'),
              d.updated,
            ],
            [
              l('Licence indiquée', 'الرخصة المذكورة', 'Recorded licence'),
              <a href="https://opendatacommons.org/licenses/odbl/">ODbL</a>,
            ],
            [l('Enregistrements du projet', 'سجلات المشروع', 'Project records'), counts[d.id] ?? unknown],
            [l('Champs utilisés', 'الحقول', 'Fields'), fields],
            [l('Traitement', 'المعالجة', 'Processing'), process],
            [l('Limites', 'الحدود', 'Limitations'), limit],
          ].map(([key, value]) => (
            <div key={String(key)}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="ed-links">
          <a href={d.url} lang="fr" dir="ltr">
            {d.title} · data.gov.ma
          </a>
          <a href={'#/' + path}>{dest}</a>
          {d.id === 'coaph' && <a href="#/decideur">{area}</a>}
        </div>
      </div>
    );
  };
  const meta = (key: string) => datasets.find((d) => d.id === key)!;
  const stats = [
    [
      datasets.length,
      l('Jeux catalogués', 'مجموعات مفهرسة', 'Catalogue entries'),
      l(
        'Identifiants du catalogue et du complément. Un jeu peut réunir plusieurs fichiers.',
        'معرّفات الفهرس والملحق. قد تشمل المجموعة عدة ملفات.',
        'Catalogue and supplement IDs. One dataset can include several files.',
      ),
      '',
    ],
    [
      allStructures.length,
      l('Fiches de lieux', 'سجلات أماكن', 'Place records'),
      l(
        'Lignes de cinq jeux géographiques réunis, sans dédoublonnage physique.',
        'سجلات خمس مجموعات مكانية دون حذف التكرار الميداني.',
        'Rows in five combined place datasets, without physical deduplication.',
      ),
      '',
    ],
    [
      counts.coaph,
      l('Centres COAPH', 'مراكز COAPH', 'COAPH centres'),
      l(
        'Fiches de catégorie COAPH. Positions approximatives.',
        'سجلات فئة COAPH بمواقع تقريبية.',
        'COAPH category records. Approximate locations.',
      ),
      'coaph',
    ],
    [
      geo.length,
      l('Fiches du géoportail', 'سجلات البوابة الجغرافية', 'Geoportal records'),
      l(
        'ANAPEC, OFPPT, Entraide et associations.',
        'أنابيك والتكوين المهني والتعاون والجمعيات.',
        'ANAPEC, OFPPT, Entraide and associations.',
      ),
      'geoportail',
    ],
    [
      exact.length,
      l('GPS conservés', 'إحداثيات محفوظة', 'GPS points retained'),
      l(
        'Fiches du géoportail marquées gps_exact après correction. Position non vérifiée sur place.',
        'سجلات البوابة الموسومة gps_exact بعد التصحيح دون تحقق ميداني.',
        'Geoportal rows marked gps_exact after corrections. No on-site check.',
      ),
      'geoportail',
    ],
    [
      demarches.length,
      rights,
      l(
        'Entrées retenues des deux répertoires, couverture partielle.',
        'سجلات مختارة من الدليلين بتغطية جزئية.',
        'Selected entries from both directories. Partial coverage.',
      ),
      'idarati',
    ],
  ] as const;
  return (
    <>
      <h1>
        {l(
          'De la donnée publique à l’opportunité humaine.',
          'من البيانات العمومية إلى فرص حقيقية للناس.',
          'From public data to human opportunity.',
        )}
      </h1>
      <p>
        {l(
          'Découvrez comment les données ouvertes marocaines alimentent les services de Qadirin et quelles sont leurs limites.',
          'اكتشف كيف تغذي البيانات المفتوحة المغربية خدمات قادرين وما هي حدودها.',
          'Explore how Moroccan open data powers Qadirin and where its limits lie.',
        )}
      </p>
      <Constellation lang={lang} />
      <section className="ed-space">
        <h2>{l('Que compte-t-on ?', 'ماذا نحسب؟', 'What are we counting?')}</h2>
        <p>
          {l(
            'Les centres et les fiches du géoportail font déjà partie du total des lieux. Les GPS conservés sont inclus dans les fiches du géoportail.',
            'يشمل مجموع الأماكن المراكز وسجلات البوابة. وتشمل سجلات البوابة الإحداثيات المحفوظة.',
            'Place totals include both COAPH and geoportal records. Retained GPS points are a subset of the latter.',
          )}
        </p>
        <div className="facts">
          {stats.map(([value, title, method, key], i) => (
            <details key={i}>
              <summary>
                <strong>{number.format(value)}</strong> {title}
              </summary>
              <p>{method}</p>
              {(key ? [meta(key)] : datasets.filter((d) => !i || categories[d.id][0] === locations)).map((d) => (
                <p key={d.id}>
                  <a lang="fr" dir="ltr" href={d.url}>
                    {d.title}
                  </a>{' '}
                  · {d.updated}
                  {d.id === 'idarati' ? ' / 2021' : ''}
                </p>
              ))}
            </details>
          ))}
        </div>
      </section>
      <section>
        <h2>{l('Du fichier au service', 'من الملف إلى الخدمة', 'From file to service')}</h2>
        <label>
          {l('Choisir la source', 'اختر المصدر', 'Select source')}
          <select className="input-select" value={id} onChange={(e) => select(e.target.value)}>
            {datasets.map((d) => (
              <option lang="fr" key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </label>
        <div aria-live="polite">
          <div className="flow">
            <b>{producer(selected)}</b>
            <ArrowRight aria-hidden className="flip-rtl" />
            <span>{categories[id][2]}</span>
            <ArrowRight aria-hidden className="flip-rtl" />
            <a href={'#/' + categories[id][4]}>{categories[id][3]}</a>
          </div>
          {detail(selected)}
        </div>
      </section>
      <section className="ed-band ed-space">
        <h2>{l('Ce que devient une donnée.', 'كيف يتغيّر السجل؟', 'What happens to a record?')}</h2>
        <p>
          {l(
            'Le nom de l’agence indique Sefrou. La colonne ville dit autre chose.',
            'اسم الوكالة يشير إلى صفرو بينما خانة المدينة تذكر مكانًا آخر.',
            'The branch name says Sefrou. The city field says otherwise.',
          )}
        </p>
        <div className="ed-switch">
          {[l('Comparer', 'قارن', 'Compare'), l('Extrait', 'المقتطف', 'Extract'), 'Qadirin'].map((s, i) => (
            <button key={i} aria-pressed={side === i} onClick={() => compare(i)}>
              {s}
            </button>
          ))}
        </div>
        <div className="ed-grid comparison">
          {side !== 2 && (
            <div>
              <h3>{l('Extrait importé', 'السجل المستورد', 'Imported extract')}</h3>
              <code dir="ltr" lang="fr">
                {original.nameFr}
                <br />
                city = {original.city}
                <br />
                lat = {original.lat}
                <br />
                lon = {original.lon}
              </code>
            </div>
          )}
          {side !== 1 && (
            <div>
              <h3>{lang === 'ar' ? corrected.nameAr : corrected.nameFr}</h3>
              <p>
                {corrected.city} · {approximate}
              </p>
              <a href="#/lieux?q=Sefrou&type=anapec">{l('Voir la fiche', 'عرض السجل', 'View record')}</a>
            </div>
          )}
        </div>
      </section>
      <h2>
        {l(
          'Ce que les données ne nous disent pas.',
          'ما الذي لا تخبرنا به البيانات؟',
          'What the data cannot tell us.',
        )}
      </h2>
      <p>
        <bdi dir="ltr">{number.format(allStructures.length - exact.length)} / {number.format(allStructures.length)}</bdi>{' '}
        {l(
          'positions approximatives. Une adresse ne confirme ni une entrée accessible ni une ouverture actuelle. Des contacts manquent et des doublons sont possibles. Ces copies ne se mettent pas à jour seules.',
          'موقعًا تقريبيًا. لا يضمن العنوان سهولة الدخول أو استمرار الخدمة. قد تغيب أرقام الاتصال وتتكرر السجلات. النسخ لا تتحدث تلقائيًا.',
          'positions are approximate. An address cannot confirm accessible entry or current opening. Contacts may be missing and duplicates are possible. Snapshots do not refresh automatically.',
        )}
      </p>
      <p>
        {l(
          'Une zone sans centre répertorié peut avoir d’autres services. Les annonces de démonstration sont fictives et les concours archivés sont clos. Les estimations régionales utilisent la population et les taux de mobilité réduite du',
          'غياب مركز في الملف لا يعني غياب كل الخدمات. العروض التجريبية خيالية والمباريات المؤرشفة منتهية. تعتمد التقديرات الجهوية على السكان ونسب ذوي الاحتياجات الخاصة من',
          'Unlisted areas may still have services. Demo jobs are fictional and archived competitions are closed. Regional estimates use population and disability rates from',
        )}{' '}
        <a href={CENSUS_REPORT}>HCP · RGPH 2024</a>.
      </p>
      <section className="ed-space">
        <h2>{l('Catalogue des sources', 'فهرس المصادر', 'Source catalogue')}</h2>
        <div className="source-tools">
          <label>
            {l('Rechercher', 'بحث', 'Search')}
            <input className="input-text" type="search" value={query} onChange={(e) => search(e.target.value)} />
          </label>
          {(
            [
              [
                l('Producteur', 'الجهة المنتجة', 'Producer'),
                org,
                filterOrg,
                Array.from(new Set(datasets.map((d) => d.org))),
              ],
              [l('Catégorie', 'الفئة', 'Category'), cat, filterCat, [locations, jobs, rights, access]],
            ] as const
          ).map(([label, value, update, choices]) => (
            <label key={label}>
              {label}
              <select className="input-select" value={value} onChange={(e) => update(e.target.value)}>
                <option value="">{l('Tous', 'الكل', 'All')}</option>
                {choices.map((c) => (
                  <option value={c} key={c}>
                    {PUBLISHERS[c] ? t(lang, PUBLISHERS[c]) : c}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <p role="status">
          <bdi dir="ltr">{found.length} / {datasets.length}</bdi>
        </p>
        {found.map((d) => (
          <details className="catalog" key={d.id}>
            <summary>
              <bdi lang="fr">{d.title}</bdi> · {d.updated}
            </summary>
            {detail(d)}
          </details>
        ))}
      </section>
      <a className="btn-primary" href="#/decideur">
        {l('Explorer les données sur le territoire', 'استكشف بيانات الجهات', 'Explore regional data')}
      </a>
    </>
  );
}

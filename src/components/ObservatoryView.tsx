import { ExternalLink, Volume2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CnssPrestation, ConcoursData, Lang, Metadata, RegionalStatsData } from '../types';
import { UI, t } from '../i18n';

interface ObservatoryViewProps {
  lang: Lang;
  regionalStats: RegionalStatsData;
  concours: ConcoursData;
  cnssPrestations: CnssPrestation[];
  metadata: Metadata;
  onSpeak: (text: string) => void;
}

export default function ObservatoryView({
  lang,
  regionalStats,
  concours,
  cnssPrestations,
  metadata,
  onSpeak,
}: ObservatoryViewProps) {
  const heading = t(lang, {
    fr: 'Observatoire territorial et emploi public',
    ar: 'المرصد الجهوي والشغل العمومي',
    en: 'Regional observatory & public employment',
  });

  const subtitle = t(lang, {
    fr: 'Croisement direct de 7 jeux de données officiels data.gov.ma (COAPH, CNSS 2021-2022, concours emploi-public.ma). Les indicateurs HCP/UNICEF figurent séparément en couche de contexte (Niveau 2).',
    ar: 'تقاطع مباشر لـ7 قواعد بيانات رسمية من data.gov.ma (مراكز COAPH، الضمان الاجتماعي CNSS، ومباريات emploi-public.ma). تأتي معطيات HCP وUNICEF كسياق مكمّل (المستوى 2).',
    en: 'Direct cross-analysis of 7 official data.gov.ma datasets (COAPH, CNSS 2021-2022, emploi-public.ma). HCP/UNICEF figures appear strictly as Tier 2 context.',
  });

  const coaphChartData = regionalStats.regions.map((r) => ({
    name: lang !== 'ar' ? r.nameFr.replace('Tanger-Tétouan-Al Hoceïma', 'Tanger-Tétouan').replace('Casablanca-Settat', 'Casa-Settat') : r.nameAr,
    code: r.code,
    employeesPerCoaph: r.employeesPerCoaph ?? 0,
    coaph: r.coaphCount,
  }));

  const timelineChartData = concours.timeline.filter((y) => y.year >= 2018);

  const invalidite = cnssPrestations.find((p) => p.isInvalidite);

  return (
    <section aria-labelledby="obs-heading">
      <div className="view-head">
        <div>
          <h2 id="obs-heading">{heading}</h2>
          <p>{subtitle}</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onSpeak(`${heading}. ${subtitle}`)}
        >
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="metrics-row">
        <div className="metric-cell">
          <div className="metric-value alert tabular">219 504</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'Salariés CNSS par COAPH à Tanger-Tétouan (vs 81 901 à Rabat)',
              ar: 'أجير CNSS لكل مركز COAPH بطنجة-تطوان (مقابل 81 901 بالرباط)',
              en: 'CNSS employees per COAPH in Tangier-Tetouan (vs 81,901 in Rabat)',
            })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value accent tabular">85,5 %</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'Des postes réservés PSH exigent Bac+3 / Bac+5 (1 240 / 1 450)',
              ar: 'من المناصب المخصصة تتطلب إجازة أو ماستر (1240 من 1450)',
              en: 'Reserved seats requiring Bachelor’s/Master’s (1,240 / 1,450)',
            })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">0,51 %</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'Part visible dans Services de l’État (1 450 / 282 069 postes)',
              ar: 'النسبة المعلنة بمصالح الدولة (1450 من 282069)',
              en: 'Visible share in State Ministries (1,450 / 282,069 seats)',
            })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">
            {invalidite ? `${invalidite.beneficiaries2022.toLocaleString('fr-FR')}` : '5 778'}
          </div>
          <div className="metric-label">
            {t(lang, {
              fr: 'Pensions d’invalidité CNSS 2022 (144,34 M MAD)',
              ar: 'مستفيد من راتب العجز CNSS سنة 2022 (144.34 م.درهم)',
              en: 'CNSS disability pensions 2022 (144.34M MAD)',
            })}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="panel">
          <h2 className="section-title">
            {t(lang, {
              fr: 'Couverture COAPH par salariés CNSS (2022)',
              ar: 'تغطية مراكز COAPH مقابل الأجراء (CNSS 2022)',
              en: 'COAPH coverage vs CNSS employees (2022)',
            })}
          </h2>
          <p className="rights-meta" style={{ marginBottom: '0.75rem' }}>
            {t(lang, {
              fr: 'Plus la barre est longue, moins la région dispose de centres d’assistance par rapport à son poids économique formel.',
              ar: 'كلما طال الشريط، قلّت تغطية الجهة بمراكز المساعدة مقارنة بعدد الأجراء.',
              en: 'Longer bars indicate fewer support centers relative to formal workforce size.',
            })}
          </p>
          <div className="chart-box" style={{ height: 370 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coaphChartData} layout="vertical" margin={{ top: 4, right: 20, left: 6, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={148}
                  interval={0}
                  tick={{ fontSize: 12, fill: 'var(--ink)' }}
                />
                <Tooltip
                  formatter={(v: number) => [`${v.toLocaleString('fr-FR')} salariés / COAPH`, 'Ratio']}
                  contentStyle={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink)',
                  }}
                />
                <Bar dataKey="employeesPerCoaph" radius={[0, 4, 4, 0]}>
                  {coaphChartData.map((entry) => (
                    <Cell
                      key={entry.code}
                      fill={entry.code === 'TTA' ? '#be123c' : entry.code === 'RSK' ? '#0e5a6d' : '#5f8d9c'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <h2 className="section-title">
            {t(lang, {
              fr: 'Concours unifiés réservés PSH (2018-2025)',
              ar: 'المباريات الموحدة المخصصة (2018-2025)',
              en: 'Unified reserved public exams (2018-2025)',
            })}
          </h2>
          <p className="rights-meta" style={{ marginBottom: '0.75rem' }}>
            {t(lang, {
              fr: 'Aucune édition publiée en 2020 ni en 2023. Établissements publics (259 239 postes) et collectivités (9 167) : 0 concours réservé balisé.',
              ar: 'لا توجد مباريات مخصصة في 2020 و2023. المؤسسات العمومية والجماعات الترابية: 0 مباراة مخصصة مصنفة في البيانات المفتوحة.',
              en: 'No edition published in 2020 or 2023. Public agencies (259,239 seats) and municipalities (9,167): 0 tagged reserved exams.',
            })}
          </p>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineChartData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--ink)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="reservedPosts"
                  name={lang === 'ar' ? 'المناصب المخصصة المنشورة' : lang === 'en' ? 'Published reserved seats' : 'Postes réservés publiés'}
                  fill="#0e5a6d"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="caveat-note warn">
            {t(lang, {
              fr: 'Précision légale : le quota de 7 % (Décret 2.16.145) s’applique aussi aux concours ordinaires, mais ces places ne sont pas ventilées dans data.gov.ma. 9 faux positifs « Handicapeur » (SOREC) ont été exclus de l’audit.',
              ar: 'توضيح قانوني: حصة 7% (المرسوم 2.16.145) تطبق أيضًا في المباريات العادية لكنها غير مفصلة في ملفات data.gov.ma. تم استبعاد 9 إعلانات خاطئة (SOREC Handicapeur).',
              en: 'Précision légale : le quota de 7 % (Décret 2.16.145) s’applique aussi aux concours ordinaires, mais ces places ne sont pas ventilées dans data.gov.ma. 9 faux positifs « Handicapeur » (SOREC) ont été exclus de l’audit.',
            })}
          </p>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <h2 className="section-title">
          {t(lang, {
            fr: 'Gouffre du diplôme : data.gov.ma croisé avec le cadrage HCP (Niveau 2)',
            ar: 'فجوة الشهادة: تقاطع data.gov.ma مع سياق HCP (المستوى 2)',
            en: 'Degree gap: data.gov.ma vs HCP context (Tier 2)',
          })}
        </h2>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Grade / niveau requis', ar: 'الدرجة / المستوى المطلوب', en: 'Grade / level required' })}</th>
                <th>{t(lang, { fr: 'Postes réservés (data.gov.ma)', ar: 'مناصب مخصصة', en: 'Reserved seats (data.gov.ma)' })}</th>
                <th>{t(lang, { fr: 'Part des postes', ar: 'النسبة', en: 'Share' })}</th>
              </tr>
            </thead>
            <tbody>
              {concours.grades.map((g) => (
                <tr key={g.grade}>
                  <td><strong>{g.grade}</strong></td>
                  <td className="tabular">{g.posts.toLocaleString('fr-FR')}</td>
                  <td className="tabular">{g.sharePct.toFixed(1)} %</td>
                </tr>
              ))}
              <tr className="row-alert">
                <td>
                  <strong>
                    {t(lang, {
                      fr: 'Sans diplôme / niveau primaire (data.gov.ma)',
                      ar: 'بدون شهادة / مستوى ابتدائي (data.gov.ma)',
                      en: 'No degree / primary level (data.gov.ma)',
                    })}
                  </strong>
                </td>
                <td className="tabular"><strong>0</strong></td>
                <td className="tabular"><strong>0,0 %</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="caveat-note">
          <strong>{t(lang, { fr: 'Contexte Niveau 2 (HCP NEET 2023) :', ar: 'سياق المستوى 2 (دراسة HCP 2023):', en: 'Contexte Niveau 2 (HCP NEET 2023) :' })}</strong>{' '}
          {t(lang, {
            fr: `Au Maroc, ${metadata.contextTier2.hcpNeet2023.inactiveHealthOrDisabilityPct} % des jeunes NEET (15-29 ans) sont inactifs pour raison de santé ou handicap, dont ${metadata.contextTier2.hcpNeet2023.aged15to24Pct} % âgés de 15-24 ans et ${metadata.contextTier2.hcpNeet2023.primaryOrLessPct} % n’ayant pas dépassé le primaire. ${metadata.contextTier2.hcpNeet2023.caveatFr}`,
            ar: `بالمغرب، ${metadata.contextTier2.hcpNeet2023.inactiveHealthOrDisabilityPct}% من شباب NEET (15-29 سنة) غير نشيطين بسبب المرض أو الإعاقة، و${metadata.contextTier2.hcpNeet2023.primaryOrLessPct}% منهم لم يتجاوزوا التعليم الابتدائي. ${metadata.contextTier2.hcpNeet2023.caveatAr}`,
            en: `Au Maroc, ${metadata.contextTier2.hcpNeet2023.inactiveHealthOrDisabilityPct} % des jeunes NEET (15-29 ans) sont inactifs pour raison de santé ou handicap, dont ${metadata.contextTier2.hcpNeet2023.aged15to24Pct} % âgés de 15-24 ans et ${metadata.contextTier2.hcpNeet2023.primaryOrLessPct} % n’ayant pas dépassé le primaire. ${metadata.contextTier2.hcpNeet2023.caveatFr}`,
          })}{' '}
          <a href={metadata.contextTier2.hcpNeet2023.sourceUrl} target="_blank" rel="noreferrer">
            HCP (#page=31) <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <h2 className="section-title">
          {t(lang, {
            fr: 'Tableau complet des 12 régions (COAPH 2024 × CNSS 2022)',
            ar: 'جدول الجهات الـ12 (COAPH 2024 × CNSS 2022)',
            en: 'All 12 Moroccan regions (COAPH 2024 × CNSS 2022)',
          })}
        </h2>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</th>
                <th>COAPH</th>
                <th>{t(lang, { fr: 'Entreprises CNSS', ar: 'المقاولات CNSS', en: 'CNSS companies' })}</th>
                <th>{t(lang, { fr: 'Salariés CNSS', ar: 'الأجراء CNSS', en: 'CNSS employees' })}</th>
                <th>{t(lang, { fr: 'Salariés / COAPH', ar: 'أجير / COAPH', en: 'Employees / COAPH' })}</th>
              </tr>
            </thead>
            <tbody>
              {regionalStats.regions.map((r) => (
                <tr key={r.code} className={r.code === 'TTA' ? 'row-alert' : r.code === 'RSK' ? 'row-highlight' : ''}>
                  <td><strong>{lang === 'ar' ? r.nameAr : r.nameFr}</strong></td>
                  <td className="tabular">{r.coaphCount}</td>
                  <td className="tabular">{r.cnssEnterprises2022.toLocaleString('fr-FR')}</td>
                  <td className="tabular">{r.cnssEmployees2022.toLocaleString('fr-FR')}</td>
                  <td className="tabular"><strong>{(r.employeesPerCoaph ?? 0).toLocaleString('fr-FR')}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <h2 className="section-title">
          {t(lang, {
            fr: 'Protection sociale CNSS : unités vérifiées (2021 vs 2022)',
            ar: 'الحماية الاجتماعية CNSS (2021 مقابل 2022)',
            en: 'CNSS social protection: verified units (2021 vs 2022)',
          })}
        </h2>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Prestation', ar: 'التعويض', en: 'Benefit' })}</th>
                <th>{t(lang, { fr: 'Bénéficiaires 2021', ar: 'المستفيدون 2021', en: 'Beneficiaries 2021' })}</th>
                <th>{t(lang, { fr: 'Bénéficiaires 2022', ar: 'المستفيدون 2022', en: 'Beneficiaries 2022' })}</th>
                <th>{t(lang, { fr: 'Dépenses 2022 (M MAD)', ar: 'النفقات 2022 (م.درهم)', en: 'Spending 2022 (M MAD)' })}</th>
                <th>{t(lang, { fr: 'Moyenne / mois', ar: 'المتوسط / شهر', en: 'Avg / month' })}</th>
              </tr>
            </thead>
            <tbody>
              {cnssPrestations.map((p) => (
                <tr key={p.name} className={p.isInvalidite ? 'row-highlight' : ''}>
                  <td><strong>{p.name}</strong></td>
                  <td className="tabular">{p.beneficiaries2021.toLocaleString('fr-FR')}</td>
                  <td className="tabular">{p.beneficiaries2022.toLocaleString('fr-FR')}</td>
                  <td className="tabular">{p.spendingMillionMad2022.toLocaleString('fr-FR')}</td>
                  <td className="tabular">{p.avgMonthlyMad2022 ? `${p.avgMonthlyMad2022.toLocaleString('fr-FR')} MAD` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="caveat-note warn">
          {t(lang, {
            fr: 'Attention méthodologique : « Pension d’invalidité » au sens CNSS désigne uniquement les salariés assurés ayant perdu leur capacité de travail (−10,6 % de bénéficiaires entre 2021 et 2022, +7,7 % de dépenses). Ce chiffre ne mesure pas la population totale en situation de handicap au Maroc.',
            ar: 'تنبيه منهجي: «راتب العجز» لدى CNSS يخص الأجراء المؤمّن عليهم فقط الذين فقدوا القدرة على العمل (-10.6% مستفيد، +7.7% نفقات). لا يمثل مجموع الأشخاص في وضعية إعاقة بالمغرب.',
            en: 'Attention méthodologique : « Pension d’invalidité » au sens CNSS désigne uniquement les salariés assurés ayant perdu leur capacité de travail (−10,6 % de bénéficiaires entre 2021 et 2022, +7,7 % de dépenses). Ce chiffre ne mesure pas la population totale en situation de handicap au Maroc.',
          })}
        </div>
      </div>

      <div className="panel">
        <h2 className="section-title">
          {t(lang, {
            fr: 'Sources officielles data.gov.ma mobilisées (Niveau 1)',
            ar: 'المصادر الرسمية data.gov.ma المعتمدة (المستوى 1)',
            en: 'Official data.gov.ma sources used (Tier 1)',
          })}
        </h2>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Jeu de données', ar: 'قاعدة البيانات', en: 'Dataset' })}</th>
                <th>{t(lang, { fr: 'Producteur', ar: 'المصدر', en: 'Publisher' })}</th>
                <th>{t(lang, { fr: 'MAJ', ar: 'التحديث', en: 'Updated' })}</th>
                <th>{t(lang, { fr: 'Remarque d’audit', ar: 'ملاحظة التدقيق', en: 'Audit note' })}</th>
              </tr>
            </thead>
            <tbody>
              {metadata.datasets.map((ds) => (
                <tr key={ds.id}>
                  <td>
                    <a href={ds.url} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                      {ds.title} <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </td>
                  <td>{ds.org}</td>
                  <td className="tabular">{ds.updated}</td>
                  <td>{ds.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

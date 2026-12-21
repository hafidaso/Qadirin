import { Volume2 } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import ObservatoryView from './ObservatoryView';
import DeciderPolicyBrief from './DeciderPolicyBrief';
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
  const verifiedCount = reports.filter((r) => r.status === 'verified').length;
  const declaredCount = reports.filter((r) => r.status === 'declared').length;

  // Anonymized aggregate of barrier signals (NO names, NO IDs, NO medical diagnoses!)
  const rampMissing = reports.filter((r) => !r.q1StepFree).length;
  const sanitaryMissing = reports.filter((r) => !r.q3SanitaryPmr).length;
  const lsmMissing = reports.filter((r) => !r.q5WrittenOrLsm).length;

  const needCounts: Record<string, number> = {};
  passports.forEach((p) => {
    p.needs.forEach((n) => {
      needCounts[n] = (needCounts[n] || 0) + 1;
    });
  });

  const heading = t(lang, {
    fr: 'Tableau de bord Décideur : piloter par la preuve',
    ar: 'لوحة صانع القرار: التوجيه بالمعطيات الحقيقية',
    en: 'Policymaker Dashboard: evidence-based inclusion',
  });

  return (
    <section aria-labelledby="dec-heading">
      <div className="view-head">
        <div>
          <h1 id="dec-heading">{heading}</h1>
          <p>
            {t(lang, {
              fr: 'Indicateurs RGPH 2024, zones blanches Drâa-Tafilalet (Midelt = 0 COAPH), réconciliation concours (1 450 ouverts vs 1 246 recrutés) et signaux terrain 100 % anonymisés.',
              ar: 'مؤشرات إحصاء 2024، المناطق البيضاء (ميدلت = 0 COAPH)، مطابقة المباريات (1 450 مفتوح مقابل 1 246 موظّف)، وإحصائيات ميدانية مجهولة الهوية بالكامل.',
              en: 'Census 2024 benchmarks, Draa-Tafilalet gaps (Midelt = 0 COAPH), exam reconciliation (1,450 opened vs 1,246 hired), and 100% anonymized live signals.',
            })}
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(heading)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="metrics-row">
        <div className="metric-cell">
          <div className="metric-value alert tabular">{qadirinSummary.rgph2024.employedPct} %</div>
          <div className="metric-label">
            {t(lang, { fr: 'Taux d’emploi PSH (RGPH 2024 · 1,73 M)', ar: 'نسبة الشغل (إحصاء 2024 · 1.73 مليون)', en: 'Employment rate (Census 2024 · 1.73M)' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{qadirinSummary.rgph2024.noSchoolPct} %</div>
          <div className="metric-label">
            {t(lang, { fr: 'Sans aucun niveau scolaire (RGPH 2024)', ar: 'بدون أي مستوى دراسي (إحصاء 2024)', en: 'No formal schooling (Census 2024)' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value accent tabular">{verifiedCount} / {declaredCount + verifiedCount}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Signalements vérifiés en direct (anonyme)', ar: 'تبليغات مؤكدة حيًا (مجهولة)', en: 'Verified live reports (anonymous)' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{qadirinSummary.rgph2024.recruitedSince2018} / {qadirinSummary.rgph2024.openedInDataGovSince2018}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Recrutés / ouverts concours unifiés (85,9 %)', ar: 'موظفون / مفتوحة بالمباريات الموحدة (85.9%)', en: 'Hired / opened reserved seats (85.9%)' })}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="panel">
          <h2 className="section-title">
            {t(lang, { fr: 'Zones blanches Drâa-Tafilalet', ar: 'المناطق البيضاء في درعة-تافيلالت', en: 'Draa-Tafilalet coverage gaps' })}
          </h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' })}</th>
                  <th>COAPH</th>
                  <th>MJCC</th>
                  <th>{t(lang, { fr: 'Hôpitaux', ar: 'مستشفيات', en: 'Hospitals' })}</th>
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
          <p className="caveat-note warn">
            {t(lang, {
              fr: 'Midelt (0 COAPH, 0 BTS) dispose de 7 maisons de jeunes actives et 2 hôpitaux : priorité immédiate pour un guichet mobile d’orientation.',
              ar: 'ميدلت (0 COAPH و0 BTS) تتوفر على 7 دور شباب نشطة ومستشفيين: أولوية لتخصيص شباك توجيه متنقل.',
              en: 'Midelt (0 COAPH, 0 BTS) has 7 active youth centers and 2 hospitals: immediate priority for a mobile orientation desk.',
            })}
          </p>
        </div>

        <div className="panel">
          <h2 className="section-title">
            {t(lang, { fr: 'Signaux citoyens anonymisés (en direct)', ar: 'إشارات ميدانية مجهولة الهوية (مباشرة)', en: 'Anonymized live citizen signals' })}
          </h2>
          <p className="rights-meta">
            {t(lang, {
              fr: 'Aucun nom, téléphone ou diagnostic médical n’apparaît dans cette vue (Loi 09-08).',
              ar: 'لا يظهر أي اسم أو هاتف أو تشخيص طبي في هذه اللوحة (القانون 09-08).',
              en: 'No names, phone numbers, or medical diagnoses appear in this view (Law 09-08).',
            })}
          </p>
          <div className="data-table-wrap" style={{ marginTop: '0.65rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Indicateur agrégé', ar: 'المؤشر المجمّع', en: 'Aggregated metric' })}</th>
                  <th>{t(lang, { fr: 'Valeur live', ar: 'القيمة الحية', en: 'Live value' })}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{t(lang, { fr: 'Lieux signalés sans sanitaires PMR', ar: 'أماكن بدون مرافق صحية مهيأة', en: 'Places reported without accessible restroom' })}</td>
                  <td className="tabular"><strong>{sanitaryMissing}</strong></td>
                </tr>
                <tr>
                  <td>{t(lang, { fr: 'Lieux signalés sans accueil écrit / LSM', ar: 'أماكن بدون تواصل كتابي / لغة الإشارة', en: 'Places reported without written/sign support' })}</td>
                  <td className="tabular"><strong>{lsmMissing}</strong></td>
                </tr>
                <tr>
                  <td>{t(lang, { fr: 'Lieux signalés avec marche à l’entrée', ar: 'أماكن بها درج عند المدخل', en: 'Places reported with entrance steps' })}</td>
                  <td className="tabular"><strong>{rampMissing}</strong></td>
                </tr>
                <tr>
                  <td>{t(lang, { fr: 'Passeports exprimant besoin « accès sans escaliers »', ar: 'جوازات تطلب ولوجًا بدون درج', en: 'Passports requesting step-free access' })}</td>
                  <td className="tabular"><strong>{needCounts.mobility_ramp ?? 0}</strong></td>
                </tr>
                <tr>
                  <td>{t(lang, { fr: 'Passeports exprimant besoin « télétravail / horaires »', ar: 'جوازات تطلب عملًا عن بُعد / مرونة', en: 'Passports requesting remote / flexible hours' })}</td>
                  <td className="tabular"><strong>{needCounts.flexible_remote ?? 0}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="rights-meta" style={{ marginTop: '0.75rem' }}>
            {t(lang, {
              fr: 'Cibles à 12 mois (dossier Qadirin) : +30 % d’inscriptions concours unifié, 40 % contact COAPH, 100 stages/emplois, 80 % centres documentés, 1 jeu Open Data/mois.',
              ar: 'أهداف 12 شهرًا: +30% تسجيلات في المباريات، 40% تواصل مع COAPH، 100 تدريب/عمل، 80% توثيق المراكز، ملف بيانات مفتوحة كل شهر.',
              en: '12-month targets: +30% reserved-exam registrations, 40% COAPH outreach, 100 internships/jobs, 80% centers verified, 1 open dataset/month.',
            })}
          </p>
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

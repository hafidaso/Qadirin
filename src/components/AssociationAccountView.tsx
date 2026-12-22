import { useState } from 'react';
import { CheckCircle2, Volume2, XCircle } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import type { AccessibilityReport, Lang } from '../types';
import { UI, t } from '../i18n';

interface AssociationAccountViewProps {
  lang: Lang;
  reports: AccessibilityReport[];
  validatorName: string;
  onModerate: (reportId: string, status: 'verified' | 'rejected', validatorName: string, note: string) => void;
  onSpeak: (text: string) => void;
}

export default function AssociationAccountView({
  lang,
  reports,
  validatorName,
  onModerate,
  onSpeak,
}: AssociationAccountViewProps) {
  const [notes, setNotes] = useState<Record<string, string>>({});

  const pending = reports.filter((r) => r.status === 'declared').length;
  const verified = reports.filter((r) => r.status === 'verified').length;

  const heading = t(lang, {
    fr: 'Vérifications sur le terrain',
    ar: 'التحقق الميداني',
    en: 'Field verification',
  });

  const subtitle = t(lang, {
    fr: 'Examinez les signalements et consignez vos observations. Les validations de démonstration se reflètent dans la carte de l’espace candidat sur cet appareil.',
    ar: 'راجع التبليغات وسجّل ملاحظاتك. تظهر نتائج التحقق التجريبية في خريطة فضاء المرشح على هذا الجهاز.',
    en: 'Review submitted reports and record your findings. Demo decisions are reflected on the candidate map on this device.',
  });

  return (
    <section aria-labelledby="assoc-heading">
      <div className="view-head">
        <div>
          <h1 id="assoc-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}\n${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: '1.5rem' }}>
        <h2 className="section-title">{t(lang, { fr: 'File de validation des signalements', ar: 'قائمة التحقق من التبليغات', en: 'Field report moderation queue' })}</h2>
        {reports.map((rep) => (
          <article key={rep.id} style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <div>
                <strong>{rep.structureName}</strong>
                <div className="rights-meta">{rep.province} · {t(lang, { fr: 'Par', ar: 'بواسطة', en: 'By' })} {rep.reporterLabel}</div>
              </div>
              <span
                className={`status-cell ${
                  rep.status === 'verified' ? 'status-ok' : rep.status === 'rejected' ? 'status-alert' : 'status-warn'
                }`}
              >
                {rep.status === 'verified'
                  ? t(lang, { fr: 'Vérifié', ar: 'مؤكد', en: 'Verified' })
                  : rep.status === 'rejected'
                  ? t(lang, { fr: 'À corriger', ar: 'يحتاج تصحيح', en: 'Needs revision' })
                  : t(lang, { fr: 'Déclaré', ar: 'مصرّح به', en: 'Reported' })}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: '0.6rem 0', fontSize: 'var(--text-sm)' }}>
              <span>{t(lang, { fr: 'Rampe', ar: 'منحدر', en: 'Ramp' })}: <strong>{rep.q1StepFree ? 'Oui' : 'Non'}</strong></span> ·
              <span>{t(lang, { fr: 'RDC/Ascenseur', ar: 'مصعد/أرضي', en: 'Ground/Elevator' })}: <strong>{rep.q2ElevatorOrGround ? 'Oui' : 'Non'}</strong></span> ·
              <span>{t(lang, { fr: 'WC PMR', ar: 'مرحاض مهيأ', en: 'Restroom' })}: <strong>{rep.q3SanitaryPmr ? 'Oui' : 'Non'}</strong></span> ·
              <span>{t(lang, { fr: 'Signalétique', ar: 'تشوير', en: 'Signage' })}: <strong>{rep.q4SignageContrast ? 'Oui' : 'Non'}</strong></span> ·
              <span>{t(lang, { fr: 'Écrit/LSM', ar: 'كتابة/إشارة', en: 'Written/Sign lang' })}: <strong>{rep.q5WrittenOrLsm ? 'Oui' : 'Non'}</strong></span>
            </div>

            {rep.comment && <p className="rights-meta">« {rep.comment} »</p>}

            {rep.status === 'declared' ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.65rem', alignItems: 'center' }}>
                <input
                  type="text"
                  aria-label={t(lang, { fr: 'Note de vérification', ar: 'ملاحظة التحقق', en: 'Verification note' })}
                  className="input-text"
                  style={{ flex: '1 1 260px' }}
                  value={notes[rep.id] ?? ''}
                  onChange={(e) => setNotes((p) => ({ ...p, [rep.id]: e.target.value }))}
                  placeholder={t(lang, { fr: 'Note de vérification (ex. visite effectuée, interprète LSM sur RDV)…', ar: 'ملاحظة التحقق الميداني…', en: 'Verification note (e.g. site visited, sign-language interpreter available)…' })}
                />
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onModerate(rep.id, 'verified', validatorName, notes[rep.id] || 'Vérifié par l’association / COAPH.')}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {t(lang, { fr: 'Valider (« vérifié »)', ar: 'تأكيد («مؤكد»)', en: 'Approve ("verified")' })}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onModerate(rep.id, 'rejected', validatorName, notes[rep.id] || 'Informations insuffisantes, nouvelle visite requise.')}
                >
                  <XCircle size={16} aria-hidden="true" />
                  {t(lang, { fr: 'Demander révision', ar: 'طلب مراجعة', en: 'Request revision' })}
                </button>
              </div>
            ) : (
              <p className="rights-meta" style={{ marginTop: '0.45rem' }}>
                {rep.validatorName} : {rep.validatorNote}
              </p>
            )}
          </article>
        ))}
      </div>

      <div className="panel">
        <h2 className="section-title">{t(lang, { fr: 'Couverture Drâa-Tafilalet par province (data.gov.ma)', ar: 'تغطية أقاليم درعة-تافيلالت (data.gov.ma)', en: 'Draa-Tafilalet coverage by province (data.gov.ma)' })}</h2>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' })}</th>
                <th>COAPH</th>
                <th>{t(lang, { fr: 'Maisons de jeunes', ar: 'دور الشباب', en: 'Youth centers' })}</th>
                <th>{t(lang, { fr: 'Hôpitaux 2025', ar: 'مستشفيات', en: 'Hospitals 2025' })}</th>
                <th>BTS 2026</th>
                <th>{t(lang, { fr: 'Statut', ar: 'الحالة', en: 'Status' })}</th>
              </tr>
            </thead>
            <tbody>
              {qadirinSummary.draaProvinces.map((pr) => (
                <tr key={pr.province} className={pr.isWhiteZone ? 'row-alert' : ''}>
                  <td><strong>{lang === 'ar' ? pr.provinceAr : pr.province}</strong></td>
                  <td className="tabular">{pr.coaph}</td>
                  <td className="tabular">{pr.mjccActive}/{pr.mjcc}</td>
                  <td className="tabular">{pr.hospitals}</td>
                  <td className="tabular">{pr.bts}</td>
                  <td>
                    <span className={`status-cell ${pr.isWhiteZone ? 'status-alert' : 'status-ok'}`}>
                      {pr.isWhiteZone
                        ? t(lang, { fr: 'Zone blanche COAPH', ar: 'منطقة بيضاء', en: 'COAPH coverage gap' })
                        : t(lang, { fr: 'Couverte', ar: 'مغطاة', en: 'Covered' })}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <details className="market-method"><summary>{t(lang, { fr: 'Bilan des signalements', ar: 'حصيلة التبليغات', en: 'Report overview' })}</summary>
      <div className="metrics-row">
        <div className="metric-cell">
          <div className="metric-value alert tabular">{pending}</div>
          <div className="metric-label">{t(lang, { fr: 'Signalements « déclaré » en attente', ar: 'تبليغات بانتظار التحقق', en: 'Pending "reported" reviews' })}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-value accent tabular">{verified}</div>
          <div className="metric-label">{t(lang, { fr: 'Lieux passés en « vérifié »', ar: 'أماكن مؤكدة ميدانيًا', en: 'Places verified in the field' })}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">4</div>
          <div className="metric-label">{t(lang, { fr: 'Centres COAPH en Drâa-Tafilalet', ar: 'مراكز COAPH بدرعة-تافيلالت', en: 'COAPH centers in Draa-Tafilalet' })}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-value alert tabular">0</div>
          <div className="metric-label">{t(lang, { fr: 'COAPH à Midelt (priorité mobile)', ar: 'COAPH بميدلت (أولوية قافلة متنقلة)', en: 'COAPH in Midelt (mobile priority)' })}</div>
        </div>
      </div>

      </details>
    </section>
  );
}

import { useState } from 'react';
import { CheckCircle2, Download, ExternalLink, HardDrive, RefreshCw, Volume2 } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import { clearOfflineSnapshot, ensureOfflineSnapshot, getOfflineCacheInfo } from '../utils/offlineCache';
import type { AccessibilityReport, Lang, Metadata, SharedPassport } from '../types';
import { UI, t } from '../i18n';

interface OpenDataSystemViewProps {
  lang: Lang;
  metadata: Metadata;
  reports: AccessibilityReport[];
  passports: SharedPassport[];
  lastSyncAt: string;
  onSyncNow: () => void;
  onSpeak: (text: string) => void;
}

export default function OpenDataSystemView({
  lang,
  metadata,
  reports,
  passports,
  lastSyncAt,
  onSyncNow,
  onSpeak,
}: OpenDataSystemViewProps) {
  const [exported, setExported] = useState('');
  const [cacheInfo, setCacheInfo] = useState(() => getOfflineCacheInfo());

  const buildRepublishRows = () =>
    reports
      .filter((r) => r.status === 'verified')
      .map((r) => ({
        structure_id: r.structureId,
        structure_name: r.structureName,
        province: r.province,
        region_code: r.regionCode,
        step_free: r.q1StepFree,
        elevator_or_ground: r.q2ElevatorOrGround,
        sanitary_pmr: r.q3SanitaryPmr,
        signage_contrast: r.q4SignageContrast,
        written_or_lsm: r.q5WrittenOrLsm,
        status: r.status,
        validated_at: r.validatedAt ?? '',
        license: 'ODbL',
      }));

  const downloadJson = () => {
    const needAgg: Record<string, number> = {};
    passports.forEach((p) =>
      p.needs.forEach((n) => {
        needAgg[n] = (needAgg[n] || 0) + 1;
      })
    );
    const payload = {
      publisher: 'Qadirin · Boucle Open Data (ODbL)',
      generated_at: new Date().toISOString(),
      privacy_notice: 'Données 100 % anonymisées (Loi 09-08) : aucun nom, téléphone ni diagnostic médical.',
      verified_accessibility_places: buildRepublishRows(),
      anonymized_accommodation_needs_count: needAgg,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qadirin-opendata-odbl.json';
    a.click();
    URL.revokeObjectURL(url);
    setExported('JSON ODbL');
  };

  const downloadCsv = () => {
    const rows = buildRepublishRows();
    const header = 'structure_id,structure_name,province,region_code,step_free,elevator_or_ground,sanitary_pmr,signage_contrast,written_or_lsm,status,validated_at,license';
    const body = rows.map((r) =>
      [
        r.structure_id,
        `"${r.structure_name.replace(/"/g, '""')}"`,
        `"${r.province}"`,
        r.region_code,
        r.step_free,
        r.elevator_or_ground,
        r.sanitary_pmr,
        r.signage_contrast,
        r.written_or_lsm,
        r.status,
        r.validated_at,
        r.license,
      ].join(',')
    );
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qadirin-accessibilite-verifiee-odbl.csv';
    a.click();
    URL.revokeObjectURL(url);
    setExported('CSV ODbL');
  };

  const heading = t(lang, {
    fr: 'Système data.gov.ma : synchronisation et republication ODbL',
    ar: 'نظام data.gov.ma: المزامنة وإعادة النشر المفتوح (ODbL)',
    en: 'data.gov.ma System: sync & ODbL republication',
  });

  return (
    <section aria-labelledby="od-heading">
      <div className="view-head">
        <div>
          <h1 id="od-heading">{heading}</h1>
          <p>
            {t(lang, {
              fr: 'Qadirin importe 10 jeux officiels de data.gov.ma et referme la boucle en exportant chaque mois les fiches d’accessibilité vérifiées et les besoins anonymisés sous licence ODbL.',
              ar: 'تستورد قادرين 10 قواعد بيانات رسمية من data.gov.ma وتعيد نشر البيانات الجديدة الموثّقة شهريًا تحت نفس الرخصة ODbL.',
              en: 'Qadirin imports 10 official data.gov.ma datasets and closes the loop by exporting verified accessibility records and anonymized needs under ODbL.',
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
          <div className="metric-value accent tabular">10</div>
          <div className="metric-label">{t(lang, { fr: 'Jeux officiels data.gov.ma intégrés', ar: 'ملفات رسمية مدمجة', en: 'Official data.gov.ma datasets synced' })}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">1 414</div>
          <div className="metric-label">{t(lang, { fr: 'Structures normalisées dans l’app', ar: 'بنية رسمية منظمة', en: 'Normalized centers loaded' })}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{buildRepublishRows().length}</div>
          <div className="metric-label">{t(lang, { fr: 'Fiches vérifiées prêtes à republier', ar: 'بطاقات مؤكدة جاهزة لإعادة النشر', en: 'Verified records ready to republish' })}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">9 + 3</div>
          <div className="metric-label">{t(lang, { fr: 'Exclusions audit (SOREC + 3 MJCC DT)', ar: 'أخطاء منقاة (SOREC و3 دور شباب)', en: 'Audit exclusions (SOREC + 3 MJCC DT)' })}</div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <HardDrive size={16} aria-hidden="true" />
            {t(lang, { fr: 'Cache local hors ligne (localStorage + Service Worker)', ar: 'التخزين المحلي بدون أنترنت (localStorage + Service Worker)', en: 'Offline local cache (localStorage + Service Worker)' })}
          </strong>
          <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
            {cacheInfo.saved
              ? t(lang, {
                  fr: `Actif : ${cacheInfo.counts.structures} structures, ${cacheInfo.counts.demarches} droits, ${cacheInfo.counts.concours} concours (${cacheInfo.sizeKb} Ko sauvés sur cet appareil).`,
                  ar: `مفعّل: ${cacheInfo.counts.structures} بنية، ${cacheInfo.counts.demarches} مسطرة، ${cacheInfo.counts.concours} مباراة (${cacheInfo.sizeKb} Ko محفوظة على هذا الجهاز).`,
                  en: `Actif : ${cacheInfo.counts.structures} structures, ${cacheInfo.counts.demarches} droits, ${cacheInfo.counts.concours} concours (${cacheInfo.sizeKb} Ko sauvés sur cet appareil).`,
                })
              : t(lang, {
                  fr: 'Cache local non enregistré (ou vidé).',
                  ar: 'الذاكرة المحلية غير مفعّلة أو مفرغة.',
                  en: 'Cache local non enregistré (ou vidé).',
                })}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn-secondary" onClick={() => setCacheInfo(ensureOfflineSnapshot(true))}>
            <RefreshCw size={15} aria-hidden="true" />
            {t(lang, { fr: 'Re-sauvegarder', ar: 'إعادة الحفظ', en: 'Refresh cache' })}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              clearOfflineSnapshot();
              setCacheInfo(getOfflineCacheInfo());
            }}
          >
            {t(lang, { fr: 'Vider le cache', ar: 'تفريغ الذاكرة', en: 'Clear cache' })}
          </button>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong>{t(lang, { fr: 'Boucle Open Data (licence ODbL)', ar: 'حلقة إعادة النشر المفتوح (ODbL)', en: 'Open Data loop (ODbL license)' })}</strong>
          <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
            {t(lang, { fr: 'Dernière vérification locale :', ar: 'آخر مزامنة محلية:', en: 'Last local check:' })} {new Date(lastSyncAt).toLocaleString('fr-FR')}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn-secondary" onClick={onSyncNow}>
            <RefreshCw size={15} aria-hidden="true" />
            {t(lang, { fr: 'Vérifier les métadonnées', ar: 'فحص التحديثات', en: 'Verify metadata' })}
          </button>
          <button type="button" className="btn-secondary" onClick={downloadCsv}>
            <Download size={15} aria-hidden="true" /> CSV ODbL
          </button>
          <button type="button" className="btn-primary" onClick={downloadJson}>
            <Download size={15} aria-hidden="true" /> JSON ODbL
          </button>
        </div>
        {exported && (
          <div className="feedback-banner" style={{ width: '100%', marginTop: 0 }} role="status">
            <CheckCircle2 size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 5 }} />
            {t(lang, {
              fr: `Export ${exported} généré avec anonymisation Loi 09-08.`,
              ar: `تم تصدير ملف ${exported} بدون أي معطيات شخصية.`,
              en: `Export ${exported} généré avec anonymisation Loi 09-08.`,
            })}
          </div>
        )}
      </div>

      <div className="panel">
        <h2 className="section-title">{t(lang, { fr: 'Catalogue des 10 jeux officiels synchronisés', ar: 'قائمة الـ10 ملفات الرسمية المتزامنة', en: 'Catalog of 10 official synced datasets' })}</h2>
        <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t(lang, { fr: 'Jeu de données', ar: 'الملف', en: 'Dataset' })}</th>
                <th>{t(lang, { fr: 'Producteur', ar: 'الوزارة', en: 'Publisher' })}</th>
                <th>{t(lang, { fr: 'MAJ', ar: 'التحديث', en: 'Updated' })}</th>
                <th>{t(lang, { fr: 'Notes qualité & GPS', ar: 'الجودة وGPS', en: 'Quality & GPS notes' })}</th>
              </tr>
            </thead>
            <tbody>
              {metadata.datasets.map((ds) => (
                <tr key={ds.id}>
                  <td>
                    <a href={ds.url} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>
                      {ds.title} <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </td>
                  <td>{ds.org}</td>
                  <td className="tabular">{ds.updated}</td>
                  <td>{ds.note}</td>
                </tr>
              ))}
              {qadirinSummary.newDatasets.map((ds) => (
                <tr key={ds.id} className="row-highlight">
                  <td>
                    <a href={ds.url} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>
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

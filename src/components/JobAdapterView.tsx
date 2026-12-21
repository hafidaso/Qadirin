import { useMemo, useState } from 'react';
import { Download, Volume2 } from 'lucide-react';
import {
  ADAPTATION_RULES,
  JOB_TEMPLATES,
  NEED_OPTIONS,
  type NeedKey,
} from '../data/adaptationCatalog';
import type { Lang } from '../types';
import { UI, t } from '../i18n';

interface JobAdapterViewProps {
  lang: Lang;
  onSpeak: (text: string) => void;
}

export default function JobAdapterView({ lang, onSpeak }: JobAdapterViewProps) {
  const [jobId, setJobId] = useState<string>(JOB_TEMPLATES[0].id);
  const job = useMemo(
    () => JOB_TEMPLATES.find((j) => j.id === jobId) ?? JOB_TEMPLATES[0],
    [jobId]
  );

  const [selectedNeeds, setSelectedNeeds] = useState<NeedKey[]>(job.initialBarriers);
  const [acceptedRuleIds, setAcceptedRuleIds] = useState<string[]>([]);
  const [exportedNote, setExportedNote] = useState(false);

  const handleJobChange = (nextId: string) => {
    const nextJob = JOB_TEMPLATES.find((j) => j.id === nextId);
    if (!nextJob) return;
    setJobId(nextId);
    setSelectedNeeds(nextJob.initialBarriers);
    setAcceptedRuleIds([]);
    setExportedNote(false);
  };

  const toggleNeed = (need: NeedKey) => {
    setSelectedNeeds((prev) =>
      prev.includes(need) ? prev.filter((x) => x !== need) : [...prev, need]
    );
    setExportedNote(false);
  };

  const toggleRule = (ruleId: string) => {
    setAcceptedRuleIds((prev) =>
      prev.includes(ruleId) ? prev.filter((x) => x !== ruleId) : [...prev, ruleId]
    );
    setExportedNote(false);
  };

  const proposedRules = useMemo(
    () => ADAPTATION_RULES.filter((r) => selectedNeeds.includes(r.need)),
    [selectedNeeds]
  );

  const maxScore = useMemo(
    () => proposedRules.reduce((sum, r) => sum + r.impactWeight, 0),
    [proposedRules]
  );
  const achievedScore = useMemo(
    () =>
      proposedRules
        .filter((r) => acceptedRuleIds.includes(r.id))
        .reduce((sum, r) => sum + r.impactWeight, 0),
    [proposedRules, acceptedRuleIds]
  );
  const baseCompatibility = selectedNeeds.length === 0 ? 100 : 20;
  const adaptedPct =
    maxScore === 0
      ? 100
      : Math.min(100, Math.round(baseCompatibility + (achievedScore / maxScore) * (100 - baseCompatibility)));

  const lowCostCount = proposedRules.filter((r) => r.costTier === 'low').length;

  const acceptAllQuickWins = () => {
    const quick = proposedRules.filter((r) => r.costTier === 'low').map((r) => r.id);
    setAcceptedRuleIds((prev) => Array.from(new Set([...prev, ...quick])));
    setExportedNote(false);
  };

  const exportAdaptedOffer = () => {
    const payload = {
      title: job.title.fr,
      city: job.city,
      contract: job.contract,
      essentialMissions: job.essentialMissionsFr,
      accessibilityScorePct: adaptedPct,
      note: 'Simulation hackathon appuyée sur les normes du Guide MATNUHPV (data.gov.ma).',
      validatedAdaptations: proposedRules
        .filter((r) => acceptedRuleIds.includes(r.id))
        .map((r) => ({
          from: r.initialFr,
          to: r.adaptedFr,
          costTier: r.costTier,
          reference: r.legalRef,
        })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offre-adaptee-${job.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportedNote(true);
  };

  const heading = t(lang, {
    fr: 'Transformer une offre classique en offre accessible',
    ar: 'تحويل عرض شغل عادي إلى منصب ولوج',
    en: 'Turn a standard job posting into an accessible role',
  });

  const subtitle = t(lang, {
    fr: 'Au lieu d’attendre uniquement des candidats capables de s’adapter à des postes rigides, examinez chaque adaptation technique selon les prescriptions du Guide MATNUHPV (data.gov.ma) et la Loi 10-03.',
    ar: 'بدل انتظار المترشح ليتكيف مع منصب جامد، افحص التهيئات التقنية المقترحة وفق دليل وزارة إعداد التراب (data.gov.ma) والقانون 10-03.',
    en: 'Instead of expecting only candidates to fit rigid jobs, evaluate technical adaptations grounded in Morocco’s official MATNUHPV Accessibility Guide (data.gov.ma) and Law 10-03.',
  });

  return (
    <section aria-labelledby="adapter-heading">
      <div className="view-head">
        <div>
          <h1 id="adapter-heading">{heading}</h1>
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

      <div className="split-grid">
        <div className="panel">
          <label className="field-label" htmlFor="job-select">
            {t(lang, {
              fr: 'Choisir un poste à étudier (simulation entreprise)',
              ar: 'اختر منصبًا لدراسته (محاكاة شركة)',
              en: 'Choose a job to review (employer simulation)',
            })}
          </label>
          <select
            id="job-select"
            className="input-select"
            value={jobId}
            onChange={(e) => handleJobChange(e.target.value)}
            style={{ marginBottom: '0.85rem' }}
          >
            {JOB_TEMPLATES.map((item) => (
              <option key={item.id} value={item.id}>
                {t(lang, item.title)} ({item.city})
              </option>
            ))}
          </select>

          <p className="rights-meta" style={{ marginBottom: '0.35rem' }}>
            <strong>{job.contract}</strong> · {job.city}
          </p>
          <p style={{ fontSize: 'var(--text-sm)', marginTop: 0, marginBottom: '1rem' }}>
            {lang === 'ar' ? job.essentialMissionsAr : job.essentialMissionsFr}
          </p>

          <div className="divider-top">
            <h2 className="section-title" style={{ marginBottom: '0.35rem' }}>
              {t(lang, {
                fr: 'Besoins fonctionnels à intégrer',
                ar: 'الحاجيات الوظيفية المراد إدماجها',
                en: 'Functional needs to support',
              })}
            </h2>
            {NEED_OPTIONS.map((opt) => (
              <label key={opt.id} className="check-row">
                <input
                  type="checkbox"
                  checked={selectedNeeds.includes(opt.id)}
                  onChange={() => toggleNeed(opt.id)}
                />
                <div>
                  <strong>{t(lang, opt.label)}</strong>
                  <span>{t(lang, opt.description)}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <h2 className="section-title" style={{ margin: 0 }}>
                {t(lang, {
                  fr: `Compatibilité du poste : ${adaptedPct} %`,
                  ar: `قابلية الولوج للمنصب: ${adaptedPct}%`,
                  en: `Role accessibility score: ${adaptedPct}%`,
                })}
              </h2>
              <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
                {t(lang, {
                  fr: `Base sans aménagement : ${baseCompatibility} % · ${acceptedRuleIds.filter((id) => proposedRules.some((r) => r.id === id)).length}/${proposedRules.length} mesures validées · ${lowCostCount} ajustement(s) à faible coût.`,
                  ar: `الوضعية الأولية: ${baseCompatibility}% · ${acceptedRuleIds.filter((id) => proposedRules.some((r) => r.id === id)).length}/${proposedRules.length} تدابير معتمدة · ${lowCostCount} حلول بتكلفة منخفضة.`,
                  en: `Baseline without changes: ${baseCompatibility}% · ${acceptedRuleIds.filter((id) => proposedRules.some((r) => r.id === id)).length}/${proposedRules.length} measures validated · ${lowCostCount} low-cost quick win(s).`,
                })}
              </p>
            </div>
            <button type="button" className="btn-secondary" onClick={acceptAllQuickWins}>
              {t(lang, {
                fr: 'Valider les solutions rapides',
                ar: 'اعتماد الحلول السريعة',
                en: 'Apply quick wins',
              })}
            </button>
          </div>

          <div
            className="meter-track"
            role="progressbar"
            aria-valuenow={adaptedPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Score d'accessibilité du poste"
          >
            <div
              className={`meter-fill ${adaptedPct >= 75 ? 'ok' : ''}`}
              style={{ width: `${adaptedPct}%` }}
            />
          </div>

          <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })} style={{ marginTop: '1rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Valider', ar: 'اعتماد', en: 'Apply' })}</th>
                  <th>{t(lang, { fr: 'Organisation initiale', ar: 'التنظيم الحالي', en: 'Current setup' })}</th>
                  <th>{t(lang, { fr: 'Adaptation proposée (norme)', ar: 'التكييف المقترح (المرجع)', en: 'Proposed adaptation (standard)' })}</th>
                  <th>{t(lang, { fr: 'Effort', ar: 'التكلفة', en: 'Effort' })}</th>
                </tr>
              </thead>
              <tbody>
                {proposedRules.map((rule) => {
                  const checked = acceptedRuleIds.includes(rule.id);
                  return (
                    <tr key={rule.id} className={checked ? 'row-highlight' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRule(rule.id)}
                          aria-label={rule.adaptedFr}
                          style={{ width: 18, height: 18, accentColor: 'var(--accent)' }}
                        />
                      </td>
                      <td>{lang === 'ar' ? rule.initialAr : rule.initialFr}</td>
                      <td>
                        <strong>
                          {lang === 'fr' ? rule.adaptedFr : lang === 'ar' ? rule.adaptedAr : rule.adaptedEn}
                        </strong>
                        <div style={{ color: 'var(--ink-muted)', marginTop: 3 }}>
                          {rule.legalRef}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-cell ${
                            rule.costTier === 'low'
                              ? 'status-ok'
                              : rule.costTier === 'medium'
                              ? 'status-warn'
                              : 'status-miss'
                          }`}
                        >
                          {rule.costTier === 'low'
                            ? t(lang, { fr: 'Faible', ar: 'منخفض', en: 'Low' })
                            : rule.costTier === 'medium'
                            ? t(lang, { fr: 'Moyen', ar: 'متوسط', en: 'Medium' })
                            : t(lang, { fr: 'Structurel', ar: 'بنيوي', en: 'Structural' })}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {proposedRules.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ color: 'var(--ink-muted)' }}>
                      {t(lang, {
                        fr: 'Sélectionnez au moins un besoin fonctionnel à gauche pour afficher les adaptations réglementaires.',
                        ar: 'اختر حاجة وظيفية واحدة على الأقل لعرض التكييفات الموصى بها.',
                        en: 'Select at least one functional need on the left to view recommended standards.',
                      })}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="divider-top" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <p className="rights-meta" style={{ margin: 0 }}>
              {t(lang, {
                fr: 'Cadre technique : Loi 10-03, Décret 2-11-246, Arrêtés 2306-17 et 3146-18 (extraits du Guide MATNUHPV sur data.gov.ma).',
                ar: 'المرجع التقني: القانون 10-03، المرسوم 2-11-246، القراران 2306-17 و3146-18 (دليل وزارة إعداد التراب على data.gov.ma).',
                en: 'Technical standards: Law 10-03, Decree 2-11-246, Ministerial Orders 2306-17 & 3146-18 (MATNUHPV Guide on data.gov.ma).',
              })}
            </p>
            <button type="button" className="btn-primary" onClick={exportAdaptedOffer}>
              <Download size={16} aria-hidden="true" />
              {t(lang, {
                fr: 'Exporter l’offre adaptée (JSON)',
                ar: 'تصدير العرض المكيّف (JSON)',
                en: 'Export adapted offer (JSON)',
              })}
            </button>
          </div>
          {exportedNote && (
            <div className="feedback-banner" role="status">
              {t(lang, {
                fr: 'Fichier JSON téléchargé avec les adaptations validées et leurs références officielles.',
                ar: 'تم تحميل ملف JSON متضمناً التكييفات المعتمدة ومراجعها الرسمية.',
                en: 'JSON file downloaded with validated adaptations and legal citations.',
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

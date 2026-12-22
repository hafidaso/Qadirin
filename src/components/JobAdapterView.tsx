import { useEffect, useMemo, useRef, useState } from 'react';
import { Printer, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  ADAPTATION_RULES,
  EFFORT,
  JOB_TEMPLATES,
  NEED_OPTIONS,
  type AdaptationRule,
  type NeedKey,
} from '../data/adaptationCatalog';
import type { Lang } from '../types';
import { UI, t } from '../i18n';
import Office3D from './Office3D';

interface JobAdapterViewProps {
  lang: Lang;
  onSpeak: (text: string) => void;
}

export default function JobAdapterView({ lang, onSpeak }: JobAdapterViewProps) {
  const [jobId, setJobId] = useState(()=>new URLSearchParams(window.location.hash.split('?')[1]).get('poste')==='client-agent'?'client-agent':'admin-assistant');
  const job = useMemo(
    () => JOB_TEMPLATES.find((j) => j.id === jobId) ?? JOB_TEMPLATES[0],
    [jobId]
  );

  const [selectedNeeds, setSelectedNeeds] = useState<NeedKey[]>(job.initialBarriers);
  const [acceptedRuleIds, setAcceptedRuleIds] = useState<string[]>([]);

  const handleJobChange = (nextId: string) => {
    const nextJob = JOB_TEMPLATES.find((j) => j.id === nextId);
    if (!nextJob) return;
    run.current++;
    setJobId(nextId);
    setSelectedNeeds(nextJob.initialBarriers);
    setAcceptedRuleIds([]);
  };

  const toggleNeed = (need: NeedKey) => {
    run.current++;
    setSelectedNeeds((prev) =>
      prev.includes(need) ? prev.filter((x) => x !== need) : [...prev, need]
    );
  };

  const toggleRule = (ruleId: string) => {
    run.current++;
    setAcceptedRuleIds((prev) =>
      prev.includes(ruleId) ? prev.filter((x) => x !== ruleId) : [...prev, ruleId]
    );
  };

  const proposedRules = useMemo(
    () => ADAPTATION_RULES.filter((r) => selectedNeeds.includes(r.need)),
    [selectedNeeds]
  );

  const removed = proposedRules.filter((r) => acceptedRuleIds.includes(r.id));

  const run = useRef(0); // a new number cancels the sequence in progress
  useEffect(() => () => { run.current++; }, []);
  const adaptAll = async () => {
    const id = ++run.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAcceptedRuleIds(proposedRules.map(r=>r.id));
      return;
    }
    for (const rule of proposedRules) {
      if (run.current !== id) return;
      setAcceptedRuleIds((prev) => (prev.includes(rule.id) ? prev : [...prev, rule.id]));
      await new Promise((next) => setTimeout(next, 700));
    }
  };

  const initial = (r: AdaptationRule) => t(lang, { fr: r.initialFr, ar: r.initialAr, en: r.initialEn });
  const adapted = (r: AdaptationRule) => t(lang, { fr: r.adaptedFr, ar: r.adaptedAr, en: r.adaptedEn });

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

  const disclaimer = t(lang, {
    fr: 'Bureau fictif, pour illustrer. Une visite sur place reste nécessaire avant tous travaux. Références : Loi 10-03, Décret 2-11-246, Arrêtés 2306-17 et 3146-18 (Guide MATNUHPV, data.gov.ma).',
    ar: 'مكتب افتراضي للتوضيح. تبقى زيارة المكان ضرورية قبل أي أشغال. المراجع: القانون 10-03، المرسوم 2-11-246، القراران 2306-17 و3146-18 (دليل وزارة إعداد التراب، data.gov.ma).',
    en: 'Fictional office, for illustration. A site visit is still needed before any works. References: Law 10-03, Decree 2-11-246, Orders 2306-17 and 3146-18 (MATNUHPV Guide, data.gov.ma).',
  });

  return (
    <section aria-labelledby="adapter-heading">
      <div className="view-head no-print">
        <div>
          <p className="talent-kicker">
            {t(lang, {
              fr: 'Pour les employeurs, avant de publier une offre',
              ar: 'للمشغّلين، قبل نشر عرض الشغل',
              en: 'For employers, before posting a job',
            })}
          </p>
          <h1 id="adapter-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onSpeak(`${heading}\n${subtitle}`)}
        >
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="model office">
        <Office3D lang={lang} needs={selectedNeeds} accepted={acceptedRuleIds} onToggle={toggleRule} />

        <div className="model-panel no-print">
          <div>
            <label className="field-label" htmlFor="job-select">
              {t(lang, { fr: 'Poste à étudier (simulation)', ar: 'المنصب المدروس (محاكاة)', en: 'Job to review (simulation)' })}
            </label>
            <select id="job-select" className="input-select" value={jobId} onChange={(e) => handleJobChange(e.target.value)}>
              {JOB_TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(lang, item.title)} · {item.city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="office-count" role="status">
              {t(lang, {
                fr: `Obstacles levés : ${removed.length} sur ${proposedRules.length}`,
                ar: `العوائق التي أزيلت: ${removed.length} من ${proposedRules.length}`,
                en: `Barriers removed: ${removed.length} of ${proposedRules.length}`,
              })}
            </p>
            <div className="meter-track" aria-hidden="true">
              <div className="meter-fill" style={{ width: `${proposedRules.length ? (removed.length / proposedRules.length) * 100 : 0}%` }} />
            </div>
          </div>

          <div className="model-actions">
            {removed.length < proposedRules.length || !proposedRules.length ? (
              <button type="button" className="btn-primary" disabled={!proposedRules.length} onClick={(e) => {
                e.currentTarget.closest('.office')?.firstElementChild?.scrollIntoView({ block: 'nearest' });
                void adaptAll();
              }}>
                <Sparkles size={16} aria-hidden="true" />
                {t(lang, { fr: 'Adapter cet environnement', ar: 'هيّئ بيئة العمل', en: 'Adapt this workplace' })}
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={() => { run.current++; setAcceptedRuleIds([]); }}>
                <RotateCcw size={16} aria-hidden="true" />
                {t(lang, { fr: 'Revoir l’état actuel', ar: 'العودة إلى الوضع الحالي', en: 'Back to today’s office' })}
              </button>
            )}
            <button type="button" className="btn-secondary" disabled={!removed.length} onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" />
              {t(lang, { fr: 'Imprimer mon plan d’action', ar: 'اطبع خطة العمل', en: 'Print my action plan' })}
            </button>
          </div>

          <fieldset className="office-list">
            <legend>{t(lang, { fr: 'Mesures à prendre', ar: 'التدابير المطلوبة', en: 'Measures to take' })}</legend>
            {proposedRules.map((rule) => (
              <label key={rule.id} className="check-row">
                <input type="checkbox" checked={acceptedRuleIds.includes(rule.id)} onChange={() => toggleRule(rule.id)} />
                <div>
                  <strong>{t(lang, rule.label)}</strong>{' '}
                  <span className={`status-cell status-${EFFORT[rule.costTier].style}`}>{t(lang, EFFORT[rule.costTier].label)}</span>
                  <span>{t(lang, { fr: 'Aujourd’hui : ', ar: 'اليوم: ', en: 'Today: ' })}{initial(rule)}</span>
                  <span className="office-after">{adapted(rule)}</span>
                  <small className="rights-meta">{rule.legalRef}</small>
                </div>
              </label>
            ))}
            {!proposedRules.length && (
              <p>{t(lang, { fr: 'Choisissez au moins un besoin ci-dessous.', ar: 'اختر حاجة واحدة على الأقل أدناه.', en: 'Choose at least one need below.' })}</p>
            )}
          </fieldset>

          <fieldset className="office-list">
            <legend>{t(lang, { fr: 'Besoins à prendre en compte', ar: 'الحاجيات التي يجب مراعاتها', en: 'Needs to support' })}</legend>
            {NEED_OPTIONS.map((opt) => (
              <label key={opt.id} className="check-row">
                <input type="checkbox" checked={selectedNeeds.includes(opt.id)} onChange={() => toggleNeed(opt.id)} />
                <div>
                  <strong>{t(lang, opt.label)}</strong>
                  <span>{t(lang, opt.description)}</span>
                </div>
              </label>
            ))}
          </fieldset>

          <p className="rights-meta">{disclaimer}</p>
        </div>
      </div>

      <div className="print-only">
        <h2>{t(lang, { fr: 'Plan d’action', ar: 'خطة العمل', en: 'Action plan' })} · {t(lang, job.title)} · <bdi>{job.city}</bdi></h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>{t(lang, { fr: 'Mesure', ar: 'التدبير', en: 'Measure' })}</th>
              <th>{t(lang, { fr: 'Aujourd’hui', ar: 'اليوم', en: 'Today' })}</th>
              <th>{t(lang, { fr: 'À faire', ar: 'المطلوب', en: 'To do' })}</th>
              <th>{t(lang, { fr: 'Effort', ar: 'الجهد', en: 'Effort' })}</th>
              <th>{t(lang, { fr: 'Référence', ar: 'المرجع', en: 'Reference' })}</th>
            </tr>
          </thead>
          <tbody>
            {removed.map((rule) => (
              <tr key={rule.id}>
                <td>{t(lang, rule.label)}</td>
                <td>{initial(rule)}</td>
                <td>{adapted(rule)}</td>
                <td>{t(lang, EFFORT[rule.costTier].label)}</td>
                <td>{rule.legalRef}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{disclaimer}</p>
      </div>
    </section>
  );
}

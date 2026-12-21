import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { auditAndRewriteJobAd, type JobAuditResult } from '../utils/claudeClient';
import type { Lang } from '../types';
import { EFFORT } from '../data/adaptationCatalog';
import { UI, t } from '../i18n';

export default function EmployerAiRewriter({ lang }: { lang: Lang }) {
  const [rawAd, setRawAd] = useState(
    lang === 'en'
      ? 'Customer support agent, on-site 5 days/week on the 3rd floor, phone calls mandatory, Bachelor degree required.'
      : lang === 'ar'
      ? 'عون خدمة الزبناء، حضور إجباري 5 أيام/5 بالطابق الثالث، استقبال المكالمات الهاتفية إلزامي، إجازة مطلوبة.'
      : 'Agent de service client, présentiel strict 5 j/5 au 3e étage, téléphone obligatoire, Bac+3 exigé.'
  );
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<JobAuditResult | null>(null);

  const runAudit = async () => {
    if (!rawAd.trim() || busy) return;
    setBusy(true);
    const out = await auditAndRewriteJobAd(rawAd, lang);
    setResult(out);
    setBusy(false);
  };

  return (
    <div className="split-grid">
      <div className="panel" style={{ display: 'grid', gap: '0.75rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>
          {t(lang, {
            fr: 'Audit & réécriture inclusive d’une offre (IA)',
            ar: 'فحص وإعادة كتابة إعلان العمل (ذكاء اصطناعي)',
            en: 'AI job-ad barrier audit & inclusive rewrite',
          })}
        </h2>
        <p className="rights-meta" style={{ margin: 0 }}>
          {t(lang, {
            fr: 'Collez une offre classique : Claude identifie les barrières non essentielles, propose une version inclusive et indique l’effort de chaque aménagement (Loi 10-03).',
            ar: 'الصق أي إعلان عمل عادي: يكتشف Claude العوائق غير الضرورية، ويعيد كتابته بصيغة دامجة مع بيان الجهد اللازم لكل تهيئة (القانون 10-03).',
            en: 'Paste any standard job ad: Claude flags unnecessary barriers, rewrites it inclusively, and shows the effort of each adjustment (Law 10-03).',
          })}
        </p>
        <textarea className="input-text" rows={6} value={rawAd} onChange={(e) => setRawAd(e.target.value)} />
        <p className="rights-meta">{t(lang, UI.aiNotice)}</p>
        <button type="button" className="btn-primary" disabled={busy || !rawAd.trim()} onClick={() => void runAudit()}>
          <Sparkles size={16} aria-hidden="true" />
          {busy
            ? t(lang, { fr: 'Analyse en cours…', ar: 'جاري التحليل…', en: 'Auditing…' })
            : t(lang, { fr: 'Analyser et réécrire l’offre', ar: 'فحص وإعادة كتابة الإعلان', en: 'Audit & rewrite ad' })}
        </button>
      </div>

      <div className="panel">
        {!result ? (
          <p className="rights-meta" style={{ margin: 0 }}>
            {t(lang, {
              fr: 'Lancez l’analyse à gauche pour voir les obstacles détectés, la nouvelle annonce inclusive et l’effort demandé.',
              ar: 'اضغط على زر الفحص لعرض العوائق المكتشفة، والنسخة الدامجة، والجهد المطلوب.',
              en: 'Run the audit on the left to view detected barriers, the inclusive rewrite, and the effort needed.',
            })}
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <span className={`status-cell ${result.mode === 'claude' ? 'status-ok' : 'status-warn'}`}>
                {result.mode === 'claude' ? 'Claude API live' : t(lang, { fr: 'Mode local (ajoutez ANTHROPIC_API_KEY)', ar: 'وضع محلي (أضف ANTHROPIC_API_KEY)', en: 'Local mode (add ANTHROPIC_API_KEY)' })}
              </span>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.35rem' }}>{t(lang, { fr: 'Obstacles détectés', ar: 'العوائق المكتشفة', en: 'Barriers detected' })}</h3>
              <ul style={{ margin: 0, paddingInlineStart: '1.2rem' }}>
                {result.barriers.map((b, i) => (
                  <li key={i} style={{ marginBottom: '0.25rem' }}>{b}</li>
                ))}
              </ul>
            </div>
            <div className="divider-top">
              <h3 style={{ margin: '0 0 0.35rem' }}>{t(lang, { fr: 'Version inclusive proposée', ar: 'النسخة الدامجة المقترحة', en: 'Proposed inclusive version' })}</h3>
              <div className="caveat-note" style={{ whiteSpace: 'pre-wrap', marginTop: 0 }}>{result.rewrittenAd}</div>
            </div>
            {result.adaptations.length > 0 && (
              <div className="divider-top">
                <h3 style={{ margin: '0 0 0.35rem' }}>{t(lang, { fr: 'Aménagements proposés', ar: 'التهيئات المقترحة', en: 'Proposed adjustments' })}</h3>
                <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t(lang, { fr: 'Action', ar: 'الإجراء', en: 'Action' })}</th>
                        <th>{t(lang, { fr: 'Effort', ar: 'الجهد', en: 'Effort' })}</th>
                        <th>{t(lang, { fr: 'Référence', ar: 'المرجع', en: 'Reference' })}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.adaptations.map((a, i) => (
                        <tr key={i}>
                          <td>{a.action}</td>
                          <td>{a.effort && <span className={`status-cell status-${EFFORT[a.effort].style}`}>{t(lang, EFFORT[a.effort].label)}</span>}</td>
                          <td>{a.reference}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { generatePolicyBrief } from '../utils/claudeClient';
import type { Lang } from '../types';
import { t } from '../i18n';

interface DeciderPolicyBriefProps {
  lang: Lang;
  verifiedReports: number;
  declaredReports: number;
  rampMissing: number;
  sanitaryMissing: number;
  lsmMissing: number;
  passportsCount: number;
}

export default function DeciderPolicyBrief(props: DeciderPolicyBriefProps) {
  const { lang } = props;
  const [busy, setBusy] = useState(false);
  const [brief, setBrief] = useState('');
  const [mode, setMode] = useState<'claude' | 'local' | ''>('');

  const run = async () => {
    setBusy(true);
    const out = await generatePolicyBrief(
      {
        verifiedReports: props.verifiedReports,
        declaredReports: props.declaredReports,
        rampMissing: props.rampMissing,
        sanitaryMissing: props.sanitaryMissing,
        lsmMissing: props.lsmMissing,
        passportsCount: props.passportsCount,
      },
      lang
    );
    setBrief(out.text);
    setMode(out.mode);
    setBusy(false);
  };

  const downloadMd = () => {
    const blob = new Blob([brief], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qadirin-policy-brief-${lang}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="panel" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h2 className="section-title" style={{ margin: 0 }}>
            {t(lang, {
              fr: 'Note stratégique automatisée (Policy Brief IA)',
              ar: 'مذكرة قرار رسمية تلقائية (Policy Brief)',
              en: 'One-click strategic Policy Brief (AI)',
            })}
          </h2>
          <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
            {t(lang, {
              fr: 'Synthétise Midelt, Tanger-Tétouan, les concours et les signaux anonymisés pour la décision publique.',
              ar: 'يلخّص معطيات ميدلت وطنجة-تطوان والمباريات والإشارات المجهولة لصناع القرار.',
              en: 'Synthesizes Midelt, Tangier-Tetouan, exams, and anonymized signals into an executive memo.',
            })}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => void run()}>
            <Sparkles size={15} aria-hidden="true" />
            {busy
              ? t(lang, { fr: 'Génération…', ar: 'جاري الإعداد…', en: 'Generating…' })
              : t(lang, { fr: 'Générer la note', ar: 'توليد المذكرة', en: 'Generate brief' })}
          </button>
          {brief && (
            <button type="button" className="btn-secondary" onClick={downloadMd}>
              <Download size={15} aria-hidden="true" />
              Markdown
            </button>
          )}
        </div>
      </div>

      {brief && (
        <div className="divider-top">
          <span className={`status-cell ${mode === 'claude' ? 'status-ok' : 'status-warn'}`} style={{ marginBottom: '0.65rem' }}>
            {mode === 'claude' ? 'Claude API live' : t(lang, { fr: 'Synthèse locale (ajoutez ANTHROPIC_API_KEY)', ar: 'ملخص محلي (أضف ANTHROPIC_API_KEY)', en: 'Local brief (add ANTHROPIC_API_KEY)' })}
          </span>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0, lineHeight: 1.6 }}>{brief}</pre>
        </div>
      )}
    </div>
  );
}

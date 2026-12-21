import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, ExternalLink, Mic, Send, Sparkles, Volume2 } from 'lucide-react';
import { ALL_SKILLS, NEED_OPTIONS } from '../data/adaptationCatalog';
import { extractPassportFromText } from '../utils/claudeClient';
import type { Lang, SharedPassport } from '../types';
import { UI, t } from '../i18n';

interface QrPassportViewProps {
  lang: Lang;
  passports: SharedPassport[];
  onSavePassport: (p: SharedPassport) => void;
  onSpeakClip: (clipId: string, fallback: string) => void;
}

export default function QrPassportView({
  lang,
  passports,
  onSavePassport,
  onSpeakClip,
}: QrPassportViewProps) {
  const existing = passports[0];
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState(existing?.candidateDisplayName ?? 'Hiba (Ouarzazate)');
  const [city, setCity] = useState(existing?.city ?? 'Ouarzazate');
  const [diplomaLabel, setDiplomaLabel] = useState(
    existing?.diplomaLabel ?? 'Bac+1 · Faculté Polydisciplinaire de Ouarzazate'
  );
  const [skills, setSkills] = useState<string[]>(
    existing?.skills ?? ['Excel', 'Gestion administrative', 'Communication écrite']
  );
  const [needs, setNeeds] = useState<string[]>(
    existing?.needs ?? ['mobility_ramp', 'sanitary_pmr', 'flexible_remote']
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [shareEnabled, setShareEnabled] = useState(existing?.shareEnabled ?? true);
  const [qrSvg, setQrSvg] = useState('');
  const [sentFeedback, setSentFeedback] = useState(false);
  const [copied, setCopied] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiBadge, setAiBadge] = useState('');

  const runAiFill = async () => {
    if (!aiText.trim() || aiBusy) return;
    setAiBusy(true);
    const out = await extractPassportFromText(aiText, lang);
    setSkills(out.skills);
    setNeeds(out.needs);
    setNote(out.note);
    setAiBadge(
      out.mode === 'claude'
        ? t(lang, { fr: 'Rempli par Claude API (sans diagnostic médical)', ar: 'تم الملء عبر Claude API (بلا تشخيص طبي)', en: 'Auto-filled by Claude API (no medical data)' })
        : t(lang, { fr: 'Pré-rempli localement (ajoutez ANTHROPIC_API_KEY pour Claude en direct)', ar: 'ملء محلي ذكي (أضف ANTHROPIC_API_KEY لتفعيل Claude)', en: 'Local smart fill (add ANTHROPIC_API_KEY for live Claude)' })
    );
    setStep(3);
    setAiBusy(false);
  };

  const dictateStory = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void };
      webkitSpeechRecognition?: new () => { lang: string; start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;
    const r = new Rec();
    r.lang = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-MA';
    r.onresult = (e) => setAiText(e.results[0][0].transcript);
    r.start();
  };

  const activePassportId = existing?.id ?? 'qdr-hiba-01';
  const shareUrl = `${window.location.origin}/#/passport/${activePassportId}`;

  useEffect(() => {
    QRCode.toString(shareUrl, { type: 'svg', margin: 1, width: 152, color: { dark: '#0f2933', light: '#ffffff' } })
      .then((svg) => setQrSvg(svg))
      .catch(() => setQrSvg(''));
  }, [shareUrl]);

  const toggleSkill = (sk: string) => {
    setSkills((p) => (p.includes(sk) ? p.filter((x) => x !== sk) : [...p, sk]));
  };

  const toggleNeed = (id: string) => {
    setNeeds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  const buildWhatsappMessage = () => {
    const needLabels = needs
      .map((id) => NEED_OPTIONS.find((n) => n.id === id)?.label[lang])
      .filter(Boolean)
      .join(', ');
    if (lang === 'en') {
      return `Hello, here is my Qadirin Accommodation Passport (${name}, ${city}). Skills: ${skills.join(', ')}. Workplace needs (no medical diagnosis): ${needLabels}. Direct link: ${shareUrl}`;
    }
    return `Bonjour, voici mon Passeport Qadirin (${name}, ${city}). Compétences : ${skills.join(', ')}. Besoins pratiques (sans diagnostic médical) : ${needLabels}. Lien direct : ${shareUrl}`;
  };

  const handleSave = () => {
    const responses: SharedPassport['needResponses'] = {};
    needs.forEach((n) => {
      responses[n] = existing?.needResponses[n] ?? 'pending';
    });
    onSavePassport({
      id: activePassportId,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      candidateDisplayName: name.trim() || 'Hiba',
      city: city.trim() || 'Ouarzazate',
      diplomaLabel: diplomaLabel.trim(),
      skills,
      needs,
      note: note.trim(),
      targetEmployerId: 'emp-draa-tech',
      shareEnabled,
      employerStatus: existing?.employerStatus ?? 'reviewing',
      employerReply: existing?.employerReply ?? '',
      needResponses: responses,
    });
    setSentFeedback(true);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsappMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const heading = t(lang, {
    fr: 'Mon passeport QR en 3 étapes simples',
    ar: 'جواز QR في 3 خطوات بسيطة',
    en: 'My QR passport in 3 simple steps',
  });

  const subtitle = t(lang, {
    fr: 'Sans dossier médical : seulement vos compétences et ce qui facilite votre accueil au travail.',
    ar: 'بدون ملف طبي: فقط مهاراتك وما يسهّل استقبالك في مكان العمل.',
    en: 'No medical file required: share only your skills and practical workplace needs.',
  });

  const stepLabels = [
    { n: 1 as const, label: { fr: '1. Qui je suis', ar: '1. اسمي ومدينتي', en: '1. About me' } },
    { n: 2 as const, label: { fr: '2. Ce que je sais faire', ar: '2. مهاراتي', en: '2. My skills' } },
    { n: 3 as const, label: { fr: '3. Mes besoins', ar: '3. حاجياتي', en: '3. My needs' } },
  ];

  return (
    <section aria-labelledby="pass-heading">
      <div className="view-head">
        <div>
          <h1 id="pass-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeakClip('passport_intro', `${heading}. ${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="split-grid">
        <div className="panel">
          <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
            <label className="field-label" htmlFor="ai-story" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Sparkles size={15} aria-hidden="true" />
              {t(lang, {
                fr: 'Remplissage rapide IA (écrivez ou dictez 2 phrases)',
                ar: 'ملء تلقائي بالذكاء الاصطناعي (اكتب أو احكِ جملتين)',
                en: 'Quick AI auto-fill (type or speak 2 sentences)',
              })}
            </label>
            <textarea
              id="ai-story"
              className="input-text"
              rows={2}
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              placeholder={t(lang, {
                fr: 'Ex. Je maîtrise Excel et l’écrit, j’utilise un fauteuil roulant et je cherche du télétravail.',
                ar: 'مثال: أتقن إكسيل والكتابة، أستعمل كرسيًا متحركًا وأبحث عن عمل عن بُعد.',
                en: 'e.g. I know Excel and email support, use a wheelchair, and prefer hybrid work.',
              })}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="button" className="btn-secondary" onClick={dictateStory}>
                <Mic size={15} aria-hidden="true" />
                {t(lang, { fr: 'Dicter', ar: 'إملاء', en: 'Dictate' })}
              </button>
              <button type="button" className="btn-primary" disabled={aiBusy || !aiText.trim()} onClick={() => void runAiFill()}>
                <Sparkles size={15} aria-hidden="true" />
                {aiBusy
                  ? t(lang, { fr: 'Analyse…', ar: 'تحليل…', en: 'Analyzing…' })
                  : t(lang, { fr: 'Générer mon passeport', ar: 'ملء الجواز تلقائيًا', en: 'Auto-fill passport' })}
              </button>
            </div>
            {aiBadge && <div className="feedback-banner" role="status">{aiBadge}</div>}
          </div>

          <div className="wizard-steps" role="group" aria-label="Passport steps">
            {stepLabels.map((sl) => (
              <button
                key={sl.n}
                type="button"
                className={`wizard-step-btn ${step === sl.n ? 'is-active' : ''}`}
                aria-current={step === sl.n ? 'step' : undefined}
                onClick={() => setStep(sl.n)}
              >
                {t(lang, sl.label)}
              </button>
            ))}
          </div>

          {step === 1 && (
            <div style={{ display: 'grid', gap: '0.85rem', marginTop: '1rem' }}>
              <div>
                <label className="field-label" htmlFor="p-name">{t(lang, { fr: 'Mon prénom ou pseudonyme', ar: 'الاسم أو اللقب', en: 'First name or nickname' })}</label>
                <input id="p-name" className="input-text" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="p-city">{t(lang, { fr: 'Ma ville', ar: 'المدينة', en: 'City' })}</label>
                <input id="p-city" className="input-text" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="p-dip">{t(lang, { fr: 'Ma formation (ou « sans diplôme »)', ar: 'الدراسة (أو «بدون دبلوم»)', en: 'Education (or "no degree")' })}</label>
                <input id="p-dip" className="input-text" value={diplomaLabel} onChange={(e) => setDiplomaLabel(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn-primary" onClick={() => setStep(2)}>
                  {t(lang, { fr: 'Suivant : mes compétences', ar: 'التالي: مهاراتي', en: 'Next: my skills' })}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ marginTop: '1rem' }}>
              <p className="rights-meta" style={{ marginTop: 0 }}>
                {t(lang, { fr: 'Cochez tout ce que vous savez faire :', ar: 'اختر المهارات التي تتقنها:', en: 'Select everything you can do:' })}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.2rem 0.75rem' }}>
                {ALL_SKILLS.map((sk) => (
                  <label key={sk} className="check-row" style={{ padding: '0.5rem 0', borderBottom: 0 }}>
                    <input type="checkbox" checked={skills.includes(sk)} onChange={() => toggleSkill(sk)} />
                    <span><strong>{sk}</strong></span>
                  </label>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', gap: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  {t(lang, { fr: 'Retour', ar: 'رجوع', en: 'Back' })}
                </button>
                <button type="button" className="btn-primary" onClick={() => setStep(3)}>
                  {t(lang, { fr: 'Suivant : mes besoins', ar: 'التالي: حاجياتي', en: 'Next: my needs' })}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ marginTop: '1rem' }}>
              {NEED_OPTIONS.map((opt) => (
                <label key={opt.id} className="check-row" style={{ padding: '0.55rem 0' }}>
                  <input type="checkbox" checked={needs.includes(opt.id)} onChange={() => toggleNeed(opt.id)} />
                  <div>
                    <strong>{t(lang, opt.label)}</strong>
                    <span>{t(lang, opt.description)}</span>
                  </div>
                </label>
              ))}
              <div style={{ marginTop: '0.85rem' }}>
                <label className="field-label" htmlFor="p-note">{t(lang, { fr: 'Un petit mot (facultatif)', ar: 'رسالة قصيرة (اختياري)', en: 'Short note (optional)' })}</label>
                <textarea id="p-note" className="input-text" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
              <label className="check-row" style={{ marginTop: '0.35rem' }}>
                <input type="checkbox" checked={shareEnabled} onChange={() => setShareEnabled((v) => !v)} />
                <span>{t(lang, { fr: 'Autoriser l’employeur à lire mon passeport QR', ar: 'السماح للشركة بقراءة جوازي', en: 'Allow the employer to view my QR passport' })}</span>
              </label>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: '1rem', gap: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  {t(lang, { fr: 'Retour', ar: 'رجوع', en: 'Back' })}
                </button>
                <button type="button" className="btn-primary" onClick={handleSave}>
                  <Send size={16} aria-hidden="true" />
                  {t(lang, { fr: 'Enregistrer et envoyer', ar: 'حفظ وإرسال للشركة', en: 'Save & send to employer' })}
                </button>
              </div>
              {sentFeedback && (
                <div className="feedback-banner" role="status">
                  <CheckCircle2 size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 5 }} />
                  {t(lang, {
                    fr: 'Passeport envoyé ! Ouvrez « Employeur » (#/employeur) pour voir et répondre.',
                    ar: 'تم إرسال جوازك! افتح حساب الشركة (#/employeur) للرد.',
                    en: 'Passport sent! Open the Employer portal (#/employeur) to review and reply.',
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '1.15rem', alignItems: 'center' }}>
            {qrSvg && (
              <div className="qr-box">
                <div dangerouslySetInnerHTML={{ __html: qrSvg }} aria-label="Passport QR code" />
                <span className="tabular" style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>{activePassportId}</span>
              </div>
            )}
            <div style={{ flex: '1 1 200px', display: 'grid', gap: '0.55rem' }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                {t(lang, { fr: 'Mon code QR prêt à partager', ar: 'كود QR جاهز للمشاركة', en: 'Your QR code ready to share' })}
              </h2>
              <p className="rights-meta" style={{ margin: 0, wordBreak: 'break-all' }}>{shareUrl}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={copyMessage}>
                  <Copy size={15} aria-hidden="true" />
                  {copied
                    ? t(lang, { fr: 'Copié !', ar: 'تم النسخ!', en: 'Copied!' })
                    : t(lang, { fr: 'Copier', ar: 'نسخ', en: 'Copy message' })}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(buildWhatsappMessage())}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  WhatsApp <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {existing && (
            <div className="panel">
              <h2 className="section-title">{t(lang, { fr: 'Réponse de l’employeur', ar: 'رد الشركة', en: 'Employer response' })}</h2>
              <span
                className={`status-cell ${
                  existing.employerStatus === 'ready_interview'
                    ? 'status-ok'
                    : existing.employerStatus === 'adapting'
                    ? 'status-warn'
                    : 'status-miss'
                }`}
              >
                {existing.employerStatus === 'ready_interview'
                  ? t(lang, { fr: 'Prêt pour entretien adapté', ar: 'جاهز لمقابلة مهيأة', en: 'Ready for adapted interview' })
                  : existing.employerStatus === 'adapting'
                  ? t(lang, { fr: 'Aménagement en cours', ar: 'جاري تكييف المنصب', en: 'Adapting workspace' })
                  : t(lang, { fr: 'En cours d’examen', ar: 'قيد المراجعة', en: 'Under review' })}
              </span>
              {existing.employerReply && (
                <p className="caveat-note" style={{ marginTop: '0.75rem' }}>{existing.employerReply}</p>
              )}
              <div className="divider-top" style={{ marginTop: '0.85rem' }}>
                <a href="#/jeune/offres" className="btn-secondary" style={{ textDecoration: 'none' }}>
                  {t(lang, { fr: 'Voir les offres et concours →', ar: 'تصفح فرص الشغل والمباريات ←', en: 'Browse jobs & public exams →' })}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

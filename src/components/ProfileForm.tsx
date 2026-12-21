import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Mic, Plus, Sparkles, Trash2 } from 'lucide-react';
import { ALL_SKILLS, NEED_OPTIONS, skillLabel } from '../data/adaptationCatalog';
import { AGE_RANGES, EDUCATION_LEVELS, FILLED_BY, LANGUAGES, WORK_MODES } from '../data/profileOptions';
import { regionalStats } from '../data/qadirinData';
import { extractPassportFromText } from '../utils/claudeClient';
import { profileOf } from '../utils/cv';
import { t, type TrText } from '../i18n';
import type { CandidateProfile, Lang, SharedPassport, WorkExperience } from '../types';

interface ProfileFormProps {
  lang: Lang;
  existing?: SharedPassport;
  inAccount: boolean; // saved in the person's account, otherwise on this device only
  onSave: (p: SharedPassport) => Promise<boolean>;
}

const STEPS: TrText[] = [
  { fr: 'Moi', ar: 'معلوماتي', en: 'About me' },
  { fr: 'Études et langues', ar: 'الدراسة واللغات', en: 'Education & languages' },
  { fr: 'Compétences et expérience', ar: 'المهارات والتجربة', en: 'Skills & experience' },
  { fr: 'Travail recherché', ar: 'العمل المطلوب', en: 'Job wanted' },
  { fr: 'Aménagements utiles', ar: 'التهيئة اللازمة', en: 'Useful adjustments' },
  { fr: 'Mes accords', ar: 'موافقاتي', en: 'My consent' },
];
const LAST = STEPS.length - 1;
const MAX_EXPERIENCES = 8;

const blankPassport = (): SharedPassport => ({
  id: `qdr-${Date.now().toString(36)}`,
  createdAt: new Date().toISOString(),
  candidateDisplayName: '',
  city: '',
  diplomaLabel: '',
  skills: [],
  needs: [],
  note: '',
  targetEmployerId: 'emp-draa-tech',
  shareEnabled: false,
  employerStatus: 'reviewing',
  employerReply: '',
  needResponses: {},
  origin: 'mine',
});

interface Recognition {
  lang: string;
  start: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export default function ProfileForm({ lang, existing, inAccount, onSave }: ProfileFormProps) {
  const [form, setForm] = useState<SharedPassport>(() => existing ?? blankPassport());
  const [step, setStep] = useState(0);
  const [saveState, setSaveState] = useState<'' | 'saving' | 'saved' | 'failed'>('');
  const edits = useRef(0);
  const [nameMissing, setNameMissing] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);

  const profile = profileOf(form);
  const patch = (p: Partial<SharedPassport>) => {
    setForm((f) => ({ ...f, ...p }));
    edits.current += 1;
    setSaveState('');
  };
  const patchProfile = (p: Partial<CandidateProfile>) => patch({ profile: { ...profile, ...p } });
  const patchExperience = (i: number, p: Partial<WorkExperience>) =>
    patchProfile({ experiences: profile.experiences.map((e, n) => (n === i ? { ...e, ...p } : e)) });

  useEffect(() => {
    if (firstRender.current) firstRender.current = false;
    else headingRef.current?.focus();
  }, [step]);

  const save = (): boolean => {
    if (!form.candidateDisplayName.trim()) {
      setNameMissing(true);
      setStep(0);
      setTimeout(() => nameRef.current?.focus());
      return false;
    }
    const saving = ++edits.current;
    setSaveState('saving');
    void onSave({
      ...form,
      candidateDisplayName: form.candidateDisplayName.trim(),
      city: form.city.trim(),
      profile: { ...profile, experiences: profile.experiences.filter((e) => e.role.trim() || e.description.trim()) },
      needResponses: Object.fromEntries(form.needs.map((n) => [n, form.needResponses[n] ?? 'pending'])),
    }).then((ok) => {
      // Ignore the answer if the person has typed something since.
      if (saving === edits.current) setSaveState(ok ? 'saved' : 'failed');
    });
    return true;
  };

  // Every move between steps saves, so the form can be finished later.
  const goTo = (next: number) => {
    if (next !== step && save()) setStep(next);
  };

  const win = window as unknown as Record<string, (new () => Recognition) | undefined>;
  const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  const dictate = () => {
    if (!SpeechRec) return;
    const r = new SpeechRec();
    r.lang = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-MA';
    r.onresult = (e) => setAiText(e.results[0][0].transcript);
    r.start();
  };

  const runAiFill = async () => {
    if (!aiText.trim() || aiBusy) return;
    setAiBusy(true);
    const out = await extractPassportFromText(aiText, lang);
    setForm((f) => ({
      ...f,
      skills: [...new Set([...f.skills, ...out.skills])],
      needs: [...new Set([...f.needs, ...out.needs])],
    }));
    edits.current += 1;
    setSaveState('');
    setAiMessage(
      out.skills.length || out.needs.length
        ? t(lang, { fr: 'Ce qui a été reconnu est coché, ici et à l’étape 5. Vérifiez avant de continuer.', ar: 'وضعنا علامة على ما تعرّفنا عليه، هنا وفي الخطوة 5. راجعه قبل المتابعة.', en: 'What we recognised is ticked, here and in step 5. Please check it before continuing.' })
        : t(lang, { fr: 'Rien n’a été reconnu. Cochez vos compétences ci-dessous.', ar: 'لم نتعرّف على شيء. اختر مهاراتك من القائمة أسفله.', en: 'Nothing was recognised. Please tick your skills below.' })
    );
    setAiBusy(false);
  };

  const choose = t(lang, { fr: 'Choisir…', ar: 'اختر…', en: 'Choose…' });
  const select = (id: string, label: TrText, value: string, options: Record<string, TrText>, onChange: (v: string) => void) => (
    <div>
      <label className="field-label" htmlFor={id}>{t(lang, label)}</label>
      <select id={id} className="input-select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{choose}</option>
        {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{t(lang, v)}</option>)}
      </select>
    </div>
  );
  const text = (id: string, label: TrText, value: string, maxLength: number, onChange: (v: string) => void, placeholder?: TrText) => (
    <div>
      <label className="field-label" htmlFor={id}>{t(lang, label)}</label>
      <input id={id} className="input-text" value={value} maxLength={maxLength} placeholder={placeholder && t(lang, placeholder)} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
  const check = (key: string, checked: boolean, onChange: () => void, label: string, hint?: string) => (
    <label key={key} className="check-row">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <div>
        <strong>{label}</strong>
        {hint && <span>{hint}</span>}
      </div>
    </label>
  );

  return (
    <div className="panel profile-wizard">
      <div className="wizard-progress" aria-hidden="true"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
      <div className="wizard-steps" role="group" aria-label={t(lang, { fr: 'Étapes du formulaire', ar: 'خطوات الاستمارة', en: 'Form steps' })}>
        {STEPS.map((label, i) => (
          <button key={i} type="button" className={`wizard-step-btn ${step === i ? 'is-active' : ''}`} aria-current={step === i ? 'step' : undefined} onClick={() => goTo(i)}>
            {i + 1}. {t(lang, label)}
          </button>
        ))}
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="section-title" style={{ marginTop: '1rem', outline: 'none' }}>
        {t(lang, { fr: `Étape ${step + 1} sur 6`, ar: `الخطوة ${step + 1} من 6`, en: `Step ${step + 1} of 6` })} : {t(lang, STEPS[step])}
      </h2>

      <div className="form-stack">
        {step === 0 && (
          <>
            <div>
              <label className="field-label" htmlFor="p-name">{t(lang, { fr: 'Mon nom (obligatoire)', ar: 'اسمي (ضروري)', en: 'My name (required)' })}</label>
              <input id="p-name" ref={nameRef} className="input-text" autoComplete="name" value={form.candidateDisplayName} maxLength={60} required aria-invalid={nameMissing} aria-describedby={nameMissing ? 'p-name-err' : undefined} onChange={(e) => { patch({ candidateDisplayName: e.target.value }); setNameMissing(false); }} />
              {nameMissing && <p id="p-name-err" role="alert" style={{ margin: '0.35rem 0 0', color: 'var(--alert-fg)' }}>{t(lang, { fr: 'Écrivez votre nom pour enregistrer et continuer.', ar: 'اكتب اسمك للحفظ والمتابعة.', en: 'Enter your name to save and continue.' })}</p>}
            </div>
            {select('p-by', { fr: 'Qui remplit ce formulaire ?', ar: 'من يملأ هذه الاستمارة؟', en: 'Who is filling in this form?' }, profile.filledBy, FILLED_BY, (v) => patchProfile({ filledBy: v }))}
            {select('p-age', { fr: 'Mon âge', ar: 'عمري', en: 'My age' }, profile.ageRange, AGE_RANGES, (v) => patchProfile({ ageRange: v }))}
            {profile.ageRange === 'u18' && (
              <p className="caveat-note warn" role="status" style={{ margin: 0 }}>
                {t(lang, { fr: 'Remplissez ce formulaire avec un parent ou un tuteur.', ar: 'املأ هذه الاستمارة مع أحد والديك أو ولي أمرك.', en: 'Please fill in this form with a parent or guardian.' })}
              </p>
            )}
            {select('p-region', { fr: 'Ma région', ar: 'جهتي', en: 'My region' }, profile.regionCode, Object.fromEntries(regionalStats.regions.map((r) => [r.code, { fr: r.nameFr, ar: r.nameAr, en: r.nameFr }])), (v) => patchProfile({ regionCode: v }))}
            {text('p-city', { fr: 'Ma ville ou mon village', ar: 'مدينتي أو قريتي', en: 'My town or village' }, form.city, 60, (v) => patch({ city: v }))}
            <div>
              <label className="field-label" htmlFor="p-phone">{t(lang, { fr: 'Mon téléphone (jamais montré aux entreprises sans mon accord)', ar: 'هاتفي (لا يظهر للشركات دون موافقتي)', en: 'My phone (never shown to companies without my consent)' })}</label>
              <input id="p-phone" type="tel" dir="ltr" autoComplete="tel" className="input-text" value={profile.phone} maxLength={20} onChange={(e) => patchProfile({ phone: e.target.value })} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            {select('p-edu', { fr: 'Mon niveau d’études', ar: 'مستواي الدراسي', en: 'My education level' }, profile.educationLevel, EDUCATION_LEVELS, (v) => patchProfile({ educationLevel: v }))}
            {text('p-dip', { fr: 'Diplôme ou formation (facultatif)', ar: 'الدبلوم أو التكوين (اختياري)', en: 'Degree or training (optional)' }, form.diplomaLabel, 120, (v) => patch({ diplomaLabel: v }), { fr: 'Ex. Technicien en informatique, OFPPT, 2023', ar: 'مثال: تقني في المعلوميات، OFPPT، 2023', en: 'e.g. IT technician, OFPPT, 2023' })}
            <fieldset className="plain-fieldset">
              <legend className="field-label">{t(lang, { fr: 'Les langues que j’utilise', ar: 'اللغات التي أستعملها', en: 'Languages I use' })}</legend>
              <div className="check-columns">
                {Object.entries(LANGUAGES).map(([id, label]) => check(id, profile.languages.includes(id), () => patchProfile({ languages: toggle(profile.languages, id) }), t(lang, label)))}
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="field-label" htmlFor="ai-story">
                {t(lang, { fr: 'Pour aller plus vite : racontez en 2 phrases ce que vous savez faire (facultatif)', ar: 'لتسريع الملء: احكِ في جملتين ما تتقنه (اختياري)', en: 'To go faster: describe in 2 sentences what you can do (optional)' })}
              </label>
              <textarea id="ai-story" className="input-text" rows={2} value={aiText} maxLength={600} onChange={(e) => setAiText(e.target.value)} />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                {SpeechRec && (
                  <button type="button" className="btn-secondary" onClick={dictate}>
                    <Mic size={15} aria-hidden="true" />
                    {t(lang, { fr: 'Dicter', ar: 'تحدّث بدل الكتابة', en: 'Dictate' })}
                  </button>
                )}
                <button type="button" className="btn-secondary" disabled={aiBusy || !aiText.trim()} onClick={() => void runAiFill()}>
                  <Sparkles size={15} aria-hidden="true" />
                  {aiBusy ? t(lang, { fr: 'Analyse…', ar: 'جارٍ التحليل…', en: 'Analysing…' }) : t(lang, { fr: 'Cocher pour moi', ar: 'املأ بدلًا عني', en: 'Tick for me' })}
                </button>
              </div>
              {aiMessage && <div className="feedback-banner" role="status">{aiMessage}</div>}
            </div>
            <fieldset className="plain-fieldset">
              <legend className="field-label">{t(lang, { fr: 'Ce que je sais faire', ar: 'ما أتقنه', en: 'What I can do' })}</legend>
              <div className="check-columns">
                {ALL_SKILLS.map((sk) => check(sk, form.skills.includes(sk), () => patch({ skills: toggle(form.skills, sk) }), skillLabel(lang, sk)))}
              </div>
            </fieldset>
            <div>
              <h3 className="field-label">{t(lang, { fr: 'Mes expériences', ar: 'تجاربي', en: 'My experience' })}</h3>
              <p className="rights-meta">{t(lang, { fr: 'Tout compte : emploi, stage, bénévolat, aide dans un commerce familial, travail à la maison.', ar: 'كل شيء مهم: عمل، تدريب، تطوع، مساعدة في متجر العائلة، عمل من المنزل.', en: 'Everything counts: jobs, internships, volunteering, helping in a family shop, work from home.' })}</p>
              {profile.experiences.map((exp, i) => (
                <fieldset key={i} className="plain-fieldset form-stack experience-block">
                  <legend className="field-label">{t(lang, { fr: `Expérience ${i + 1}`, ar: `التجربة ${i + 1}`, en: `Experience ${i + 1}` })}</legend>
                  {text(`x-role-${i}`, { fr: 'Mon rôle', ar: 'دوري', en: 'My role' }, exp.role, 80, (v) => patchExperience(i, { role: v }), { fr: 'Ex. Vendeuse, stagiaire, bénévole', ar: 'مثال: بائع، متدرب، متطوع', en: 'e.g. Shop assistant, intern, volunteer' })}
                  {text(`x-org-${i}`, { fr: 'Où ?', ar: 'أين؟', en: 'Where?' }, exp.place, 80, (v) => patchExperience(i, { place: v }))}
                  {text(`x-per-${i}`, { fr: 'Quand ?', ar: 'متى؟', en: 'When?' }, exp.period, 40, (v) => patchExperience(i, { period: v }), { fr: 'Ex. 2022 à 2024', ar: 'مثال: من 2022 إلى 2024', en: 'e.g. 2022 to 2024' })}
                  <div>
                    <label className="field-label" htmlFor={`x-desc-${i}`}>{t(lang, { fr: 'Ce que je faisais', ar: 'ماذا كنت أفعل؟', en: 'What I did' })}</label>
                    <textarea id={`x-desc-${i}`} className="input-text" rows={3} maxLength={500} value={exp.description} onChange={(e) => patchExperience(i, { description: e.target.value })} />
                  </div>
                  <button type="button" className="btn-secondary" style={{ justifySelf: 'start' }} onClick={() => patchProfile({ experiences: profile.experiences.filter((_, n) => n !== i) })}>
                    <Trash2 size={15} aria-hidden="true" />
                    {t(lang, { fr: `Supprimer l’expérience ${i + 1}`, ar: `حذف التجربة ${i + 1}`, en: `Remove experience ${i + 1}` })}
                  </button>
                </fieldset>
              ))}
              {profile.experiences.length < MAX_EXPERIENCES && (
                <button type="button" className="btn-secondary" onClick={() => patchProfile({ experiences: [...profile.experiences, { role: '', place: '', period: '', description: '' }] })}>
                  <Plus size={15} aria-hidden="true" />
                  {t(lang, { fr: 'Ajouter une expérience', ar: 'إضافة تجربة', en: 'Add an experience' })}
                </button>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            {text('p-job', { fr: 'Le travail que je cherche', ar: 'العمل الذي أبحث عنه', en: 'The job I am looking for' }, profile.targetJob, 80, (v) => patchProfile({ targetJob: v }), { fr: 'Ex. Agent d’accueil, couture, saisie de données', ar: 'مثال: الاستقبال، الخياطة، إدخال البيانات', en: 'e.g. Reception, sewing, data entry' })}
            {text('p-tcity', { fr: 'Où ? (ville)', ar: 'أين؟ (المدينة)', en: 'Where? (town)' }, profile.targetCity, 60, (v) => patchProfile({ targetCity: v }))}
            {select('p-mode', { fr: 'Comment ?', ar: 'كيف؟', en: 'How?' }, profile.workMode, WORK_MODES, (v) => patchProfile({ workMode: v }))}
            <div>
              <label className="field-label" htmlFor="p-sum">{t(lang, { fr: 'Me présenter en 2 phrases (affiché en haut du CV)', ar: 'أعرّف بنفسي في جملتين (تظهر أعلى السيرة الذاتية)', en: 'Introduce myself in 2 sentences (shown at the top of the CV)' })}</label>
              <textarea id="p-sum" className="input-text" rows={3} maxLength={400} value={profile.summary} onChange={(e) => patchProfile({ summary: e.target.value })} />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <p className="rights-meta">{t(lang, { fr: 'Pas de diagnostic médical : dites seulement ce qui vous aide à travailler.', ar: 'لا نطلب أي تشخيص طبي: اذكر فقط ما يساعدك على العمل.', en: 'No medical diagnosis: only tell us what helps you work.' })}</p>
            <div>{NEED_OPTIONS.map((o) => check(o.id, form.needs.includes(o.id), () => patch({ needs: toggle(form.needs, o.id) }), t(lang, o.label), t(lang, o.description)))}</div>
            <div>
              <label className="field-label" htmlFor="p-note">{t(lang, { fr: 'Un mot pour l’employeur (facultatif)', ar: 'كلمة للشركة (اختياري)', en: 'A word for the employer (optional)' })}</label>
              <textarea id="p-note" className="input-text" rows={2} value={form.note} maxLength={300} onChange={(e) => patch({ note: e.target.value })} />
            </div>
          </>
        )}

        {step === LAST && (
          <>
            <p className="caveat-note" style={{ margin: 0 }}>
              {inAccount
                ? t(lang, {
                    fr: 'Rien n’est coché d’avance. Vous pouvez changer d’avis ici à tout moment, puis enregistrer.',
                    ar: 'لا يوجد أي اختيار مسبق. يمكنك تغيير رأيك هنا في أي وقت ثم الحفظ.',
                    en: 'Nothing is ticked in advance. You can change your mind here at any time, then save.',
                  })
                : t(lang, {
                    fr: 'Sans compte, tout reste sur cet appareil : rien n’est envoyé à une association ni au ministère. Ces choix vous seront redemandés si vous créez un compte.',
                    ar: 'بدون حساب يبقى كل شيء على هذا الجهاز: لا يُرسل أي شيء إلى الجمعيات أو الوزارة. سنسألك مجددًا عن هذه الاختيارات إذا أنشأت حسابًا.',
                    en: 'Without an account everything stays on this device: nothing is sent to associations or the ministry. We will ask you again about these choices if you create an account.',
                  })}
            </p>
            <div>
              {check('companies', form.shareEnabled, () => patch({ shareEnabled: !form.shareEnabled }),
                t(lang, { fr: 'Mon lien : je peux partager mon passeport moi-même', ar: 'رابطي: يمكنني مشاركة جوازي بنفسي', en: 'My link: I can share my passport myself' }),
                t(lang, { fr: 'Le lien contient votre nom, ville, formation, compétences et besoins, jamais votre téléphone ni votre âge. Vous pouvez arrêter ici, mais un lien déjà envoyé reste lisible par la personne qui l’a reçu.', ar: 'يحتوي الرابط على اسمك ومدينتك وتكوينك ومهاراتك وحاجياتك، دون هاتفك أو عمرك. يمكنك إيقاف المشاركة هنا، لكن من استلم الرابط سابقًا يبقى قادرًا على قراءته.', en: 'The link contains your name, town, education, skills, and needs, never your phone or age. You can stop here, but anyone who already has the link can still read it.' }))}
              {inAccount && check('directory', profile.showToCompanies, () => patchProfile({ showToCompanies: !profile.showToCompanies }),
                t(lang, { fr: 'Entreprises : montrer mon profil sans mon nom', ar: 'الشركات: إظهار ملفي دون اسمي', en: 'Companies: show my profile without my name' }),
                t(lang, { fr: 'Les entreprises vérifiées voient ma région, mes études, mes compétences, mes langues, le travail recherché et mes aménagements utiles. Mon nom et mon téléphone seulement si j’accepte leur demande. Il faut avoir indiqué son âge (18 ans ou plus).', ar: 'ترى الشركات التي تحققنا منها جهتي ودراستي ومهاراتي ولغاتي والعمل المطلوب والتهيئة اللازمة. ولا ترى اسمي وهاتفي إلا إذا قبلت طلبها. يجب تحديد العمر (18 سنة فأكثر).', en: 'Companies we have checked see my region, education, skills, languages, job wanted, and useful adjustments. My name and phone only if I accept their request. You must have given your age (18 or over).' }))}
              {check('associations', profile.wantsAssociationHelp, () => patchProfile({ wantsAssociationHelp: !profile.wantsAssociationHelp }),
                t(lang, { fr: 'Associations : je souhaite être accompagné(e)', ar: 'الجمعيات: أرغب في المواكبة والمساعدة', en: 'Associations: I would like support' }),
                t(lang, { fr: 'Les associations vérifiées de ma région voient mon nom, mon téléphone, ma ville, le travail recherché et mes aménagements utiles.', ar: 'ترى الجمعيات التي تحققنا منها في جهتي اسمي وهاتفي ومدينتي والعمل المطلوب والتهيئة اللازمة.', en: 'Associations we have checked in my region see my name, phone, town, job wanted, and useful adjustments.' }))}
              {check('stats', profile.allowStatistics, () => patchProfile({ allowStatistics: !profile.allowStatistics }),
                t(lang, { fr: 'Ministère : compter mes réponses dans les statistiques', ar: 'الوزارة: احتساب أجوبتي في الإحصائيات', en: 'Ministry: count my answers in statistics' }),
                t(lang, { fr: 'Des chiffres seulement, sans nom ni téléphone.', ar: 'أرقام فقط، دون اسم أو هاتف.', en: 'Numbers only, without name or phone.' }))}
            </div>
          </>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: '1.25rem', gap: '0.5rem' }}>
        {step > 0 ? (
          <button type="button" className="btn-secondary" onClick={() => goTo(step - 1)}>
            <ArrowLeft size={16} className="flip-rtl" aria-hidden="true" />
            {t(lang, { fr: 'Retour', ar: 'رجوع', en: 'Back' })}
          </button>
        ) : <span />}
        {step < LAST ? (
          <button type="button" className="btn-primary" onClick={() => goTo(step + 1)}>
            {t(lang, { fr: 'Enregistrer et continuer', ar: 'حفظ ومتابعة', en: 'Save and continue' })}
            <ArrowRight size={16} className="flip-rtl" aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={save}>
            <CheckCircle2 size={16} aria-hidden="true" />
            {t(lang, { fr: 'Enregistrer', ar: 'حفظ', en: 'Save' })}
          </button>
        )}
      </div>
      {saveState === 'failed' && (
        <p className="caveat-note warn" role="alert">
          {t(lang, { fr: 'Vos réponses ne sont pas enregistrées. Vérifiez votre connexion, gardez cette page ouverte et réessayez.', ar: 'لم تُحفظ أجوبتك. تحقق من الاتصال، واترك هذه الصفحة مفتوحة، ثم أعد المحاولة.', en: 'Your answers are not saved. Check your connection, keep this page open, and try again.' })}{' '}
          <button type="button" className="btn-secondary" onClick={save}>{t(lang, { fr: 'Réessayer', ar: 'إعادة المحاولة', en: 'Try again' })}</button>
        </p>
      )}
      {saveState === 'saved' && (
        <div className="feedback-banner" role="status">
          {inAccount
            ? t(lang, { fr: 'Enregistré dans votre compte.', ar: 'تم الحفظ في حسابك.', en: 'Saved in your account.' })
            : step === LAST
            ? form.shareEnabled
              ? t(lang, { fr: 'Enregistré sur cet appareil. Partagez votre passeport avec le code QR ou WhatsApp.', ar: 'تم الحفظ على هذا الجهاز. شارك جوازك عبر كود QR أو واتساب.', en: 'Saved on this device. Share your passport with the QR code or WhatsApp.' })
              : t(lang, { fr: 'Enregistré sur cet appareil. Il n’est pas partagé.', ar: 'تم الحفظ على هذا الجهاز، وهو غير مشارَك.', en: 'Saved on this device. It is not shared.' })
            : t(lang, { fr: 'Enregistré sur cet appareil. Vous pouvez continuer plus tard.', ar: 'تم الحفظ على هذا الجهاز. يمكنك المتابعة لاحقًا.', en: 'Saved on this device. You can continue later.' })}
        </div>
      )}
    </div>
  );
}

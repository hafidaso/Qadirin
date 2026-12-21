import { useState } from 'react';
import { CircleCheck, CircleHelp, Copy, Wrench } from 'lucide-react';
import { NEED_OPTIONS, skillLabel, type AdaptationRule, type NeedKey } from '../data/adaptationCatalog';
import { regionalStats } from '../data/qadirinData';
import { UI, t } from '../i18n';
import type { Lang, SharedPassport, StructureCategory } from '../types';
import { readJobAd } from '../utils/claudeClient';
import { buildPlan, helpNear, personOf, type Opportunity } from '../utils/opportunity';

const EFFORT = {
  low: { style: 'ok', label: { fr: 'Effort faible', ar: 'جهد بسيط', en: 'Low effort' } },
  medium: { style: 'warn', label: { fr: 'Effort moyen', ar: 'جهد متوسط', en: 'Medium effort' } },
  structural: { style: 'miss', label: { fr: 'Travaux', ar: 'أشغال', en: 'Building works' } },
};

/** What to change, what to ask and who can help, so that this person can take this job. */
export function OpportunityPlan({ lang, job, passport }: { lang: Lang; job: Opportunity; passport?: SharedPassport }) {
  const [person, setPerson] = useState(() => personOf(passport));
  const [copied, setCopied] = useState(false);
  const plan = buildPlan(job, person);
  const needLabel = (id: NeedKey) => t(lang, NEED_OPTIONS.find((n) => n.id === id)!.label);
  const ruleText = (rule: AdaptationRule) => (lang === 'ar' ? rule.adaptedAr : lang === 'en' ? rule.adaptedEn : rule.adaptedFr);
  const change = (next: Partial<typeof person>) => { setPerson({ ...person, ...next }); setCopied(false); };

  const open = plan.adapt.length + plan.ask.length;
  const verdict = person.needs.length === 0
    ? t(lang, { fr: 'Cochez ce dont vous avez besoin pour travailler : le plan s’affiche tout de suite.', ar: 'اختر ما تحتاجه لكي تعمل: ستظهر الخطة فورًا.', en: 'Tick what you need to work: the plan appears right away.' })
    : open === 0
      ? t(lang, { fr: 'D’après l’annonce, ce poste répond déjà à vos besoins.', ar: 'حسب الإعلان، هذا المنصب يلبي حاجياتك.', en: 'According to the ad, this job already meets your needs.' })
      : t(lang, {
          fr: `Ce poste peut devenir accessible. À demander : ${plan.adapt.length}. À vérifier : ${plan.ask.length}. Déjà bon : ${plan.ready.length}.`,
          ar: `يمكن أن يصبح هذا المنصب مناسبًا لك. تهيئات تطلبها: ${plan.adapt.length}. أمور تتحقق منها: ${plan.ask.length}. متوفر: ${plan.ready.length}.`,
          en: `This job can become accessible. To request: ${plan.adapt.length}. To check: ${plan.ask.length}. Already fine: ${plan.ready.length}.`,
        });

  const officialRef = plan.adapt.some(({ rules }) => rules.some((rule) => rule.legalRef.includes('data.gov.ma')));
  const letter = [
    t(lang, { fr: 'Bonjour,', ar: 'السلام عليكم،', en: 'Hello,' }),
    t(lang, { fr: `Le poste « ${job.title} » m’intéresse.`, ar: `يهمني منصب «${job.title}».`, en: `I am interested in the position “${job.title}”.` }) +
      (plan.haveSkills.length ? ` ${t(lang, { fr: 'J’ai ces compétences :', ar: 'لدي هذه المهارات:', en: 'I have these skills:' })} ${plan.haveSkills.map((s) => skillLabel(lang, s)).join(lang === 'ar' ? '، ' : ', ')}.` : ''),
    ...(plan.adapt.length ? [t(lang, { fr: 'Pour bien travailler, je vous propose ces aménagements :', ar: 'لكي أعمل في ظروف جيدة، أقترح هذه التهيئات:', en: 'To work well, I suggest these adjustments:' }), ...plan.adapt.map(({ need, rules }) => `- ${needLabel(need)} : ${rules.map(ruleText).join(lang === 'ar' ? '؛ ' : ' ; ')}`)] : []),
    ...(plan.ask.length ? [t(lang, { fr: 'Pouvez-vous me confirmer ces points ?', ar: 'هل يمكنكم تأكيد هذه النقاط؟', en: 'Could you confirm these points?' }), ...plan.ask.map(({ need }) => `- ${needLabel(need)}`)] : []),
    ...(officialRef ? [t(lang, { fr: 'Les normes d’accessibilité viennent du guide officiel publié sur data.gov.ma.', ar: 'معايير الولوجيات مأخوذة من الدليل الرسمي المنشور على data.gov.ma.', en: 'The accessibility standards come from the official guide published on data.gov.ma.' })] : []),
    t(lang, { fr: 'Je suis disponible pour en parler.', ar: 'أنا رهن إشارتكم للحديث في الموضوع.', en: 'I am available to discuss this.' }),
  ].join('\n');

  const helpers: { category: StructureCategory; why: string }[] = [
    ...(open ? [{ category: 'coaph' as const, why: t(lang, { fr: 'Vous aider à demander les aménagements', ar: 'لمساعدتك في طلب التهيئات', en: 'Help you request the adjustments' }) }] : []),
    { category: 'anapec', why: t(lang, { fr: 'Vous accompagner dans la candidature', ar: 'لمواكبتك في الترشح', en: 'Support your application' }) },
    ...(passport && (plan.missingSkills.length || plan.degree === 'gap') ? [{ category: 'ofppt' as const, why: t(lang, { fr: 'Demander une formation pour ce qui vous manque', ar: 'للسؤال عن تكوين في ما ينقصك', en: 'Ask about training for what is missing' }) }] : []),
  ];

  const rulesList = (items: typeof plan.adapt, ask: boolean) => (
    <ul className="plan-list">
      {items.map(({ need, rules }) => (
        <li key={need}>
          {ask ? <CircleHelp size={20} aria-hidden="true" /> : <Wrench size={20} aria-hidden="true" />}
          <div>
            <strong>{needLabel(need)}</strong>
            {rules.map((rule) => (
              <p key={rule.id}>{ruleText(rule)} <span className={`status-cell status-${EFFORT[rule.costTier].style}`}>{t(lang, EFFORT[rule.costTier].label)}</span><small className="rights-meta">{rule.legalRef}</small></p>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="plan">
      <fieldset className="plan-needs">
        <legend className="field-label">{t(lang, { fr: 'Ce dont j’ai besoin pour travailler', ar: 'ما أحتاجه لكي أعمل', en: 'What I need to work' })}</legend>
        {NEED_OPTIONS.map(({ id, label }) => (
          <label key={id} className="cat-check">
            <input type="checkbox" checked={person.needs.includes(id)} onChange={(e) => change({ needs: NEED_OPTIONS.map((n) => n.id).filter((n) => (n === id ? e.target.checked : person.needs.includes(n))) })} />
            <span>{t(lang, label)}</span>
          </label>
        ))}
      </fieldset>
      <p className="plan-verdict" role="status">{verdict}</p>

      {person.needs.length > 0 && (
        <>
          {plan.adapt.length > 0 && <><h4>{t(lang, { fr: 'Aménagements à demander', ar: 'تهيئات تطلبها', en: 'Adjustments to request' })}</h4>{rulesList(plan.adapt, false)}</>}
          {plan.ask.length > 0 && <><h4>{t(lang, { fr: 'L’annonce n’en parle pas : à vérifier', ar: 'الإعلان لا يذكرها: تحقق منها', en: 'Not in the ad: check these' })}</h4>{rulesList(plan.ask, true)}</>}
          {plan.ready.length > 0 && <><h4>{t(lang, { fr: 'Déjà prévu dans l’annonce', ar: 'متوفر حسب الإعلان', en: 'Already in the ad' })}</h4><ul className="plan-list">{plan.ready.map((need) => <li key={need}><CircleCheck size={20} aria-hidden="true" /><strong>{needLabel(need)}</strong></li>)}</ul></>}
          {plan.physical && <p className="caveat-note warn">{t(lang, { fr: 'L’annonce parle de travail debout, de charges ou de conduite. Aucune norme ne règle ce point : demandez si ces tâches peuvent être confiées à un collègue.', ar: 'يذكر الإعلان الوقوف أو حمل الأثقال أو السياقة. لا يوجد معيار جاهز لهذا: اسأل هل يمكن أن يقوم زميل بهذه المهام.', en: 'The ad mentions standing, heavy loads or driving. No standard solves this: ask whether a colleague can take these tasks.' })}</p>}
        </>
      )}

      {(job.skills.length > 0 || plan.degree === 'gap') && (
        <>
          <h4>{t(lang, { fr: 'Compétences', ar: 'المهارات', en: 'Skills' })}</h4>
          {passport ? (
            <>
              {plan.haveSkills.length > 0 && <p>{t(lang, { fr: 'Vous avez :', ar: 'لديك:', en: 'You have:' })} <strong>{plan.haveSkills.map((s) => skillLabel(lang, s)).join(' · ')}</strong></p>}
              {plan.missingSkills.length > 0 && <p>{t(lang, { fr: 'À apprendre ou à ajouter à votre profil :', ar: 'تحتاج إلى تعلمها أو إضافتها إلى ملفك:', en: 'To learn or add to your profile:' })} <strong>{plan.missingSkills.map((s) => skillLabel(lang, s)).join(' · ')}</strong></p>}
              {plan.degree === 'gap' && <p>{t(lang, { fr: 'Le diplôme demandé est plus élevé que le vôtre. Proposez un essai pratique ou demandez une formation.', ar: 'الدبلوم المطلوب أعلى من مستواك. اقترح اختبارًا عمليًا أو اسأل عن تكوين.', en: 'The degree asked for is higher than yours. Offer a practical trial or ask about training.' })}</p>}
            </>
          ) : (
            <p>{t(lang, { fr: 'Demandées :', ar: 'المطلوبة:', en: 'Requested:' })} <strong>{job.skills.map((s) => skillLabel(lang, s)).join(' · ')}</strong>. <a href="#/jeune/passeport">{t(lang, { fr: 'Créer mon profil pour les comparer', ar: 'إنشاء ملفي للمقارنة', en: 'Create my profile to compare' })}</a></p>
          )}
        </>
      )}

      <h4>{t(lang, { fr: 'Qui peut m’aider ?', ar: 'من يمكنه مساعدتي؟', en: 'Who can help me?' })}</h4>
      <label className="plan-region"><span className="field-label">{t(lang, { fr: 'Ma région', ar: 'جهتي', en: 'My region' })}</span>
        <select className="input-select" value={person.regionCode} onChange={(e) => change({ regionCode: e.target.value })}>
          <option value="">{t(lang, { fr: 'Choisir…', ar: 'اختر…', en: 'Choose…' })}</option>
          {regionalStats.regions.map((r) => <option key={r.code} value={r.code}>{lang === 'ar' ? r.nameAr : r.nameFr}</option>)}
        </select>
      </label>
      {person.regionCode && (
        <ul className="plan-list">
          {helpers.map(({ category, why }) => {
            const place = helpNear(category, person);
            return (
              <li key={category}>
                <div>
                  <strong>{why}</strong>
                  {place
                    ? <p><bdi>{(lang === 'ar' && place.nameAr) || place.nameFr}</bdi> · <bdi>{place.city || place.province}</bdi>{place.phone && <> · <a href={`tel:${place.phone}`} dir="ltr">{place.phone}</a></>}</p>
                    : <p>{t(lang, { fr: 'Aucun lieu de ce type dans les données de votre région', ar: 'لا يوجد مكان من هذا النوع في بيانات جهتك', en: 'No place of this type in the data for your region' })} ({t(lang, UI.categories[category]).replace(/ \(\d+\)$/, '')}).</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {person.needs.length > 0 && (
        <details>
          <summary>{t(lang, { fr: 'Message prêt à envoyer à l’employeur', ar: 'رسالة جاهزة للمشغّل', en: 'Message ready for the employer' })}</summary>
          <pre className="plan-letter" dir="auto">{letter}</pre>
          <button type="button" className="btn-primary" onClick={() => void navigator.clipboard.writeText(letter).then(() => setCopied(true), () => setCopied(false))}>
            <Copy size={16} aria-hidden="true" />{t(lang, { fr: 'Copier le message', ar: 'نسخ الرسالة', en: 'Copy the message' })}
          </button>
          <span role="status">{copied && ` ${t(lang, { fr: 'Copié.', ar: 'تم النسخ.', en: 'Copied.' })}`}</span>
          <p className="rights-meta">{t(lang, { fr: 'Ce message cite vos besoins pratiques, jamais un diagnostic. Vous décidez de l’envoyer ou non.', ar: 'تذكر الرسالة حاجياتك العملية فقط، ولا تذكر أي تشخيص طبي. أنت من يقرر إرسالها.', en: 'This message lists your practical needs, never a diagnosis. You decide whether to send it.' })}</p>
        </details>
      )}
    </div>
  );
}

/** Any ad found elsewhere (ANAPEC, a company site, a photo's text) goes through the same plan. */
export function AdReader({ lang, passport }: { lang: Lang; passport?: SharedPassport }) {
  const [ad, setAd] = useState('');
  const [busy, setBusy] = useState(false);
  const [read, setRead] = useState<{ id: number; job: Opportunity; mode: 'claude' | 'local' } | null>(null);

  const analyse = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await readJobAd(ad.trim());
    setRead({ id: Date.now(), ...result });
    setBusy(false);
  };

  return (
    <section className="panel" aria-labelledby="ad-reader">
      <h2 id="ad-reader" className="section-title">{t(lang, { fr: 'Rendre une annonce accessible pour moi', ar: 'اجعل إعلان عمل مناسبًا لي', en: 'Make a job ad accessible for me' })}</h2>
      <p>{t(lang, {
        fr: 'Collez une annonce trouvée ailleurs. Nous repérons ce qui bloque et vous proposons quoi demander, à qui, et avec quelles normes.',
        ar: 'الصق إعلانًا وجدته في أي مكان. نحدد لك ما يعيقك، وماذا تطلب، ومن يمكنه مساعدتك، وبأي معايير.',
        en: 'Paste an ad you found anywhere. We spot what blocks you and suggest what to ask for, from whom, and with which standards.',
      })} <a href="https://www.anapec.org" target="_blank" rel="noreferrer" dir="ltr">anapec.org<span className="sr-only"> {t(lang, { fr: '(nouvel onglet)', ar: '(نافذة جديدة)', en: '(new tab)' })}</span></a></p>
      <form onSubmit={(e) => void analyse(e)} className="form-stack">
        <div>
          <label className="field-label" htmlFor="ad-text">{t(lang, { fr: 'Texte de l’annonce', ar: 'نص الإعلان', en: 'Text of the ad' })}</label>
          <textarea id="ad-text" className="input-text" rows={6} dir="auto" required maxLength={6000} value={ad} onChange={(e) => setAd(e.target.value)} />
          <p className="rights-meta">{t(lang, UI.aiNotice)}</p>
        </div>
        <div className="landing-actions" style={{ marginTop: 0 }}>
          <button type="submit" className="btn-primary" disabled={busy || !ad.trim()}>{busy ? t(lang, { fr: 'Lecture…', ar: 'جارٍ القراءة…', en: 'Reading…' }) : t(lang, { fr: 'Voir mon plan', ar: 'عرض خطتي', en: 'See my plan' })}</button>
          <button type="button" className="btn-secondary" onClick={() => setAd(t(lang, {
            fr: 'Assistant(e) administratif(ve) (exemple)\nBureau au 2e étage, présentiel du lundi au vendredi. Accueil téléphonique, saisie sur Excel, classement de dossiers papier. Bac+2 exigé.',
            ar: 'مساعد(ة) إداري(ة) (مثال)\nالعمل حضوري في الطابق الثاني من الاثنين إلى الجمعة. الرد على الهاتف، إدخال المعطيات في إكسيل، وترتيب ملفات ورقية. المطلوب باك+2.',
            en: 'Administrative assistant (example)\nOffice on the second floor, on site Monday to Friday. Phone reception, data entry in Excel, filing paper forms. Bac+2 required.',
          }))}>{t(lang, { fr: 'Essayer un exemple', ar: 'تجربة مثال', en: 'Try an example' })}</button>
        </div>
      </form>
      {read && (
        <>
          <h3 dir="auto">{read.job.title}</h3>
          <p className="rights-meta">{read.mode === 'claude'
            ? t(lang, { fr: 'Annonce lue par l’IA Claude. Vérifiez avec le texte d’origine.', ar: 'قرأ الذكاء الاصطناعي Claude الإعلان. تحقق من النص الأصلي.', en: 'Ad read by Claude AI. Check against the original text.' })
            : t(lang, { fr: 'Annonce lue par mots-clés. Une tournure inhabituelle peut nous échapper : vérifiez avec le texte d’origine.', ar: 'قُرئ الإعلان بالكلمات المفتاحية. قد تفوتنا عبارة غير معتادة: تحقق من النص الأصلي.', en: 'Ad read by keywords. Unusual wording can be missed: check against the original text.' })}</p>
          <OpportunityPlan key={read.id} lang={lang} job={read.job} passport={passport} />
        </>
      )}
    </section>
  );
}

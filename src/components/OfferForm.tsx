import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ALL_SKILLS, skillLabel } from '../data/adaptationCatalog';
import { CONTRACTS, DIPLOMAS, DISABILITIES } from '../data/offerSheet';
import { EDUCATION_LEVELS, WORK_MODES } from '../data/profileOptions';
import { PROVINCES } from '../data/provinces';
import type { NewOffer } from '../store/useOnlineOffers';
import type { Lang, PublishedOffer } from '../types';
import { t, type TrText } from '../i18n';

type AccessField = 'accessRamp' | 'accessSanitary' | 'accessScreen' | 'accessWritten' | 'accessOnboarding';

const ACCESS: [AccessField, TrText][] = [
  ['accessRamp', { fr: 'Accès sans marche', ar: 'دخول بدون درج', en: 'Step-free access' }],
  ['accessSanitary', { fr: 'Toilettes adaptées', ar: 'مرحاض مهيأ', en: 'Accessible restroom' }],
  ['accessScreen', { fr: 'Lecteur d’écran et zoom', ar: 'قارئ الشاشة والتكبير', en: 'Screen reader and zoom' }],
  ['accessWritten', { fr: 'Communication par écrit', ar: 'تواصل كتابي', en: 'Written communication' }],
  ['accessOnboarding', { fr: 'Consignes simples et tuteur', ar: 'تعليمات مبسطة ومرافق', en: 'Simple instructions and a tutor' }],
];
const ANSWERS: Record<PublishedOffer['accessRamp'], TrText> = {
  confirmed: { fr: 'Oui, confirmé', ar: 'نعم، مؤكد', en: 'Yes, confirmed' },
  to_verify: { fr: 'À vérifier', ar: 'يتطلب التحقق', en: 'To verify' },
  unavailable: { fr: 'Non disponible', ar: 'غير متاح', en: 'Not available' },
};
const EMPTY = {
  title: '', tasks: '', city: 'Ouarzazate', contract: 'cdi', workMode: 'onsite', salary: '', posts: '1', diploma: 'none',
  disabilities: [], skills: [],
  accessRamp: 'to_verify', accessSanitary: 'to_verify', accessScreen: 'to_verify', accessWritten: 'to_verify', accessOnboarding: 'to_verify',
} satisfies Record<string, unknown>;
type Draft = Pick<NewOffer, 'title' | 'tasks' | 'city' | 'contract' | 'workMode' | 'diploma' | 'disabilities' | 'skills' | AccessField> & { salary: string; posts: string };

/** The unified job sheet: every company answers the same questions, from the same lists. */
export default function OfferForm({ lang, company, online, onPublish }: {
  lang: Lang;
  company: string;
  online?: boolean;
  onPublish: (offer: NewOffer) => boolean | Promise<boolean>;
}) {
  const [draft, setDraft] = useState<Draft>(EMPTY as Draft);
  const [status, setStatus] = useState<'' | 'incomplete' | 'busy' | 'failed' | 'published'>('');
  const patch = (change: Partial<Draft>) => { setDraft((prev) => ({ ...prev, ...change })); setStatus(''); };
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const province = PROVINCES.find((p) => p.nameFr === draft.city);
    if (!province || !draft.title.trim() || !draft.tasks.trim() || !draft.disabilities.length || !draft.skills.length) {
      setStatus('incomplete');
      return;
    }
    setStatus('busy');
    const ok = await onPublish({
      ...draft,
      title: draft.title.trim(),
      tasks: draft.tasks.trim(),
      company,
      regionCode: province.regionCode,
      salary: Number(draft.salary),
      posts: Number(draft.posts),
      accessRemote: draft.workMode === 'onsite' ? 'unavailable' : 'confirmed',
    });
    if (ok) setDraft(EMPTY as Draft);
    setStatus(ok ? 'published' : 'failed');
  };

  const select = (id: string, label: TrText, value: string, options: [string, string][], onChange: (value: string) => void) => (
    <div key={id}>
      <label className="field-label" htmlFor={id}>{t(lang, label)}</label>
      <select id={id} className="input-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </div>
  );
  const labels = (options: Record<string, TrText>) => Object.entries(options).map(([key, label]): [string, string] => [key, t(lang, label)]);
  const check = (key: string, checked: boolean, onChange: () => void, label: string) => (
    <label key={key} className="check-row"><input type="checkbox" checked={checked} onChange={onChange} /><div><strong>{label}</strong></div></label>
  );
  const provinces = PROVINCES
    .map((p): [string, string] => [p.nameFr, lang === 'ar' ? p.nameAr : p.nameFr])
    .sort((a, b) => a[1].localeCompare(b[1], lang));

  return (
    <form className="panel" onSubmit={(event) => void submit(event)} style={{ display: 'grid', gap: '1rem' }}>
      <div>
        <h2 className="section-title" style={{ margin: 0 }}>{t(lang, { fr: 'Fiche d’offre unifiée', ar: 'بطاقة عرض العمل الموحدة', en: 'Unified job sheet' })}</h2>
        <p className="rights-meta">{t(lang, {
          fr: 'Toutes les entreprises remplissent la même fiche. Les offres sont ainsi faciles à comparer.',
          ar: 'كل الشركات تملأ البطاقة نفسها، فتصبح العروض سهلة المقارنة.',
          en: 'Every company fills in the same sheet, so jobs are easy to compare.',
        })}</p>
      </div>
      <div>
        <label className="field-label" htmlFor="off-title">{t(lang, { fr: 'Intitulé du poste', ar: 'عنوان المنصب', en: 'Job title' })}</label>
        <input id="off-title" className="input-text" required maxLength={80} value={draft.title} onChange={(e) => patch({ title: e.target.value })} placeholder={t(lang, { fr: 'Ex. Assistant comptable', ar: 'مثال: مساعد محاسب', en: 'e.g. Accounting assistant' })} />
      </div>
      <div>
        <label className="field-label" htmlFor="off-tasks">{t(lang, { fr: 'Tâches de tous les jours', ar: 'المهام اليومية', en: 'Everyday tasks' })}</label>
        <textarea id="off-tasks" className="input-text" rows={3} required maxLength={400} value={draft.tasks} onChange={(e) => patch({ tasks: e.target.value })} />
      </div>
      <fieldset className="plain-fieldset">
        <legend className="field-label">{t(lang, { fr: 'Pour quels types de besoins le poste est-il prêt ?', ar: 'ما أنواع الاحتياجات التي هُيّئ لها المنصب؟', en: 'Which types of disability is the job ready for?' })}</legend>
        <p className="rights-meta">{t(lang, {
          fr: 'Ce choix aide à trouver l’offre. Il ne sert pas à refuser les autres candidats.',
          ar: 'يساعد هذا الاختيار على إيجاد العرض، ولا يُستعمل لرفض باقي المترشحين.',
          en: 'This helps people find the job. It must not be used to reject other candidates.',
        })}</p>
        <div className="check-columns">
          {(Object.keys(DISABILITIES) as PublishedOffer['disabilities']).map((key) =>
            check(key, draft.disabilities.includes(key), () => patch({ disabilities: toggle(draft.disabilities, key) }), t(lang, DISABILITIES[key])))}
        </div>
      </fieldset>
      <div className="offer-fields">
        {select('off-city', { fr: 'Ville ou province', ar: 'المدينة أو الإقليم', en: 'City or province' }, draft.city, provinces, (city) => patch({ city }))}
        {select('off-contract', { fr: 'Contrat', ar: 'نوع العقد', en: 'Contract' }, draft.contract, labels(CONTRACTS), (v) => patch({ contract: v as Draft['contract'] }))}
        {select('off-mode', { fr: 'Lieu de travail', ar: 'طريقة العمل', en: 'Work mode' }, draft.workMode, labels(WORK_MODES).filter(([key]) => key !== 'any'), (v) => patch({ workMode: v as Draft['workMode'] }))}
        {select('off-level', { fr: 'Niveau demandé', ar: 'المستوى المطلوب', en: 'Level required' }, draft.diploma, DIPLOMAS.map((key) => [key, t(lang, EDUCATION_LEVELS[key])]), (v) => patch({ diploma: v as Draft['diploma'] }))}
        <div>
          <label className="field-label" htmlFor="off-sal">{t(lang, { fr: 'Salaire par mois (DH)', ar: 'الأجر الشهري (درهم)', en: 'Monthly pay (MAD)' })}</label>
          <input id="off-sal" type="number" min={1} max={1000000} step={1} required className="input-text" value={draft.salary} onChange={(e) => patch({ salary: e.target.value })} />
        </div>
        <div>
          <label className="field-label" htmlFor="off-posts">{t(lang, { fr: 'Nombre de postes', ar: 'عدد المناصب', en: 'Openings' })}</label>
          <input id="off-posts" type="number" min={1} max={10000} step={1} required className="input-text" value={draft.posts} onChange={(e) => patch({ posts: e.target.value })} />
        </div>
      </div>
      <fieldset className="plain-fieldset">
        <legend className="field-label">{t(lang, { fr: 'Compétences demandées', ar: 'المهارات المطلوبة', en: 'Skills required' })}</legend>
        <div className="check-columns">
          {ALL_SKILLS.map((skill) => check(skill, draft.skills.includes(skill), () => patch({ skills: toggle(draft.skills, skill) }), skillLabel(lang, skill)))}
        </div>
      </fieldset>
      <fieldset className="plain-fieldset">
        <legend className="field-label">{t(lang, { fr: 'Aménagements sur place', ar: 'التهيئات المتوفرة في مكان العمل', en: 'Workplace adjustments' })}</legend>
        <div className="offer-fields">
          {ACCESS.map(([field, label]) => select(field, label, draft[field], labels(ANSWERS), (v) => patch({ [field]: v })))}
        </div>
      </fieldset>
      <button type="submit" className="btn-primary" disabled={status === 'busy'}>
        <Plus size={16} aria-hidden="true" />
        {t(lang, { fr: 'Publier pour les candidats', ar: 'نشر العرض للمترشحين', en: 'Publish for candidates' })}
      </button>
      {status === 'incomplete' && <p role="alert" className="caveat-note warn" style={{ margin: 0 }}>{t(lang, {
        fr: 'Il manque une réponse : écrivez le titre et les tâches, puis cochez au moins un type de besoin et une compétence.',
        ar: 'تنقص إجابة: اكتب العنوان والمهام، ثم اختر نوع احتياج واحدًا ومهارة واحدة على الأقل.',
        en: 'An answer is missing: write the title and tasks, then tick at least one type of disability and one skill.',
      })}</p>}
      {status === 'failed' && <p role="alert" className="caveat-note warn" style={{ margin: 0 }}>{t(lang, {
        fr: 'L’offre n’a pas été publiée. Vos réponses sont toujours là : vérifiez votre connexion et réessayez.',
        ar: 'لم يُنشر العرض. أجوبتكم ما زالت هنا: تحققوا من الاتصال وأعيدوا المحاولة.',
        en: 'The job was not published. Your answers are still here: check your connection and try again.',
      })}</p>}
      {status === 'published' && <div className="feedback-banner" role="status">{t(lang, online ? {
        fr: 'Offre publiée ! Tout le monde peut la voir dans « Offres d’emploi ».',
        ar: 'تم نشر العرض! يمكن للجميع رؤيته في صفحة «عروض الشغل».',
        en: 'Job published! Everyone can see it under “Job offers”.',
      } : {
        fr: 'Offre publiée ! Elle apparaît dans la rubrique « Offres » des candidats, sur cet appareil.',
        ar: 'تم نشر العرض! يظهر الآن في قسم «الفرص» لدى المترشحين على هذا الجهاز.',
        en: 'Offer published! It now appears in the candidates’ Jobs section on this device.',
      })}</div>}
    </form>
  );
}

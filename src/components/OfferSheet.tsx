import { skillLabel } from '../data/adaptationCatalog';
import { CONTRACTS, DISABILITIES } from '../data/offerSheet';
import { EDUCATION_LEVELS, WORK_MODES } from '../data/profileOptions';
import { offerLabel } from '../utils/discovery';
import type { Lang, PublishedOffer } from '../types';
import { t } from '../i18n';

/** Same questions, same order, for every company. */
export default function OfferSheet({ lang, offer }: { lang: Lang; offer: PublishedOffer }) {
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const missing = t(lang, { fr: 'Non renseigné', ar: 'غير مذكور', en: 'Not specified' });
  const { city, tasks } = offerLabel(offer, lang);
  const rows = [
    [t(lang, { fr: 'Tâches', ar: 'المهام', en: 'Tasks' }), tasks],
    [t(lang, { fr: 'Ville ou province', ar: 'المدينة أو الإقليم', en: 'City or province' }), city],
    [t(lang, { fr: 'Contrat', ar: 'نوع العقد', en: 'Contract' }), t(lang, CONTRACTS[offer.contract])],
    [t(lang, { fr: 'Lieu de travail', ar: 'طريقة العمل', en: 'Work mode' }), t(lang, WORK_MODES[offer.workMode])],
    [t(lang, { fr: 'Salaire par mois', ar: 'الأجر الشهري', en: 'Monthly pay' }), offer.salary ? `${number.format(offer.salary)} ${t(lang, { fr: 'DH', ar: 'درهم', en: 'MAD' })}` : ''],
    [t(lang, { fr: 'Nombre de postes', ar: 'عدد المناصب', en: 'Openings' }), number.format(offer.posts)],
    [t(lang, { fr: 'Niveau demandé', ar: 'المستوى المطلوب', en: 'Level required' }), t(lang, EDUCATION_LEVELS[offer.diploma])],
    [t(lang, { fr: 'Compétences', ar: 'المهارات', en: 'Skills' }), offer.skills.map((skill) => skillLabel(lang, skill)).join(' · ')],
  ];
  return (
    <>
      <dl className="offer-sheet">
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><bdi>{value || missing}</bdi></dd></div>)}
      </dl>
      <div className="offer-disabilities">
        <strong>{t(lang, { fr: 'Poste préparé pour :', ar: 'المنصب مهيأ لـ:', en: 'Job prepared for:' })}</strong>
        {offer.disabilities.length
          ? <ul>{offer.disabilities.map((key) => <li key={key}>{t(lang, DISABILITIES[key])}</li>)}</ul>
          : <span>{missing}</span>}
        <small>{t(lang, {
          fr: 'Les autres personnes peuvent aussi postuler et demander une adaptation.',
          ar: 'يمكن للآخرين أيضًا الترشح وطلب تهيئة مناسبة.',
          en: 'Everyone else can also apply and ask for an adjustment.',
        })}</small>
      </div>
    </>
  );
}

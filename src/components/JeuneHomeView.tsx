import { ArrowRight, Briefcase, FileText, MapPin, MessageSquare, Scale, UserRound, Volume2 } from 'lucide-react';
import type { Lang, PublishedOffer, SharedPassport } from '../types';
import { t, UI } from '../i18n';
import { profileOf } from '../utils/cv';
import { offerLabel, offersLink, offerTerms } from '../utils/discovery';
import { personOf, rankOffers } from '../utils/opportunity';
import { DISABILITIES } from '../data/offerSheet';
import { NEED_OPTIONS, skillLabel } from '../data/adaptationCatalog';

const resources = [
  { href: '#/jeune/carte', icon: MapPin, label: { fr: 'Lieux et services proches', ar: 'أماكن وخدمات قريبة', en: 'Nearby places and services' } },
  { href: '#/jeune/droits', icon: Scale, label: { fr: 'Mes droits et démarches', ar: 'حقوقي وإجراءاتي', en: 'My rights and procedures' } },
  { href: '#/jeune/assistant', icon: MessageSquare, label: { fr: 'Assistant vocal et écrit', ar: 'المساعد الصوتي والكتابي', en: 'Voice and text assistant' } },
];

export default function JeuneHomeView({ lang, offers, passport, onSpeakClip }: {
  lang: Lang;
  offers: PublishedOffer[];
  passport?: SharedPassport;
  onSpeakClip: (clipId: string, fallback: string) => void;
}) {
  const profile = profileOf(passport);
  const city = profile.targetCity || passport?.city;
  const name = passport?.candidateDisplayName?.trim();
  const heading = name
    ? t(lang, { fr: `Bonjour ${name}`, ar: `مرحبًا ${name}`, en: `Hello, ${name}` })
    : t(lang, { fr: 'Mon espace emploi', ar: 'فضائي المهني', en: 'My employment workspace' });
  const subtitle = city
    ? t(lang, { fr: `Continuons votre recherche à ${city}.`, ar: `تابع البحث عن عمل في ${city}.`, en: `Continue your job search in ${city}.` })
    : t(lang, { fr: 'Préparez votre profil et découvrez les opportunités.', ar: 'أنشئ ملفك المهني واستكشف الفرص.', en: 'Build your profile and explore opportunities.' });
  const checks = [
    [Boolean(name), { fr: 'Nom affiché', ar: 'الاسم المعروض', en: 'Display name' }],
    [Boolean(profile.targetJob), { fr: 'Métier recherché', ar: 'المهنة المطلوبة', en: 'Target job' }],
    [Boolean(passport?.skills.length), { fr: 'Compétences', ar: 'المهارات', en: 'Skills' }],
    [Boolean(profile.summary), { fr: 'Présentation', ar: 'نبذة شخصية', en: 'Introduction' }],
  ] as const;
  const complete = checks.filter(([filled]) => filled).length;
  const next = complete < checks.length
    ? { href: '#/jeune/passeport', icon: UserRound, label: { fr: passport ? 'Compléter mon profil' : 'Créer mon profil', ar: passport ? 'إكمال ملفي المهني' : 'إنشاء ملفي المهني', en: passport ? 'Complete my profile' : 'Create my profile' } }
    : { href: '#/jeune/cv', icon: FileText, label: { fr: 'Vérifier mon CV', ar: 'مراجعة سيرتي الذاتية', en: 'Review my CV' } };
  const listed = rankOffers(offers, personOf(passport)).slice(0, 3);
  const preferences = NEED_OPTIONS.filter((option) => passport?.needs.includes(option.id));

  return (
    <section aria-labelledby="jhome-heading" className="candidate-home">
      <div className="view-head">
        <div><h1 id="jhome-heading" dir="auto">{heading}</h1><p dir="auto">{subtitle}</p></div>
        <button type="button" className="btn-secondary" onClick={() => onSpeakClip('jeune_home', `${heading}. ${subtitle}`)}><Volume2 size={18} aria-hidden="true" />{t(lang, UI.readAloud)}</button>
      </div>
      {passport?.employerReply && <p className="caveat-note"><a href="#/jeune/passeport">{t(lang, { fr: 'Lire la réponse à mon profil', ar: 'قراءة الرد على ملفي', en: 'Read the reply to my profile' })}</a></p>}
      <div className="candidate-grid">
        <div className="candidate-primary">
          <section className="candidate-next">
            <p className="talent-kicker">{t(lang, { fr: 'Prochaine étape', ar: 'الخطوة التالية', en: 'Next step' })}</p>
            <h2>{t(lang, next.label)}</h2>
            <a href={next.href} className="btn-primary"><next.icon size={18} aria-hidden="true" />{t(lang, { fr: 'Continuer', ar: 'متابعة', en: 'Continue' })}<ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></a>
          </section>
          <section className="panel candidate-adapt">
            <h2>{t(lang, { fr: 'Une annonce vous intéresse, mais quelque chose bloque ?', ar: 'يهمك إعلان عمل لكن هناك ما يعيقك؟', en: 'Interested in an ad, but something blocks you?' })}</h2>
            <p>{t(lang, { fr: 'Collez-la : vous saurez quoi demander et qui peut vous aider.', ar: 'الصقه هنا: ستعرف ماذا تطلب ومن يمكنه مساعدتك.', en: 'Paste it: you will know what to ask for and who can help.' })}</p>
            <a href="#/jeune/offres?adapter=1" className="btn-secondary">{t(lang, { fr: 'Adapter une annonce', ar: 'تكييف إعلان', en: 'Adapt an ad' })}<ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></a>
          </section>
          <section className="candidate-opportunities">
            <div className="section-heading"><h2>{t(lang, { fr: 'Offres de démonstration', ar: 'عروض تجريبية', en: 'Demo opportunities' })}</h2><a className="talent-detail" href="#/jeune/offres">{t(lang, { fr: 'Toutes les offres', ar: 'كل العروض', en: 'All jobs' })}<ArrowRight size={17} className="flip-rtl" aria-hidden="true" /></a></div>
            <ul>{listed.map(({ offer, plan }) => <li key={offer.id}><a href={offersLink({ offer: offer.id }, '#/jeune/offres')}><Briefcase size={22} aria-hidden="true" /><span><strong dir="auto">{offerLabel(offer, lang).title}</strong><small dir="auto">{offerLabel(offer, lang).city} · {offerTerms(offer, lang)}</small>
              <small>{t(lang, { fr: 'Préparé pour :', ar: 'مهيأ لـ:', en: 'Prepared for:' })} {offer.disabilities.map((key) => t(lang, DISABILITIES[key])).join(' · ')}</small>
              {passport && <small>{t(lang, {
                fr: `Compétences : ${plan.haveSkills.length} sur ${offer.skills.length}. Besoins déjà prévus : ${plan.ready.length} sur ${passport.needs.length}.`,
                ar: `المهارات: ${plan.haveSkills.length} من ${offer.skills.length}. الحاجيات المتوفرة: ${plan.ready.length} من ${passport.needs.length}.`,
                en: `Skills: ${plan.haveSkills.length} of ${offer.skills.length}. Needs already met: ${plan.ready.length} of ${passport.needs.length}.`,
              })}</small>}</span><ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></a></li>)}</ul>
          </section>
        </div>
        <aside className="candidate-secondary">
          <section className="panel candidate-profile">
            <h2>{t(lang, { fr: 'Mon profil', ar: 'ملفي المهني', en: 'My profile' })}</h2>
            <p>{t(lang, { fr: `${complete} sur ${checks.length} éléments essentiels renseignés`, ar: `تم إدخال ${complete} من ${checks.length} عناصر أساسية`, en: `${complete} of ${checks.length} essential fields filled` })}</p>
            <ul>{checks.map(([filled, label]) => <li key={label.fr}><span aria-hidden="true">{filled ? '✓' : '○'}</span><span className="sr-only">{filled ? t(lang, { fr: 'Renseigné', ar: 'مُدخل', en: 'Filled' }) : t(lang, { fr: 'À compléter', ar: 'يحتاج إلى إكمال', en: 'To complete' })} </span>{t(lang, label)}</li>)}</ul>
            <a className="talent-detail" href="#/jeune/passeport">{t(lang, { fr: 'Ouvrir mon profil', ar: 'فتح ملفي', en: 'Open my profile' })}</a>
          </section>
          <section className="panel candidate-profile">
            <h2>{t(lang, { fr: 'CV et aménagements', ar: 'السيرة الذاتية والتهيئات', en: 'CV and adjustments' })}</h2>
            {passport?.skills.length ? <p>{passport.skills.slice(0, 3).map((skill) => skillLabel(lang, skill)).join(' · ')}</p> : null}
            {preferences.length ? <ul>{preferences.map((option) => <li key={option.id}>{t(lang, option.label)}</li>)}</ul> : null}
            <a className="talent-detail" href="#/jeune/cv">{t(lang, { fr: 'Prévisualiser ou exporter le CV', ar: 'معاينة السيرة الذاتية أو تصديرها', en: 'Preview or export CV' })}</a>
          </section>
        </aside>
      </div>
      <div className="candidate-resources">{resources.map(({ href, icon: Icon, label }) => <a key={href} href={href}><Icon size={21} aria-hidden="true" />{t(lang, label)}<ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></a>)}</div>
    </section>
  );
}

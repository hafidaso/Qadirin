import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Briefcase, FileText, MapPin, Scale, Search, Volume2, Wrench } from 'lucide-react';
import { allStructures, metadata } from '../data/qadirinData';
import { DEMO_PASSPORT } from '../store/useQadirinStore';
import { DISABILITIES } from '../data/offerSheet';
import { skillLabel } from '../data/adaptationCatalog';
import { t } from '../i18n';
import type { Lang, PublishedOffer } from '../types';
import WorkplaceAccessibility from './WorkplaceAccessibility';
import { offerLabel, offersLink, offerTerms } from '../utils/discovery';
import { searchPlaces } from '../utils/placeSearch';

export const SERVICE_LINKS = [
  { href: '#/emploi', icon: Briefcase, label: { fr: 'Trouver un emploi', ar: 'إيجاد عمل', en: 'Find a job' }, desc: { fr: 'Explorez les offres d’emploi.', ar: 'تصفّح عروض الشغل.', en: 'Explore job offers.' } },
  { href: '#/jeune/cv', icon: FileText, label: { fr: 'Créer mon CV', ar: 'إنشاء سيرتي الذاتية', en: 'Create my CV' }, desc: { fr: 'Valorisez vos compétences et exportez votre CV.', ar: 'أبرز مهاراتك وحمّل سيرتك الذاتية.', en: 'Showcase your skills and export your CV.' } },
  { href: '#/lieux', icon: MapPin, label: { fr: 'Lieux accessibles', ar: 'أماكن قريبة', en: 'Nearby support' }, title: { fr: 'Trouver un accompagnement', ar: 'العثور على الدعم', en: 'Find local support' }, desc: { fr: 'Repérez les centres, formations et associations.', ar: 'اعثر على المراكز والتكوينات والجمعيات.', en: 'Find support centres, training and associations.' } },
  { href: '#/droits', icon: Scale, label: { fr: 'Mes droits', ar: 'حقوقي', en: 'My rights' }, title: { fr: 'Connaître mes droits', ar: 'التعرّف على حقوقي', en: 'Know my rights' }, desc: { fr: 'Consultez les aides et les démarches utiles.', ar: 'اطّلع على المساعدات والإجراءات.', en: 'Find assistance and practical guidance.' } },
];

const journey = [
  { fr: 'Créer un profil', ar: 'إنشاء ملف مهني', en: 'Create a profile' },
  { fr: 'Identifier ses compétences', ar: 'تحديد المهارات', en: 'Identify skills' },
  { fr: 'Découvrir les opportunités', ar: 'استكشاف الفرص', en: 'Explore opportunities' },
  { fr: 'Vérifier les aménagements', ar: 'التحقق من التهيئات', en: 'Check workplace adjustments' },
  { fr: 'Préparer sa candidature', ar: 'إعداد طلب الترشّح', en: 'Prepare an application' },
];

const journeyDetails = [
  { fr: 'Hiba renseigne sa formation, son expérience et le métier qu’elle recherche.', ar: 'تُدخل هبة معلومات عن تكوينها وخبرتها والعمل الذي تبحث عنه.', en: 'Hiba adds her education, experience and the job she is looking for.' },
  { fr: 'Elle ajoute ses compétences à son profil professionnel.', ar: 'تضيف مهاراتها إلى ملفها المهني.', en: 'She adds her skills to her professional profile.' },
  { fr: 'Elle consulte les offres de démonstration et les archives des concours publics.', ar: 'تتصفّح العروض التجريبية وأرشيف المباريات العمومية.', en: 'She explores demo jobs and the public competition archive.' },
  { fr: 'Elle examine l’accès aux locaux, la communication écrite et les possibilités de télétravail.', ar: 'تراجع إمكانية دخول المقر والتواصل الكتابي والعمل عن بُعد.', en: 'She checks access to the premises, written communication and remote working options.' },
  { fr: 'Elle prépare son CV et décide si elle souhaite partager son profil.', ar: 'تُعدّ سيرتها الذاتية وتختار ما إذا كانت ستشارك ملفها المهني.', en: 'She prepares her CV and chooses whether to share her profile.' },
];

const coaphSource = metadata.datasets.find(({ id }) => id === 'coaph');

const support = allStructures.filter((place) => ['coaph', 'ofppt', 'handicap_assoc'].includes(place.category));

export default function LandingView({ lang, offers, onDemo, onSpeak }: {
  lang: Lang;
  offers: PublishedOffer[];
  onDemo: () => void;
  onSpeak: (text: string) => void;
}) {
  const [keyword, setKeyword] = useState('');
  const [city, setCity] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const featured = offers.slice(0, 3);
  const demoOffer = offers.find((offer) => offer.id === 'off-1');
  const heading = [
    { fr: 'Votre talent.', ar: 'موهبتك.', en: 'Your talent.' },
    { fr: 'Votre avenir.', ar: 'مستقبلك.', en: 'Your future.' },
    { fr: 'À votre rythme.', ar: 'على إيقاعك.', en: 'At your pace.' },
  ];
  const intro = t(lang, {
    fr: 'Trouvez un emploi, préparez votre CV et découvrez les aménagements disponibles pour travailler dans de bonnes conditions au Maroc.',
    ar: 'اكتشف فرص عمل تناسب مهاراتك، وأنشئ سيرتك الذاتية، وتعرّف على التسهيلات المتاحة في بيئة العمل بالمغرب.',
    en: 'Find a job, prepare your CV and discover workplace adjustments that can help you work in Morocco.',
  });
  const demoLabel = t(lang, { fr: 'Offre de démonstration', ar: 'عرض تجريبي', en: 'Demo opportunity' });
  const action = t(lang, { fr: 'Rechercher', ar: 'بحث', en: 'Search' });
  const hiba = t(lang, { fr: 'Découvrir le parcours de Hiba', ar: 'اكتشف مسار هبة', en: 'Explore Hiba’s journey' });
  const places = searchPlaces(support, placeQuery);
  const supportPreview = ['coaph', 'ofppt', 'handicap_assoc'].flatMap((category) => {
    const place = places.find((item) => item.category === category);
    return place ? [place] : [];
  });

  return (
    <main id="main-content" tabIndex={-1} className="public-wrap talent-home">
      <section className="talent-hero" aria-labelledby="talent-title">
        <div className="talent-copy">
          <p className="talent-kicker"><span aria-hidden="true" />{t(lang, { fr: 'L’emploi inclusif au Maroc', ar: 'التشغيل الدامج في المغرب', en: 'Inclusive employment in Morocco' })}</p>
          <h1 id="talent-title">{heading.map((line, index) => <span key={line.fr} className={index === 2 ? 'talent-highlight' : undefined}>{t(lang, line)}</span>)}</h1>
          <p className="talent-intro">{intro}</p>
          <form className="talent-search" role="search" onSubmit={(event) => {
            event.preventDefault();
            window.location.hash = offersLink({ keyword, city });
          }}>
            <label><span><Briefcase size={15} aria-hidden="true" />{t(lang, { fr: 'Métier ou compétence', ar: 'المهنة أو المهارة', en: 'Job or skill' })}</span><input type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder={t(lang, { fr: 'Ex. Excel', ar: 'مثال: إكسيل', en: 'e.g. Excel' })} /></label>
            <label><span><MapPin size={15} aria-hidden="true" />{t(lang, { fr: 'Ville ou région', ar: 'المدينة أو الجهة', en: 'City or region' })}</span><input type="search" value={city} onChange={(event) => setCity(event.target.value)} placeholder={t(lang, { fr: 'Ex. Ouarzazate', ar: 'مثال: ورزازات', en: 'e.g. Ouarzazate' })} /></label>
            <button className="btn-primary" type="submit"><Search size={18} aria-hidden="true" />{action}</button>
          </form>
          <div className="talent-actions">
            <a href="#/emploi?adapter=1"><Wrench size={17} aria-hidden="true" />{t(lang, { fr: 'Rendre une annonce accessible pour moi', ar: 'اجعل إعلان عمل مناسبًا لي', en: 'Make a job ad accessible for me' })}</a>
            <a href="#/jeune/cv"><FileText size={17} aria-hidden="true" />{t(lang, { fr: 'Créer mon CV gratuitement', ar: 'إنشاء سيرتي الذاتية مجانًا', en: 'Create my CV for free' })}</a>
            <button type="button" onClick={onDemo}>{hiba}<ArrowRight className="flip-rtl" size={17} aria-hidden="true" /></button>
            <button type="button" onClick={() => onSpeak(`${heading.map((line) => t(lang, line)).join(' ')} ${intro} ${SERVICE_LINKS.map((service) => t(lang, service.label)).join('. ')}.`)}><Volume2 size={17} aria-hidden="true" />{t(lang, { fr: 'Écouter cette page', ar: 'الاستماع إلى الصفحة', en: 'Listen to this page' })}</button>
          </div>
        </div>
        <figure className="talent-portrait">
          <picture>
            <source media="(max-width: 680px)" srcSet="/media/qadirin-hero-small.webp" />
            <img src="/media/qadirin-hero.webp" fetchPriority="high" width="800" height="1000" alt={t(lang, { fr: 'Une professionnelle marocaine en fauteuil roulant à son bureau.', ar: 'مهنية مغربية تستخدم كرسيًا متحركًا في مكتبها.', en: 'A Moroccan professional using a wheelchair at her desk.' })} />
          </picture>
          {demoOffer && <figcaption><a href={offersLink({ offer: demoOffer.id })}>
            <span className="portrait-icon"><Briefcase size={22} aria-hidden="true" /></span>
            <span><small>{demoLabel}</small><strong dir="auto">{offerLabel(demoOffer, lang).title}</strong><small dir="auto">{offerLabel(demoOffer, lang).city}</small></span>
            <ArrowUpRight size={19} className="flip-rtl" aria-hidden="true" />
          </a></figcaption>}
        </figure>
      </section>

      <section className="talent-section" aria-labelledby="service-title">
        <h2 id="service-title">{t(lang, { fr: 'Que souhaitez-vous faire aujourd’hui ?', ar: 'ماذا تريد أن تفعل اليوم؟', en: 'What would you like to do today?' })}</h2>
        <div className="talent-services">{SERVICE_LINKS.map(({ href, icon: Icon, label, title, desc }) => (
          <a href={href} key={href}><Icon size={27} aria-hidden="true" /><h3>{t(lang, title ?? label)}</h3><p>{t(lang, desc)}</p><ArrowRight size={21} className="flip-rtl" aria-hidden="true" /></a>
        ))}</div>
      </section>

      <section className="talent-section" aria-labelledby="featured-title">
        <div className="section-heading"><h2 id="featured-title">{t(lang, { fr: 'Des opportunités adaptées à vos compétences.', ar: 'فرص تناسب مهاراتك.', en: 'Opportunities that fit your skills.' })}</h2><a className="btn-secondary" href="#/emploi">{t(lang, { fr: 'Toutes les offres', ar: 'كل العروض', en: 'All jobs' })}<ArrowRight className="flip-rtl" size={18} aria-hidden="true" /></a></div>
        <div className="talent-jobs">{featured.map((offer) => (
          <article key={offer.id}>
            <small className="job-source">{offer.online ? t(lang, { fr: 'Offre d’entreprise', ar: 'عرض من شركة', en: 'Company job' }) : demoLabel}</small>
            <h3 dir="auto">{offerLabel(offer, lang).title}</h3>
            <p><bdi>{offer.company}</bdi> · {offerLabel(offer, lang).city}</p>
            <p>{offerTerms(offer, lang)}</p>
            <p><strong>{t(lang, { fr: 'Préparé pour :', ar: 'مهيأ لـ:', en: 'Prepared for:' })}</strong> {offer.disabilities.map((key) => t(lang, DISABILITIES[key])).join(' · ')}</p>
            <p className="job-skills">{offer.skills.map((skill) => skillLabel(lang, skill)).join(' · ')}</p>
            <WorkplaceAccessibility lang={lang} offer={offer} />
            <a className="talent-detail" href={offersLink({ offer: offer.id })}>{t(lang, { fr: 'Voir l’offre', ar: 'عرض التفاصيل', en: 'View job' })}<ArrowRight className="flip-rtl" size={18} aria-hidden="true" /></a>
          </article>
        ))}</div>
      </section>

      <section className="talent-section talent-support" aria-labelledby="support-title">
        <div>
          <h2 id="support-title">{t(lang, { fr: 'Un accompagnement près de chez vous.', ar: 'دعم بالقرب منك.', en: 'Support close to home.' })}</h2>
          <p>{t(lang, { fr: 'Recherchez un centre COAPH, un lieu de formation ou une association à partir des données ouvertes marocaines.', ar: 'ابحث عن مركز توجيه أو مكان للتكوين أو جمعية انطلاقًا من البيانات المغربية المفتوحة.', en: 'Find a COAPH centre, training provider or association using Moroccan open data.' })}</p>
          <form className="place-search" onSubmit={(event) => {event.preventDefault(); window.location.hash = `#/lieux?${new URLSearchParams({ q: placeQuery })}`;}}>
            <label>{t(lang, { fr: 'Ville ou région', ar: 'المدينة أو الجهة', en: 'City or region' })}<input type="search" className="input-text" value={placeQuery} onChange={(event) => setPlaceQuery(event.target.value)} /></label>
            <button className="btn-primary" type="submit">{action}</button>
          </form>
          <div className="talent-actions">
            <a href="#/lieux?vue=carte"><MapPin size={17} aria-hidden="true" />{t(lang, { fr: 'Ouvrir la carte', ar: 'فتح الخريطة', en: 'Open map' })}</a>
            <a href="#/lieux">{t(lang, { fr: 'Consulter la liste', ar: 'عرض القائمة', en: 'Browse the list' })}</a>
          </div>
          <small className="support-source">
            <a href="https://data.gov.ma/">data.gov.ma · ODbL</a>
            {coaphSource && <> · <a href={coaphSource.url}>{t(lang, { fr: 'Répertoire COAPH', ar: 'دليل مراكز التوجيه', en: 'COAPH directory' })}</a> · <time dateTime={coaphSource.updated}>{new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${coaphSource.updated}-01T00:00:00Z`))}</time></>}
          </small>
        </div>
        <div className="support-preview">
          <svg aria-hidden="true" viewBox="0 0 400 230" preserveAspectRatio="xMidYMid meet">
            <path d="M0 46H400M0 92H400M0 138H400M0 184H400M80 0V230M160 0V230M240 0V230M320 0V230" fill="none" stroke="currentColor" strokeOpacity=".19" />
            {places.filter((place) => place.lat && place.lon).map((place) => <circle key={place.id} cx={((place.lon + 18) / 18) * 360 + 20} cy={((36 - place.lat) / 16) * 206 + 12} r="3" fill="currentColor" opacity=".45" />)}
          </svg>
          <ul>{supportPreview.map((place) => <li key={place.id}><MapPin size={17} aria-hidden="true" /><span><span dir="auto">{lang === 'ar' && place.nameAr ? place.nameAr : place.nameFr}</span><small>{t(lang, { fr: 'Accessibilité à vérifier', ar: 'الولوجية تحتاج إلى تحقق', en: 'Accessibility to verify' })}</small></span></li>)}</ul>
          {!supportPreview.length && <p role="status">{t(lang, { fr: 'Aucun résultat dans cet aperçu.', ar: 'لا توجد نتائج في هذه المعاينة.', en: 'No matches in this preview.' })}</p>}
        </div>
      </section>

      <section className="talent-section talent-journey" aria-labelledby="journey-title">
        <div><p className="talent-kicker">{t(lang, { fr: 'Profil de démonstration', ar: 'ملف تجريبي', en: 'Demo profile' })}</p><h2 id="journey-title">{hiba}.</h2><p dir="auto">{t(lang, { fr: DEMO_PASSPORT.profile?.targetJob ?? '', ar: 'مساعدة إدارية · ورزازات', en: 'Administrative assistant' })}{lang !== 'ar' && <> · {DEMO_PASSPORT.city}</>}</p><button type="button" className="btn-primary" onClick={onDemo}>{t(lang, { fr: 'Ouvrir la démo de Hiba', ar: 'فتح حساب هبة التجريبي', en: 'Open Hiba’s demo' })}<ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></button></div>
        <ol>{journey.map((step, index) => <li key={step.fr}><details><summary>{t(lang, step)}</summary><p>{t(lang, journeyDetails[index])}</p></details></li>)}</ol>
      </section>

      <section className="talent-section talent-employers" aria-labelledby="employer-title">
        <img src="/media/qadirin-employers.webp" loading="lazy" width="760" height="506" alt={t(lang, { fr: 'Des collègues examinent des maquettes dans un atelier.', ar: 'زملاء يراجعون تصاميم في ورشة عمل.', en: 'Colleagues reviewing layouts in a design workshop.' })} />
        <div><h2 id="employer-title">{t(lang, { fr: 'Recrutez des compétences.', ar: 'وظّف أصحاب الكفاءات.', en: 'Hire for skills.' })}</h2><p>{t(lang, { fr: 'Apprenez à adapter un poste, rédigez une offre et consultez les profils que les candidats ont choisi de partager.', ar: 'تعرّف على كيفية تهيئة منصب، واكتب عرض عمل، واطّلع على الملفات التي اختار المرشحون مشاركتها.', en: 'Learn how to adapt a role, draft an offer and review profiles that candidates choose to share.' })}</p><a href="#/employeur" className="btn-primary">{t(lang, { fr: 'Essayer l’espace employeur', ar: 'جرّب فضاء المشغّل', en: 'Try the employer workspace' })}<ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></a></div>
      </section>

      <section className="talent-section talent-trust" aria-labelledby="trust-title"><h2 id="trust-title">{t(lang, { fr: 'Vos données, vos choix.', ar: 'بياناتك، اختياراتك.', en: 'Your data, your choices.' })}</h2><p>{t(lang, { fr: 'Vous décidez si votre profil peut être partagé. Les offres d’entreprises illustrent le parcours de candidature. Les répertoires et les archives proviennent de données ouvertes. La présence d’un lieu dans le répertoire ne confirme pas son accessibilité.', ar: 'أنت من يقرر مشاركة ملفك. عروض الشركات أمثلة لتجربة الترشح. تستند الأدلة والأرشيفات إلى البيانات المفتوحة. إدراج مكان في الدليل لا يؤكد إمكانية الولوج إليه.', en: 'You decide whether to share your profile. Company listings demonstrate the application process. Directories and archives come from open data. A directory listing does not verify accessibility.' })}</p><a href="#/a-propos">{t(lang, { fr: 'Sources et confidentialité', ar: 'المصادر والخصوصية', en: 'Sources and privacy' })}</a></section>
    </main>
  );
}

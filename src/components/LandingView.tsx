import {storyPreview} from '../utils/storyPreview';
import { useState } from 'react';
import { Accessibility, ArrowRight, ArrowUpRight, Briefcase, FileText, List, MapPin, Scale, Volume2 } from 'lucide-react';
import { allStructures, metadata, regionalStats } from '../data/qadirinData';
import { DEMO_PASSPORT } from '../store/useQadirinStore';
import { DISABILITIES } from '../data/offerSheet';
import { skillLabel } from '../data/adaptationCatalog';
import { t, copyFor } from '../i18n';
import type { Lang, PublishedOffer } from '../types';
import WorkplaceAccessibility from './WorkplaceAccessibility';
import { offerLabel, offersLink, offerTerms } from '../utils/discovery';
import { mapX, mapY, MAP_SIZE } from '../utils/flatMap';
import { searchPlaces } from '../utils/placeSearch';
import RecordJourney from './RecordJourney';

const SERVICE_LINKS = [
  { href: '#/emploi', icon: Briefcase, label: { fr: 'Offres d’emploi', ar: 'عروض الشغل', en: 'Job offers' }, desc: { fr: 'Explorez les offres d’emploi.', ar: 'تصفّح عروض الشغل.', en: 'Explore job offers.' } },
  { href: '#/jeune/cv', icon: FileText, label: { fr: 'Créer mon CV', ar: 'إنشاء سيرتي الذاتية', en: 'Create my CV' }, desc: { fr: 'Valorisez vos compétences et exportez votre CV.', ar: 'أبرز مهاراتك وحمّل سيرتك الذاتية.', en: 'Showcase your skills and export your CV.' } },
  { href: '#/lieux', icon: MapPin, label: { fr: 'Trouver un accompagnement', ar: 'العثور على الدعم', en: 'Find local support' }, desc: { fr: 'Repérez les centres, formations et associations.', ar: 'اعثر على المراكز والتكوينات والجمعيات.', en: 'Find support centres, training and associations.' } },
  { href: '#/droits', icon: Scale, label: { fr: 'Droits, aides et démarches', ar: 'الحقوق والمساعدات والإجراءات', en: 'Rights, support and procedures' }, desc: { fr: 'Consultez les aides et les démarches utiles.', ar: 'اطّلع على المساعدات والإجراءات.', en: 'Find assistance and practical guidance.' } },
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

const SUPPORT_KINDS = {
  coaph: { fr: 'Centre COAPH', ar: 'مركز COAPH', en: 'COAPH centre' },
  ofppt: { fr: 'Formation', ar: 'تكوين', en: 'Training' },
  handicap_assoc: { fr: 'Association', ar: 'جمعية', en: 'Association' },
};

const support = allStructures.filter((place) => place.category in SUPPORT_KINDS);

export default function LandingView({ lang, offers, onDemo, onSpeak }: {
  lang: Lang;
  offers: PublishedOffer[];
  onDemo: () => void;
  onSpeak: (text: string) => void;
}) {
  const [placeQuery, setPlaceQuery] = useState('');
  const featured = offers.slice(0, 3);
  const demoOffer = offers.find((offer) => offer.id === 'off-1');
  const heading = [
    { fr: 'Le talent est partout.', ar: 'الموهبة في كل مكان.', en: 'Talent is everywhere.' },
    { fr: 'L’accessibilité aussi', ar: 'والولوجية يجب', en: 'Accessibility' },
    { fr: 'devrait l’être.', ar: 'أن تكون كذلك.', en: 'should be too.' },
  ];
  const intro = t(lang, {
    fr: 'Qadirin réunit les talents, les entreprises et les acteurs de l’inclusion pour construire un Maroc professionnel accessible à tous.',
    ar: 'تجمع قادرين الكفاءات والشركات والفاعلين في مجال الإدماج لبناء مغرب مهني متاح للجميع.',
    en: 'Qadirin brings together talent, companies and inclusion organisations to build a professional Morocco that is accessible to all.',
  });
  const demoLabel = t(lang, { fr: 'Offre de démonstration', ar: 'عرض تجريبي', en: 'Demo opportunity' });
  const action = t(lang, { fr: 'Rechercher', ar: 'بحث', en: 'Search' });
  const l=copyFor(lang)
  const actionStories=[
    ['amenagement',l('Adapter un environnement de travail.','تهيئة بيئة العمل.','Adapt a workplace.')],
    ['decideur',l('Comprendre les besoins du territoire.','فهم احتياجات الجهات.','Understand regional needs.')],
    ['sources',l('Suivre le voyage d’une donnée.','تتبّع رحلة البيانات.','Follow a record’s journey.')]
  ]
  const hiba = t(lang, { fr: 'Découvrir le parcours de Hiba', ar: 'اكتشف مسار هبة', en: 'Explore Hiba’s journey' });
  const places = searchPlaces(support, placeQuery);
  const supportPreview = Object.keys(SUPPORT_KINDS).flatMap((category) => {
    const place = places.find((item) => item.category === category);
    return place ? [place] : [];
  });
  // Places in the same town share one pin, so no pin ever moves away from its town.
  const pins: { x: number; y: number; numbers: number[] }[] = [];
  supportPreview.forEach(({ lat, lon }, index) => {
    const [x, y] = [mapX(lon), mapY(lat)];
    const near = pins.find((pin) => Math.hypot(pin.x - x, pin.y - y) < 18);
    if (near) near.numbers.push(index + 1);
    else pins.push({ x, y, numbers: [index + 1] });
  });

  return (
    <main id="main-content" tabIndex={-1} className="public-wrap talent-home">
      <section className="talent-hero" aria-labelledby="talent-title">
        <div className="talent-copy">
          <h1 id="talent-title">{heading.map((line, index) => <span key={line.fr} className={index === 2 ? 'talent-highlight' : undefined}>{t(lang, line)}</span>)}</h1>
          <p className="talent-intro">{intro}</p>
          <div className="talent-cta">
            <a className="btn-primary" href="#/emploi">{t(lang, { fr: 'Explorer les opportunités', ar: 'استكشف الفرص', en: 'Explore opportunities' })}</a>
            <a className="btn-secondary" href="#/projet">{t(lang, { fr: 'Découvrir la plateforme', ar: 'اكتشف المنصة', en: 'Discover the platform' })}</a>
          </div>
          <div className="talent-actions">
            <button type="button" onClick={() => onSpeak(`${heading.map((line) => t(lang, line)).join(' ')}\n${intro}\n${SERVICE_LINKS.map((service) => t(lang, service.label)).join('. ')}.`)}><Volume2 size={17} aria-hidden="true" />{t(lang, { fr: 'Écouter cette page', ar: 'الاستماع إلى الصفحة', en: 'Listen to this page' })}</button>
            <a href="#/amenagement"><Accessibility size={17} aria-hidden="true" />{t(lang, { fr: 'Adapter un bureau en 3D', ar: 'هيّئ مكتبًا ثلاثي الأبعاد', en: 'Adapt an office in 3D' })}</a>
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
        <div className="talent-services">{SERVICE_LINKS.map(({ href, icon: Icon, label, desc }) => (
          <a href={href} key={href}><Icon size={27} aria-hidden="true" /><h3>{t(lang, label)}</h3><p>{t(lang, desc)}</p><ArrowRight size={21} className="flip-rtl" aria-hidden="true" /></a>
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
            <a href="#/lieux"><List size={17} aria-hidden="true" />{t(lang, { fr: 'Consulter la liste', ar: 'عرض القائمة', en: 'Browse the list' })}</a>
          </div>
          <small className="support-source">
            <a href="https://data.gov.ma/">data.gov.ma · ODbL</a>
            {coaphSource && <> · <a href={coaphSource.url}>{t(lang, { fr: 'Répertoire COAPH', ar: 'دليل مراكز التوجيه', en: 'COAPH directory' })}</a> · <time dateTime={coaphSource.updated}>{new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${coaphSource.updated}-01T00:00:00Z`))}</time></>}
            {' · '}<a href="https://www.openstreetmap.org/copyright">{l('Carte © OpenStreetMap', 'الخريطة © OpenStreetMap', 'Map © OpenStreetMap')}</a>
          </small>
        </div>
        <div className="support-preview">
          <div className="support-map" aria-hidden="true">
            <svg viewBox={`0 0 ${MAP_SIZE.join(' ')}`}>
              {places.filter((place) => place.lat && place.lon).map((place) => <circle key={place.id} cx={mapX(place.lon)} cy={mapY(place.lat)} r="2.6" />)}
              {pins.map(({ x, y, numbers }) => {
                const width = 7 + numbers.length * 12;
                return <g key={numbers[0]} transform={`translate(${x} ${y})`}><rect x={-width / 2} y="-9.5" width={width} height="19" rx="9.5" /><text y="4" textAnchor="middle">{numbers.join(' ')}</text></g>;
              })}
            </svg>
          </div>
          <div className="support-results">
            <p role="status">{places.length
              ? <><strong>{new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang).format(places.length)}</strong> {l(places.length > 1 ? 'lieux trouvés' : 'lieu trouvé', 'مكانًا في البيانات', places.length > 1 ? 'places found' : 'place found')}</>
              : l('Aucun résultat dans cet aperçu.', 'لا توجد نتائج في هذه المعاينة.', 'No matches in this preview.')}</p>
            {supportPreview.length > 0 && <>
              <ol>{supportPreview.map((place) => <li key={place.id}>
                <a href={`#/lieux?${new URLSearchParams({ q: place.city, type: place.category })}`}>
                  <strong dir="auto">{lang === 'ar' && place.nameAr ? place.nameAr : place.nameFr}</strong>
                  <small>{t(lang, SUPPORT_KINDS[place.category as keyof typeof SUPPORT_KINDS])} · <bdi>{(lang === 'ar' && regionalStats.regions.find((region) => region.code === place.regionCode)?.nameAr) || place.city}</bdi></small>
                </a>
              </li>)}</ol>
              <small>{t(lang, { fr: 'Accessibilité à vérifier avant de vous déplacer.', ar: 'تأكد من الولوجية قبل التنقل.', en: 'Check accessibility before you travel.' })}</small>
            </>}
          </div>
        </div>
      </section>

      <section className="talent-section action-stories" aria-labelledby="action-title">
        <h2 id="action-title">{l('Découvrez Qadirin en action.','اكتشف قادرين عن قرب.','See Qadirin in action.')}</h2>
        <div>{actionStories.map(([route,label],i)=><a key={route} href={'#/'+route}>{route==='sources'?<RecordJourney lang={lang}/>:<img loading="lazy" alt="" width="480" height="310" src={storyPreview(route,lang)}/>}<span>0{i+1}</span><strong>{label}</strong><ArrowUpRight className="flip-rtl" aria-hidden/></a>)}</div>
      </section>
      <section className="talent-section talent-journey" aria-labelledby="journey-title">
        <div><h2 id="journey-title">{hiba}.</h2><p className="talent-kicker">{t(lang, { fr: 'Profil de démonstration', ar: 'ملف تجريبي', en: 'Demo profile' })}</p><p dir="auto">{t(lang, { fr: DEMO_PASSPORT.profile?.targetJob ?? '', ar: 'مساعدة إدارية · ورزازات', en: 'Administrative assistant' })}{lang !== 'ar' && <> · {DEMO_PASSPORT.city}</>}</p><button type="button" className="btn-primary" onClick={onDemo}>{t(lang, { fr: 'Ouvrir la démo de Hiba', ar: 'فتح حساب هبة التجريبي', en: 'Open Hiba’s demo' })}<ArrowRight size={18} className="flip-rtl" aria-hidden="true" /></button><p><a href="#/a-propos">{l('Lire l’histoire de Hiba','اقرأ قصة هبة','Read Hiba’s story')}</a></p></div>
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

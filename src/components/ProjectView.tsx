import { Building2, HeartHandshake, Landmark, UserRound } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import { t, type TrText } from '../i18n';
import type { Lang } from '../types';
import SourcesView from './SourcesView';

export type LandingSection = 'projet' | 'engagements' | 'comptes' | 'sources' | 'a-propos';

export const LANDING_LINKS: { id: LandingSection; label: { fr: string; ar: string; en: string } }[] = [
  { id: 'projet', label: { fr: 'Comment ça marche ?', ar: 'كيف تعمل المنصة؟', en: 'How does it work?' } },
  { id: 'engagements', label: { fr: 'Nos engagements', ar: 'التزاماتنا', en: 'Our commitments' } },
  { id: 'comptes', label: { fr: 'Pour qui ?', ar: 'لمن؟', en: 'Who is it for?' } },
  { id: 'sources', label: { fr: 'Données ouvertes', ar: 'البيانات المفتوحة', en: 'Open data' } },
  { id: 'a-propos', label: { fr: 'À propos de Qadirin', ar: 'عن قادرين', en: 'About Qadirin' } },
];

// Every line describes something the site does today: check it here when a feature changes.
const COMMITMENTS: { title: TrText; items: TrText[] }[] = [
  {
    title: { fr: 'La dignité des personnes', ar: 'كرامة الإنسان', en: 'People’s dignity' },
    items: [
      { fr: 'Aucun diagnostic médical n’est demandé, seulement les besoins pratiques.', ar: 'لا نطلب أي تشخيص طبي، بل الحاجيات العملية فقط.', en: 'No medical diagnosis is asked for, only practical needs.' },
      { fr: 'L’IA ne note, ne classe et ne refuse aucun candidat. La décision reste humaine.', ar: 'لا يقيّم الذكاء الاصطناعي أي مترشح ولا يرتبه ولا يرفضه. القرار يبقى للإنسان.', en: 'AI never scores, ranks or rejects a candidate. People decide.' },
      { fr: 'Vous choisissez ce que vous partagez, et vous pouvez retirer une candidature.', ar: 'أنت تختار ما تشاركه، ويمكنك سحب طلبك.', en: 'You choose what you share, and you can withdraw an application.' },
      { fr: 'Dans le compte entreprise de démonstration, un refus doit être expliqué par écrit.', ar: 'في حساب الشركة التجريبي، يجب شرح سبب الرفض كتابةً.', en: 'In the demo company account, a refusal must be explained in writing.' },
    ],
  },
  {
    title: { fr: 'La planète', ar: 'البيئة', en: 'The planet' },
    items: [
      { fr: 'Une page d’accueil légère, environ 0,5 Mo, sans vidéo.', ar: 'صفحة رئيسية خفيفة، حوالي 0.5 ميغابايت، دون فيديو.', en: 'A light home page, about 0.5 MB, with no video.' },
      { fr: 'L’IA travaille seulement quand vous la demandez. Les adresses viennent directement des données publiques, sans IA.', ar: 'لا يعمل الذكاء الاصطناعي إلا عندما تطلبه. أما العناوين فتأتي مباشرة من البيانات العمومية دونه.', en: 'AI runs only when you ask for it. Addresses come straight from public data, without AI.' },
      { fr: 'Le travail à distance et les lieux proches évitent des trajets.', ar: 'العمل عن بُعد والأماكن القريبة يقللان التنقل.', en: 'Remote work and nearby places avoid some travel.' },
    ],
  },
  {
    title: { fr: 'Le potentiel humain', ar: 'الطاقات البشرية', en: 'Human potential' },
    items: [
      { fr: 'L’entreprise lit d’abord les compétences et l’expérience, ensuite les aménagements.', ar: 'تقرأ الشركة المهارات والتجربة أولًا، ثم التهيئات.', en: 'Companies read skills and experience first, then adjustments.' },
      { fr: 'On adapte le poste à la personne, et non l’inverse.', ar: 'نكيّف المنصب مع الشخص، وليس العكس.', en: 'The job is adapted to the person, not the reverse.' },
      { fr: 'Pour chaque offre, vous voyez ce que vous savez faire, ce que vous pouvez apprendre et qui peut vous aider.', ar: 'في كل عرض ترى ما تتقنه، وما يمكنك تعلمه، ومن يمكنه مساعدتك.', en: 'For each job, you see what you can do, what you can learn and who can help.' },
    ],
  },
  {
    title: { fr: 'Ce qui manque encore', ar: 'ما ينقصنا بعد', en: 'What is still missing' },
    items: [
      { fr: 'Faire tester le site par des personnes en situation de handicap.', ar: 'أن يجرّب الموقعَ أشخاصٌ في وضعية إعاقة.', en: 'Having people with disabilities test the site.' },
      { fr: 'Mesurer l’énergie utilisée par le site et par l’IA.', ar: 'قياس الطاقة التي يستهلكها الموقع والذكاء الاصطناعي.', en: 'Measuring the energy used by the site and the AI.' },
    ],
  },
];

export function ProjectView({ lang, section }: { lang: Lang; section: LandingSection }) {
  const steps = [
    {
      title: { fr: 'Remplir un seul formulaire', ar: 'املأ استمارة واحدة', en: 'Fill in one form' },
      text: { fr: 'Études, expérience, travail recherché et aménagements utiles. Aucun diagnostic médical.', ar: 'الدراسة والتجربة والعمل المطلوب والتهيئة اللازمة، دون أي تشخيص طبي.', en: 'Education, experience, job wanted, and useful adjustments. No medical diagnosis.' },
    },
    {
      title: { fr: 'Obtenir son CV', ar: 'احصل على سيرتك الذاتية', en: 'Get your CV' },
      text: { fr: 'Il est créé automatiquement en arabe, en français ou en anglais, prêt à enregistrer en PDF.', ar: 'تُنشأ تلقائيًا بالعربية أو الفرنسية أو الإنجليزية، وجاهزة للحفظ بصيغة PDF.', en: 'It is created automatically in Arabic, French, or English, ready to save as a PDF.' },
    },
    {
      title: { fr: 'Choisir qui voit quoi', ar: 'اختر من يرى ماذا', en: 'Choose who sees what' },
      text: { fr: 'Rien n’est partagé avec une entreprise sans votre accord.', ar: 'لا يُشارك أي شيء مع الشركات دون موافقتك.', en: 'Nothing is shared with a company without your consent.' },
    },
  ];

  const audiences = [
    { icon: UserRound, title: { fr: 'Personnes en situation de handicap', ar: 'الأشخاص في وضعية إعاقة', en: 'People with disabilities' }, text: { fr: 'Profil, CV, offres, droits et lieux d’aide.', ar: 'الملف المهني، السيرة الذاتية، فرص الشغل، الحقوق ومراكز المساعدة.', en: 'Profile, CV, jobs, rights, and places that help.' } },
    { icon: Building2, title: { fr: 'Entreprises', ar: 'الشركات', en: 'Companies' }, text: { fr: 'Profils partagés avec accord, aide à l’adaptation d’un poste et offres accessibles.', ar: 'الملفات المشارَكة بموافقة أصحابها، المساعدة على تهيئة المناصب، ونشر عروض ولوجة.', en: 'Profiles shared with consent, help adapting a job, and accessible offers.' } },
    { icon: HeartHandshake, title: { fr: 'Associations et centres COAPH', ar: 'الجمعيات ومراكز COAPH', en: 'Associations and COAPH centers' }, text: { fr: 'Vérification sur le terrain de l’accessibilité des lieux signalés.', ar: 'التحقق ميدانيًا من ولوجية الأماكن المبلّغ عنها.', en: 'On-site checks of the accessibility of reported places.' } },
    { icon: Landmark, title: { fr: 'Ministère et décideurs', ar: 'الوزارة وصناع القرار', en: 'Ministry and policymakers' }, text: { fr: 'Chiffres par région pour orienter les projets, sans noms.', ar: 'أرقام حسب الجهات لتوجيه المشاريع، دون أسماء.', en: 'Figures by region to guide projects, without names.' } },
  ];

  const { rgph2024 } = qadirinSummary;

  return (
    <main id="main-content" tabIndex={-1} className="public-wrap project-wrap">
      <h1>{t(lang, LANDING_LINKS.find((link) => link.id === section)!.label)}</h1>
      <nav className="project-links" aria-label={t(lang, { fr: 'À propos de Qadirin', ar: 'عن قادرين', en: 'About Qadirin' })}>
        {LANDING_LINKS.map(({ id, label }) => <a key={id} href={`#/${id}`} aria-current={id === section ? 'page' : undefined}>{t(lang, label)}</a>)}
      </nav>
      {section === 'projet' && (
      <section id="projet" className="landing-section">
        <p className="landing-lead">
          {t(lang, {
            fr: `Au Maroc, seulement ${rgph2024.employedPct} % des personnes en situation de handicap ont un emploi (RGPH 2024). Les droits, les aides et les offres existent, mais ils sont dispersés. Qadirin les réunit au même endroit.`,
            ar: `في المغرب، ${rgph2024.employedPct}% فقط من الأشخاص في وضعية إعاقة لديهم عمل (إحصاء 2024). الحقوق والمساعدات وفرص الشغل موجودة لكنها متفرقة، وقادرين تجمعها في مكان واحد.`,
            en: `In Morocco, only ${rgph2024.employedPct}% of people with disabilities have a job (2024 census). Rights, support, and jobs exist but are scattered. Qadirin brings them together in one place.`,
          })}
        </p>
        <ol className="landing-steps">
          {steps.map((s) => (
            <li key={s.title.fr}>
              <h3>{t(lang, s.title)}</h3>
              <p>{t(lang, s.text)}</p>
            </li>
          ))}
        </ol>
      </section>
      )}

      {section === 'engagements' && (
      <section id="engagements" className="landing-section">
        <p className="landing-lead">
          {t(lang, {
            fr: 'Une IA prosociale sert les personnes, la planète et le potentiel humain. Voici ce que Qadirin fait vraiment, et ce qui manque encore.',
            ar: 'الذكاء الاصطناعي لصالح الإنسان يخدم الناس والبيئة والطاقات البشرية. هذا ما تقوم به قادرين فعلًا، وما ينقصها بعد.',
            en: 'Prosocial AI serves people, the planet and human potential. Here is what Qadirin really does, and what is still missing.',
          })}
        </p>
        <dl className="landing-facts">
          {COMMITMENTS.map(({ title, items }) => (
            <div key={title.fr}>
              <dt>{t(lang, title)}</dt>
              <dd><ul>{items.map((item) => <li key={item.fr}>{t(lang, item)}</li>)}</ul></dd>
            </div>
          ))}
        </dl>
      </section>
      )}

      {section === 'comptes' && (
      <section id="comptes" className="landing-section">
        <ul className="landing-audiences">
          {audiences.map(({ icon: Icon, title, text }) => (
            <li key={title.fr}>
              <Icon size={24} aria-hidden="true" />
              <div>
                <h3>{t(lang, title)}</h3>
                <p>{t(lang, text)}</p>
              </div>
            </li>
          ))}
        </ul>
        <a href="#/connexion" className="btn-primary landing-link">
          {t(lang, { fr: 'Essayer un compte de démonstration', ar: 'جرّب حسابًا تجريبيًا', en: 'Try a demo account' })}
        </a>
      </section>
      )}

      {section === 'sources' && <SourcesView lang={lang} />}

      {section === 'a-propos' && (
      <section id="a-propos" className="landing-section">
        <p className="landing-lead">
          {t(lang, {
            fr: 'Nous sommes l’équipe 11 du Hackathon Open Data, 3e édition. Nous transformons les données publiques marocaines en un service simple pour les personnes en situation de handicap.',
            ar: 'نحن الفريق 11 في هاكاثون البيانات المفتوحة، الدورة الثالثة. نحوّل البيانات العمومية المغربية إلى خدمة بسيطة للأشخاص في وضعية إعاقة.',
            en: 'We are team 11 of the Open Data Hackathon, 3rd edition. We turn Moroccan public data into a simple service for people with disabilities.',
          })}
        </p>
        <dl className="landing-facts">
          <div>
            <dt>{t(lang, { fr: 'Nos données', ar: 'بياناتنا', en: 'Our data' })}</dt>
            <dd>{t(lang, { fr: '1 414 structures officielles publiées sur data.gov.ma.', ar: '1414 مؤسسة رسمية منشورة على data.gov.ma.', en: '1,414 official places published on data.gov.ma.' })}</dd>
          </div>
          <div>
            <dt>{t(lang, { fr: 'Votre vie privée', ar: 'خصوصيتك', en: 'Your privacy' })}</dt>
            <dd>{t(lang, { fr: 'Jamais de diagnostic médical. Sans compte, vos réponses restent sur votre appareil. Avec un compte, vous choisissez qui les voit. Seuls les textes et photos que vous soumettez aux outils d’IA sont envoyés à Claude.', ar: 'لا نطلب أي تشخيص طبي، بدون حساب تبقى أجوبتك على جهازك، ومع الحساب تختار من يراها. لا يُرسل إلى Claude إلا ما تقدمه لأدوات الذكاء الاصطناعي من نصوص وصور.', en: 'Never a medical diagnosis. Without an account, your answers stay on your device. With one, you choose who sees them. Only the text and photos you submit to the AI tools are sent to Claude.' })}</dd>
          </div>
          <div>
            <dt>{t(lang, { fr: 'Où en est le projet ?', ar: 'أين وصل المشروع؟', en: 'Project status' })}</dt>
            <dd>{t(lang, { fr: 'C’est un prototype : les offres d’entreprises affichées sont des exemples.', ar: 'نسخة أولية: عروض الشركات المعروضة أمثلة تجريبية.', en: 'This is a prototype: the company offers shown are examples.' })}</dd>
          </div>
        </dl>
      </section>
      )}
    </main>
  );
}

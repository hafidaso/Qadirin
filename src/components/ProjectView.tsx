import { Building2, HeartHandshake, Landmark, UserRound } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import { t } from '../i18n';
import type { Lang } from '../types';
import SourcesView from './SourcesView';

export type LandingSection = 'projet' | 'comptes' | 'sources' | 'a-propos';

export const LANDING_LINKS: { id: LandingSection; label: { fr: string; ar: string; en: string } }[] = [
  { id: 'projet', label: { fr: 'Le projet', ar: 'المشروع', en: 'The project' } },
  { id: 'comptes', label: { fr: 'Pour qui ?', ar: 'لمن؟', en: 'Who is it for?' } },
  { id: 'sources', label: { fr: 'Nos sources', ar: 'مصادرنا', en: 'Our sources' } },
  { id: 'a-propos', label: { fr: 'Qui sommes-nous ?', ar: 'من نحن؟', en: 'About us' } },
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

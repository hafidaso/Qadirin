import { ArrowRight, Building2, FileText, HeartHandshake, Landmark, UserRound } from 'lucide-react';
import { supabase } from '../utils/supabase';
import AuthForm, { type SignupRole } from './AuthForm';
import { copyFor, t, type TrText } from '../i18n';
import type { AccountRole, Lang } from '../types';

interface LoginViewProps {
  lang: Lang;
  signup?: boolean;
  signupAs: string | null; // account type in the address, not yet checked
  hasProfile: boolean;
  accountEmail: string; // '' = signed out
  recovering: boolean;
  onAccount: () => void;
  onEnter: (role: AccountRole, demo: boolean) => void;
}

const DEMOS: { role: AccountRole; icon: typeof Building2; label: TrText }[] = [
  {
    role: 'jeune',
    icon: FileText,
    label: { fr: 'Personne : Hiba', ar: 'باحثة عن عمل: هبة', en: 'Job seeker: Hiba' },
  },
  { role: 'employer', icon: Building2, label: { fr: 'Entreprise', ar: 'شركة', en: 'Company' } },
  { role: 'association', icon: HeartHandshake, label: { fr: 'Association', ar: 'جمعية', en: 'Association' } },
  { role: 'decider', icon: Landmark, label: { fr: 'Ministère', ar: 'وزارة', en: 'Ministry' } },
];

const PROFILES: { role: SignupRole; icon: typeof Building2; label: TrText; desc: TrText }[] = [
  {
    role: 'person',
    icon: UserRound,
    label: { fr: 'Candidat', ar: 'مترشح(ة)', en: 'Candidate' },
    desc: {
      fr: 'Je recherche une opportunité professionnelle.',
      ar: 'أبحث عن فرصة مهنية.',
      en: 'I am looking for a job opportunity.',
    },
  },
  {
    role: 'employer',
    icon: Building2,
    label: { fr: 'Employeur', ar: 'مشغّل', en: 'Employer' },
    desc: {
      fr: 'Je souhaite recruter des talents.',
      ar: 'أرغب في توظيف الكفاءات.',
      en: 'I want to recruit talent.',
    },
  },
  {
    role: 'association',
    icon: HeartHandshake,
    label: { fr: 'Association ou centre COAPH', ar: 'جمعية أو مركز COAPH', en: 'Association or COAPH centre' },
    desc: {
      fr: 'J’accompagne des personnes à mobilité réduite.',
      ar: 'أواكب الأشخاص من ذوي الاحتياجات الخاصة.',
      en: 'I support people with disabilities.',
    },
  },
  {
    role: 'decider',
    icon: Landmark,
    label: { fr: 'Ministère ou administration', ar: 'وزارة أو إدارة', en: 'Ministry or public body' },
    desc: {
      fr: 'Je consulte les chiffres pour orienter les projets.',
      ar: 'أطّلع على الأرقام لتوجيه المشاريع.',
      en: 'I use figures to guide projects.',
    },
  },
];

export default function LoginView({
  lang,
  signup,
  signupAs,
  hasProfile,
  accountEmail,
  recovering,
  onAccount,
  onEnter,
}: LoginViewProps) {
  const entry = (Icon: typeof Building2, title: string, desc: string, onClick: () => void) => (
    <button type="button" className="login-entry" onClick={onClick}>
      <Icon size={22} aria-hidden="true" />
      <span className="login-entry-text">
        <strong>{title}</strong>
        {desc && <span>{desc}</span>}
      </span>
      <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
    </button>
  );

  if (recovering) {
    return (
      <main id="main-content" tabIndex={-1} className="public-wrap login-wrap">
        <AuthForm key="recovering" lang={lang} recovering onDone={onAccount} />
      </main>
    );
  }

  const l = copyFor(lang);
  const visuals = {
    person: ['qadirin-hero', l('Votre parcours commence ici.', 'مسارك يبدأ هنا.', 'Your journey starts here.')],
    association: [
      'story/association',
      l(
        'Votre connaissance du terrain fait la différence.',
        'معرفتك بالميدان تصنع الفرق.',
        'Your local knowledge makes a difference.',
      ),
    ],
    employer: [
      'qadirin-employers',
      l(
        'Ouvrez votre recrutement à davantage de talents.',
        'افتح باب التوظيف لمزيد من الكفاءات.',
        'Open recruitment to more talent.',
      ),
    ],
    decider: [
      'story/decider',
      l('Chaque territoire mérite d’être visible.', 'كل منطقة تستحق أن تُرى.', 'Every region deserves to be seen.'),
    ],
    welcome: ['story/studio', l('Le talent est partout.', 'الموهبة في كل مكان.', 'Talent is everywhere.')],
  };
  const [image, message] = visuals[(signup && PROFILES.find((p) => p.role === signupAs)?.role) || 'welcome'];
  const illustration = (
    <div className="auth-visual">
      <img src={'/media/' + image + '.webp'} alt="" />
      <p>{message}</p>
    </div>
  );
  if (signup && supabase && !accountEmail) {
    const chosen = PROFILES.find(({ role }) => role === signupAs);
    return (
      <main id="main-content" tabIndex={-1} className="public-wrap login-wrap auth-spread">
        {illustration}
        <div className="auth-content">
          {chosen ? (
            <AuthForm lang={lang} signupAs={chosen} onDone={onAccount} />
          ) : (
            <>
              <h1>{t(lang, { fr: 'Quel est votre profil ?', ar: 'ما هي صفتك؟', en: 'What is your profile?' })}</h1>
              <ul className="login-list">
                {PROFILES.map(({ role, icon: Icon, label, desc }) => (
                  <li key={role}>
                    <a className="login-entry" href={`#/inscription?profil=${role}`}>
                      <Icon size={22} aria-hidden="true" />
                      <span className="login-entry-text">
                        <strong>{t(lang, label)}</strong>
                        <span>{t(lang, desc)}</span>
                      </span>
                      <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="login-links">
                <a href="#/connexion">
                  {t(lang, { fr: 'J’ai déjà un compte', ar: 'لدي حساب', en: 'I already have an account' })}
                </a>
              </div>
            </>
          )}
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="public-wrap login-wrap auth-spread">
      {illustration}
      <div className="auth-content">
        {supabase && !accountEmail ? (
          <AuthForm lang={lang} onDone={onAccount} />
        ) : (
          <h1>{t(lang, { fr: 'Connexion', ar: 'تسجيل الدخول', en: 'Sign in' })}</h1>
        )}
        {accountEmail && (
          <div className="login-list">
            {entry(
              UserRound,
              t(lang, { fr: 'Continuer avec mon compte', ar: 'المتابعة بحسابي', en: 'Continue with my account' }),
              accountEmail,
              onAccount,
            )}
          </div>
        )}

        <details className="login-top" open={new URLSearchParams(window.location.hash.split('?')[1]).has('demo')}>
          <summary>{l('Explorer une démonstration', 'استكشف تجربة', 'Explore a demo')}</summary>
          <h2 id="login-demo">
            {t(lang, {
              fr: 'Essayer avec des données d’exemple',
              ar: 'تجربة ببيانات غير حقيقية',
              en: 'Try with sample data',
            })}
          </h2>
          <div className="login-demos">
            {DEMOS.map(({ role, icon: Icon, label }) => (
              <button key={role} type="button" className="btn-secondary" onClick={() => onEnter(role, true)}>
                <Icon size={18} aria-hidden="true" />
                {t(lang, label)}
              </button>
            ))}
          </div>
        </details>
        <section className="login-other" aria-labelledby="login-free">
          <h2 id="login-free">{t(lang, { fr: 'Sans compte', ar: 'بدون حساب', en: 'Without an account' })}</h2>
          <div className="login-list">
            {entry(
              UserRound,
              hasProfile
                ? t(lang, {
                    fr: 'Continuer avec mon profil',
                    ar: 'المتابعة بملفي',
                    en: 'Continue with my profile',
                  })
                : t(lang, { fr: 'Créer mon profil', ar: 'إنشاء ملفي', en: 'Create my profile' }),
              t(lang, {
                fr: 'Vos réponses restent sur cet appareil.',
                ar: 'تبقى أجوبتك على هذا الجهاز.',
                en: 'Your answers stay on this device.',
              }),
              () => onEnter('jeune', false),
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

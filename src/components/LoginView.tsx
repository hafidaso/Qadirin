import { ArrowRight, Building2, FileText, HeartHandshake, Landmark, UserRound } from 'lucide-react';
import { supabase } from '../utils/supabase';
import AuthForm from './AuthForm';
import { t, type TrText } from '../i18n';
import type { AccountRole, Lang } from '../types';

interface LoginViewProps {
  lang: Lang;
  forEmployer: boolean;
  hasProfile: boolean;
  accountEmail: string; // '' = signed out
  recovering: boolean;
  onAccount: () => void;
  onEnter: (role: AccountRole, demo: boolean) => void;
}

const DEMOS: { role: AccountRole; icon: typeof Building2; label: TrText }[] = [
  { role: 'jeune', icon: FileText, label: { fr: 'Personne : Hiba', ar: 'باحثة عن عمل: هبة', en: 'Job seeker: Hiba' } },
  { role: 'employer', icon: Building2, label: { fr: 'Entreprise', ar: 'شركة', en: 'Company' } },
  { role: 'association', icon: HeartHandshake, label: { fr: 'Association', ar: 'جمعية', en: 'Association' } },
  { role: 'decider', icon: Landmark, label: { fr: 'Ministère', ar: 'وزارة', en: 'Ministry' } },
];

export default function LoginView({ lang, forEmployer, hasProfile, accountEmail, recovering, onAccount, onEnter }: LoginViewProps) {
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

  return (
    <main id="main-content" tabIndex={-1} className="public-wrap login-wrap">
      <section className="login-top" aria-labelledby="login-demo">
        <h2 id="login-demo">{t(lang, { fr: 'Essayer avec des données d’exemple', ar: 'تجربة ببيانات غير حقيقية', en: 'Try with sample data' })}</h2>
        <div className="login-demos">
          {DEMOS.map(({ role, icon: Icon, label }) => (
            <button key={role} type="button" className="btn-secondary" onClick={() => onEnter(role, true)}>
              <Icon size={18} aria-hidden="true" />{t(lang, label)}
            </button>
          ))}
        </div>
      </section>
      {supabase && !accountEmail ? (
        <AuthForm lang={lang} forEmployer={forEmployer} onDone={onAccount} />
      ) : (
        <h1>{t(lang, { fr: 'Connexion', ar: 'تسجيل الدخول', en: 'Sign in' })}</h1>
      )}
      {accountEmail && (
        <div className="login-list">
          {entry(UserRound, t(lang, { fr: 'Continuer avec mon compte', ar: 'المتابعة بحسابي', en: 'Continue with my account' }), accountEmail, onAccount)}
        </div>
      )}

      <section className="login-other" aria-labelledby="login-free">
        <h2 id="login-free">{t(lang, { fr: 'Sans compte', ar: 'بدون حساب', en: 'Without an account' })}</h2>
        <div className="login-list">
          {entry(
            UserRound,
            hasProfile ? t(lang, { fr: 'Continuer avec mon profil', ar: 'المتابعة بملفي', en: 'Continue with my profile' }) : t(lang, { fr: 'Créer mon profil', ar: 'إنشاء ملفي', en: 'Create my profile' }),
            t(lang, { fr: 'Vos réponses restent sur cet appareil.', ar: 'تبقى أجوبتك على هذا الجهاز.', en: 'Your answers stay on this device.' }),
            () => onEnter('jeune', false)
          )}
        </div>
      </section>
    </main>
  );
}

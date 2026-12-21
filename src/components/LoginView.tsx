import { useState } from 'react';
import { ArrowRight, Building2, Database, FileText, HeartHandshake, Landmark, UserRound } from 'lucide-react';
import { supabase } from '../utils/supabase';
import AuthForm from './AuthForm';
import { UI, t } from '../i18n';
import type { AccountRole, Lang } from '../types';

interface LoginViewProps {
  lang: Lang;
  initialGroup?: 'person' | 'organisation' | null;
  hasProfile: boolean;
  accountEmail: string; // '' = signed out
  recovering: boolean;
  onAccount: () => void;
  onEnter: (role: AccountRole, demo: boolean) => void;
}

const ORGANISATIONS: { role: AccountRole; icon: typeof Building2 }[] = [
  { role: 'employer', icon: Building2 },
  { role: 'association', icon: HeartHandshake },
  { role: 'decider', icon: Landmark },
  { role: 'opendata', icon: Database },
];

export default function LoginView({ lang, initialGroup = null, hasProfile, accountEmail, recovering, onAccount, onEnter }: LoginViewProps) {
  const [group, setGroup] = useState<'person' | 'organisation' | null>(initialGroup);
  const demo = t(lang, { fr: 'Démo', ar: 'تجريبي', en: 'Demo' });

  const entry = (key: string, Icon: typeof Building2, title: string, desc: string, onClick: () => void, isDemo: boolean) => (
    <li key={key}>
      <button type="button" className="login-entry" id={`entry-${key}`} onClick={onClick}>
        <Icon size={22} aria-hidden="true" />
        <span className="login-entry-text">
          <strong>{title}</strong>
          <span>{desc}</span>
        </span>
        {isDemo && <span className="status-cell status-miss">{demo}</span>}
        <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
      </button>
    </li>
  );

  const orTitle = supabase && (
    <h2 className="section-title login-or">{t(lang, { fr: 'Ou sans compte', ar: 'أو بدون حساب', en: 'Or without an account' })}</h2>
  );

  if (recovering) {
    return (
      <main id="main-content" tabIndex={-1} className="public-wrap login-wrap">
        <h1>{t(lang, { fr: 'Connexion', ar: 'تسجيل الدخول', en: 'Sign in' })}</h1>
        <div style={{ marginTop: '1.25rem' }}><AuthForm lang={lang} kind="person" recovering onDone={onAccount} /></div>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="public-wrap login-wrap">
      <h1>{t(lang, { fr: 'Connexion', ar: 'تسجيل الدخول', en: 'Sign in' })}</h1>
      {accountEmail && (
        <ul className="login-list" style={{ marginTop: '1.25rem' }}>
          {entry('account', UserRound, t(lang, { fr: 'Continuer avec mon compte', ar: 'المتابعة بحسابي', en: 'Continue with my account' }), accountEmail, onAccount, false)}
        </ul>
      )}
      <p className="landing-lead" id="login-q">{t(lang, { fr: 'Quel espace souhaitez-vous ouvrir ?', ar: 'أي فضاء تريد فتحه؟', en: 'Which workspace would you like to open?' })}</p>

      <div className="login-groups" role="group" aria-labelledby="login-q">
        <button type="button" className="login-group" aria-expanded={group === 'person'} aria-controls="login-choices" onClick={() => setGroup('person')}>
          <UserRound size={25} aria-hidden="true" />
          {t(lang, { fr: 'Je cherche un emploi', ar: 'أبحث عن عمل', en: 'I’m looking for work' })}
        </button>
        {[
          { icon: Building2, label: { fr: 'Je recrute', ar: 'أبحث عن موظفين', en: 'I’m hiring' } },
          { icon: HeartHandshake, label: { fr: 'Je représente une association', ar: 'أمثّل جمعية', en: 'I represent an association' } },
          { icon: Landmark, label: { fr: 'Je représente une administration', ar: 'أمثّل إدارة', en: 'I represent a public body' } },
        ].map(({ icon: Icon, label }, index) => (
          <button key={label.fr} type="button" className="login-group" aria-controls="login-choices" onClick={() => {
            setGroup('organisation');
            requestAnimationFrame(() => document.getElementById(`entry-${ORGANISATIONS[index].role}`)?.focus());
          }}><Icon size={25} aria-hidden="true" />{t(lang, label)}</button>
        ))}
      </div>
      <ul className="login-list">
        {entry('hiba', FileText,
          t(lang, { fr: 'Découvrir le compte de Hiba', ar: 'اكتشف حساب هبة', en: 'Explore Hiba’s account' }),
          t(lang, { fr: 'Un profil déjà rempli pour découvrir le service.', ar: 'ملف معبأ مسبقًا لاكتشاف الخدمة.', en: 'A completed profile to discover the service.' }),
          () => onEnter('jeune', true), true)}
      </ul>

      <div id="login-choices">
        {group === 'person' && (
          <>
          {supabase && !accountEmail && <AuthForm key="person" lang={lang} kind="person" onDone={onAccount} />}
          {orTitle}
          <ul className="login-list">
            {entry(
              'mine', UserRound,
              hasProfile ? t(lang, { fr: 'Continuer avec mon profil', ar: 'المتابعة بملفي', en: 'Continue with my profile' }) : t(lang, { fr: 'Créer mon profil', ar: 'إنشاء ملفي', en: 'Create my profile' }),
              t(lang, { fr: 'Sans mot de passe. Vos réponses restent sur cet appareil.', ar: 'بدون كلمة مرور. تبقى أجوبتك على هذا الجهاز.', en: 'No password. Your answers stay on this device.' }),
              () => onEnter('jeune', false), false
            )}
          </ul>
          </>
        )}
        {group === 'organisation' && (
          <>
            {supabase && !accountEmail && <AuthForm key="organisation" lang={lang} kind="organisation" onDone={onAccount} />}
            {orTitle}
            <ul className="login-list">
              {ORGANISATIONS.map(({ role, icon }) => entry(role, icon, t(lang, UI.roles[role].title), t(lang, UI.roles[role].desc), () => onEnter(role, true), true))}
            </ul>
            <p className="rights-meta">
              {t(lang, { fr: 'Ces comptes de démonstration contiennent des données d’exemple.', ar: 'تحتوي هذه الحسابات التجريبية على بيانات للتجربة فقط.', en: 'These demo accounts contain sample data.' })}
            </p>
          </>
        )}
      </div>
    </main>
  );
}

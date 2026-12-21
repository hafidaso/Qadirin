import { useEffect, useRef, useState } from 'react';
import { LogIn } from 'lucide-react';
import { regionalStats } from '../data/qadirinData';
import { supabase } from '../utils/supabase';
import { t, type TrText } from '../i18n';
import type { Lang } from '../types';

type Mode = 'signin' | 'signup' | 'forgot' | 'newPassword';

interface AuthFormProps {
  lang: Lang;
  forEmployer?: boolean;
  recovering?: boolean;
  onDone: () => void;
}

const MIN_PASSWORD = 8;

function errorText(code: string | undefined): TrText {
  switch (code) {
    case 'invalid_credentials':
      return { fr: 'E-mail ou mot de passe incorrect.', ar: 'البريد أو كلمة المرور غير صحيحة.', en: 'Wrong email or password.' };
    case 'email_not_confirmed':
      return { fr: 'Ouvrez d’abord le lien reçu par e-mail pour confirmer votre compte.', ar: 'افتح أولًا الرابط الذي وصلك بالبريد لتأكيد حسابك.', en: 'First open the link we emailed you to confirm your account.' };
    case 'weak_password':
      return { fr: 'Choisissez un mot de passe plus long ou plus difficile à deviner.', ar: 'اختر كلمة مرور أطول أو أصعب تخمينًا.', en: 'Choose a password that is longer or harder to guess.' };
    case 'same_password':
      return { fr: 'Choisissez un mot de passe différent de l’ancien.', ar: 'اختر كلمة مرور مختلفة عن القديمة.', en: 'Choose a password different from the old one.' };
    case 'email_address_invalid':
      return { fr: 'Cette adresse e-mail n’est pas valide.', ar: 'عنوان البريد غير صالح.', en: 'This email address is not valid.' };
    case 'email_address_not_authorized':
      return { fr: 'Les inscriptions ne sont pas encore ouvertes. Vous pouvez continuer sans compte.', ar: 'التسجيل غير مفتوح بعد. يمكنك المتابعة بدون حساب.', en: 'Sign-up is not open yet. You can continue without an account.' };
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return { fr: 'Trop d’essais. Attendez un moment, puis réessayez.', ar: 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.', en: 'Too many attempts. Wait a moment, then try again.' };
    default:
      return { fr: 'Cela n’a pas fonctionné. Vérifiez votre connexion et réessayez.', ar: 'لم تنجح العملية. تحقق من الاتصال وأعد المحاولة.', en: 'That did not work. Check your connection and try again.' };
  }
}

export default function AuthForm({ lang, forEmployer = false, recovering = false, onDone }: AuthFormProps) {
  const [mode, setMode] = useState<Mode>(recovering ? 'newPassword' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState(forEmployer ? 'employer' : 'person');
  const [orgName, setOrgName] = useState('');
  const [region, setRegion] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TrText | null>(null);
  const [notice, setNotice] = useState<TrText | null>(null);

  const title = useRef<HTMLHeadingElement>(null);
  const firstMode = useRef(mode);

  // The page changes under the button that was pressed: start again from its title.
  useEffect(() => {
    if (mode !== firstMode.current) title.current?.focus();
    firstMode.current = mode;
  }, [mode]);

  const switchTo = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setError(null);
    const emailRedirectTo = window.location.origin + window.location.pathname;
    let failure: { code?: string } | null = null;
    let done = false;

    if (mode === 'signin') {
      failure = (await supabase.auth.signInWithPassword({ email, password })).error;
      done = true;
    } else if (mode === 'newPassword') {
      failure = (await supabase.auth.updateUser({ password })).error;
      done = true;
    } else if (mode === 'forgot') {
      failure = (await supabase.auth.resetPasswordForEmail(email, { redirectTo: emailRedirectTo })).error;
      if (!failure) setNotice({ fr: 'Si un compte existe avec cet e-mail, un lien vient d’être envoyé. Ouvrez-le sur cet appareil.', ar: 'إذا كان هناك حساب بهذا البريد، فقد أرسلنا إليه رابطًا. افتحه على هذا الجهاز.', en: 'If an account exists with this email, a link has been sent. Open it on this device.' });
    } else {
      const data = role === 'person' ? { role } : { role, org_name: orgName.trim(), region_code: role === 'association' ? region : '' };
      const res = await supabase.auth.signUp({ email, password, options: { data, emailRedirectTo } });
      failure = res.error;
      done = Boolean(res.data.session);
      if (!failure && !done) setNotice({ fr: 'Presque fini : ouvrez le lien envoyé à votre adresse e-mail, puis connectez-vous.', ar: 'بقيت خطوة: افتح الرابط الذي أرسلناه إلى بريدك، ثم سجّل الدخول.', en: 'Almost done: open the link sent to your email address, then sign in.' });
    }

    setBusy(false);
    if (failure) setError(errorText(failure.code));
    else if (done) onDone();
    else setPassword('');
  };

  const isNew = mode === 'signup' || mode === 'newPassword';
  const submitLabel: Record<Mode, TrText> = {
    signin: { fr: 'Se connecter', ar: 'دخول', en: 'Sign in' },
    signup: role === 'person' ? { fr: 'Créer mon compte', ar: 'إنشاء حسابي', en: 'Create my account' } : { fr: 'Demander un compte', ar: 'طلب حساب', en: 'Request an account' },
    forgot: { fr: 'Recevoir un lien', ar: 'أرسل لي الرابط', en: 'Send me a link' },
    newPassword: { fr: 'Enregistrer le mot de passe', ar: 'حفظ كلمة المرور', en: 'Save password' },
  };

  const titles: Record<Mode, TrText> = {
    signin: { fr: 'Connexion', ar: 'تسجيل الدخول', en: 'Sign in' },
    signup: { fr: 'Créer un compte', ar: 'إنشاء حساب', en: 'Create an account' },
    forgot: { fr: 'Mot de passe oublié', ar: 'نسيت كلمة المرور', en: 'Forgotten password' },
    newPassword: { fr: 'Choisir un nouveau mot de passe', ar: 'اختر كلمة مرور جديدة', en: 'Choose a new password' },
  };

  return (
    <form className="panel form-stack login-form" onSubmit={(e) => void submit(e)}>
      <h1 ref={title} tabIndex={-1}>{t(lang, titles[mode])}</h1>

      {mode === 'signup' && (
        <>
          <div>
            <label className="field-label" htmlFor="au-role">{t(lang, { fr: 'Ce compte est pour', ar: 'هذا الحساب لـ', en: 'This account is for' })}</label>
            <select id="au-role" className="input-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="person">{t(lang, { fr: 'Une personne qui cherche un emploi', ar: 'شخص يبحث عن عمل', en: 'A person looking for work' })}</option>
              <option value="employer">{t(lang, { fr: 'Une entreprise', ar: 'شركة', en: 'A company' })}</option>
              <option value="association">{t(lang, { fr: 'Une association ou un centre COAPH', ar: 'جمعية أو مركز COAPH', en: 'An association or COAPH center' })}</option>
              <option value="decider">{t(lang, { fr: 'Un ministère ou une administration', ar: 'وزارة أو إدارة', en: 'A ministry or public body' })}</option>
            </select>
          </div>
          {role !== 'person' && (
          <div>
            <label className="field-label" htmlFor="au-org">{t(lang, { fr: 'Nom de l’organisation', ar: 'اسم المؤسسة', en: 'Organisation name' })}</label>
            <input id="au-org" className="input-text" autoComplete="organization" required pattern=".*\S.*" maxLength={120} value={orgName} onChange={(e) => setOrgName(e.target.value)} />
          </div>
          )}
          {role === 'association' && (
            <div>
              <label className="field-label" htmlFor="au-region">{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</label>
              <select id="au-region" className="input-select" required value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">{t(lang, { fr: 'Choisir…', ar: 'اختر…', en: 'Choose…' })}</option>
                {regionalStats.regions.map((r) => <option key={r.code} value={r.code}>{lang === 'ar' ? r.nameAr : r.nameFr}</option>)}
              </select>
            </div>
          )}
        </>
      )}

      {mode !== 'newPassword' && (
        <div>
          <label className="field-label" htmlFor="au-email">{t(lang, { fr: 'Adresse e-mail', ar: 'البريد الإلكتروني', en: 'Email address' })}</label>
          <input id="au-email" type="email" dir="ltr" className="input-text" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value.trim())} />
        </div>
      )}
      {mode !== 'forgot' && (
        <div>
          <label className="field-label" htmlFor="au-pass">
            {isNew
              ? t(lang, { fr: `Mot de passe (${MIN_PASSWORD} caractères au moins)`, ar: `كلمة المرور (${MIN_PASSWORD} أحرف على الأقل)`, en: `Password (at least ${MIN_PASSWORD} characters)` })
              : t(lang, { fr: 'Mot de passe', ar: 'كلمة المرور', en: 'Password' })}
          </label>
          <input id="au-pass" type={showPassword ? 'text' : 'password'} dir="ltr" className="input-text" autoComplete={isNew ? 'new-password' : 'current-password'} required minLength={isNew ? MIN_PASSWORD : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
          <label className="show-password">
            <input type="checkbox" checked={showPassword} onChange={() => setShowPassword((v) => !v)} />
            {t(lang, { fr: 'Afficher le mot de passe', ar: 'إظهار كلمة المرور', en: 'Show password' })}
          </label>
        </div>
      )}

      {mode === 'signup' && role === 'person' && (
        <label className="check-row">
          <input type="checkbox" required checked={agreed} onChange={() => setAgreed((v) => !v)} />
          <div>
            <strong>{t(lang, { fr: 'J’accepte que mes réponses soient enregistrées dans mon compte', ar: 'أوافق على حفظ أجوبتي في حسابي', en: 'I agree to my answers being stored in my account' })}</strong>
            <span>{t(lang, { fr: 'Elles sont hébergées à Paris. Personne d’autre ne les voit sans votre accord, et vous pouvez tout supprimer à tout moment.', ar: 'تُحفظ في خادم بباريس. لا يطّلع عليها أحد دون موافقتك، ويمكنك حذف كل شيء في أي وقت.', en: 'They are hosted in Paris. No one else sees them without your consent, and you can delete everything at any time.' })}</span>
          </div>
        </label>
      )}
      {mode === 'signup' && role !== 'person' && (
        <p className="rights-meta">{t(lang, { fr: 'Nous vérifions chaque organisation avant d’ouvrir l’accès aux profils.', ar: 'نتحقق من كل مؤسسة قبل فتح الوصول إلى الملفات.', en: 'We check every organisation before giving access to profiles.' })}</p>
      )}

      {error && <p role="alert" style={{ margin: 0, color: 'var(--alert-fg)' }}>{t(lang, error)}</p>}
      {notice && <div className="feedback-banner" role="status">{t(lang, notice)}</div>}

      <button type="submit" className="btn-primary" disabled={busy}>
        <LogIn size={17} className="flip-rtl" aria-hidden="true" />
        {busy ? t(lang, { fr: 'Un instant…', ar: 'لحظة…', en: 'One moment…' }) : t(lang, submitLabel[mode])}
      </button>
      {mode === 'signin' && (
        <div className="login-links">
          <button type="button" onClick={() => switchTo('signup')}>{t(lang, { fr: 'Créer un compte', ar: 'إنشاء حساب جديد', en: 'Create an account' })}</button>
          <button type="button" onClick={() => switchTo('forgot')}>{t(lang, { fr: 'Mot de passe oublié ?', ar: 'نسيت كلمة المرور؟', en: 'Forgot your password?' })}</button>
        </div>
      )}
      {(mode === 'signup' || mode === 'forgot') && (
        <div className="login-links">
          <button type="button" onClick={() => switchTo('signin')}>{t(lang, { fr: 'J’ai déjà un compte', ar: 'لدي حساب', en: 'I already have an account' })}</button>
        </div>
      )}
    </form>
  );
}

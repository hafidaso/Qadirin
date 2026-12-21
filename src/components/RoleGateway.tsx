import { useState } from 'react';
import {
  Building2,
  Database,
  HeartHandshake,
  Landmark,
  ShieldCheck,
  UserRound,
  Volume2,
} from 'lucide-react';
import type { AccountRole, Lang } from '../types';
import { UI, t } from '../i18n';
import { qadirinSummary } from '../data/qadirinData';

interface RoleGatewayProps {
  lang: Lang;
  pendingReports: number;
  pendingPassports: number;
  onEnterRole: (role: AccountRole, customEmail?: string) => void;
  onSpeak: (text: string) => void;
}

export default function RoleGateway({
  lang,
  pendingReports,
  pendingPassports,
  onEnterRole,
  onSpeak,
}: RoleGatewayProps) {
  const [email, setEmail] = useState('');
  const [roleSelect, setRoleSelect] = useState<AccountRole>('employer');

  const heading = t(lang, {
    fr: 'Les droits existent. Qadirin les rend atteignables.',
    ar: 'الحقوق موجودة. قادرين تجعلها في المتناول.',
    en: 'Rights exist. Qadirin makes them reachable.',
  });

  const subtitle = t(lang, {
    fr: 'Un guichet unique pour les jeunes en situation de handicap, et quatre espaces reliés en direct pour les employeurs, les centres COAPH/associations, les décideurs publics et la boucle Open Data data.gov.ma.',
    ar: 'شباك موحد للشباب في وضعية إعاقة، وأربعة حسابات مترابطة حيًا للشركات، الجمعيات ومراكز COAPH، صناع القرار، ووحدة إعادة النشر المفتوح على data.gov.ma.',
    en: 'One simple hub for young jobseekers with disabilities, plus four live-connected portals for employers, COAPH/associations, policymakers, and the data.gov.ma open data loop.',
  });

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterRole(roleSelect, email.trim() || undefined);
  };

  return (
    <main id="main-content" className="gateway-wrap">
      <div className="gateway-hero">
        <div>
          <h1>{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}. ${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="metrics-row">
        <div className="metric-cell">
          <div className="metric-value accent tabular">{qadirinSummary.rgph2024.employedPct} %</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'En emploi (HCP RGPH 2024 · 1,73 M PSH)',
              ar: 'نسبة الشغل (إحصاء HCP 2024 · 1.73 مليون)',
              en: 'Employed (HCP Census 2024 · 1.73M)',
            })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">1&nbsp;414</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'Structures officielles data.gov.ma chargées',
              ar: 'بنية رسمية من data.gov.ma مدمجة',
              en: 'Official data.gov.ma centers loaded',
            })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value alert tabular">0</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'COAPH à Midelt (zone blanche Drâa-Tafilalet)',
              ar: 'مركز COAPH بميدلت (منطقة بيضاء)',
              en: 'COAPH in Midelt (coverage gap)',
            })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">85,9 %</div>
          <div className="metric-label">
            {t(lang, {
              fr: 'Taux concours unifiés (1 246 recrutés / 1 450 ouverts)',
              ar: 'تعبئة المباريات الموحدة (1\u00A0246 من 1\u00A0450 منصب)',
              en: 'Exam fill rate (1,246 hired / 1,450 opened)',
            })}
          </div>
        </div>
      </div>

      <div className="roles-grid">
        <article className="role-cell role-featured">
          <div>
            <div className="role-cell-head">
              <UserRound size={22} aria-hidden="true" />
              <h2>{t(lang, UI.roles.jeune.title)}</h2>
            </div>
            <p>{t(lang, UI.roles.jeune.desc)}</p>
            <p style={{ fontSize: 'var(--text-sm)', marginTop: '0.65rem' }}>
              {t(lang, {
                fr: 'Aucun compte obligatoire pour Hiba : accès direct sur mobile léger, QR code partageable et lecture vocale.',
                ar: 'لا يلزم إنشاء حساب إجباري لهبة: دخول مباشر على الهاتف مع كود QR وقراءة صوتية.',
                en: 'No sign-up required for Hiba: lightweight mobile access, shareable QR code, and audio guidance.',
              })}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <a href="#/jeune" className="btn-primary" style={{ textDecoration: 'none' }}>
              {t(lang, UI.roles.jeune.cta)}
            </a>
            <span className="rights-meta" dir="ltr">#/jeune</span>
          </div>
        </article>

        <article className="role-cell">
          <div>
            <div className="role-cell-head">
              <Building2 size={21} aria-hidden="true" />
              <h2>{t(lang, UI.roles.employer.title)}</h2>
            </div>
            <p>{t(lang, UI.roles.employer.desc)}</p>
            {pendingPassports > 0 && (
              <p className="rights-meta" style={{ marginTop: '0.5rem' }}>
                <span className="status-cell status-warn tabular">
                  {pendingPassports}{' '}
                  {t(lang, {
                    fr: 'passeport(s) reçu(s)',
                    ar: 'جواز وارد للمراجعة',
                    en: 'passport(s) received',
                  })}
                </span>
              </p>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <a href="#/employeur" className="btn-secondary" style={{ textDecoration: 'none' }}>
              {t(lang, UI.roles.employer.cta)}
            </a>
            <span className="rights-meta" dir="ltr">#/employeur</span>
          </div>
        </article>

        <article className="role-cell">
          <div>
            <div className="role-cell-head">
              <HeartHandshake size={21} aria-hidden="true" />
              <h2>{t(lang, UI.roles.association.title)}</h2>
            </div>
            <p>{t(lang, UI.roles.association.desc)}</p>
            {pendingReports > 0 && (
              <p className="rights-meta" style={{ marginTop: '0.5rem' }}>
                <span className="status-cell status-warn tabular">
                  {pendingReports}{' '}
                  {t(lang, {
                    fr: 'signalement(s) à vérifier',
                    ar: 'تبليغ بانتظار التحقق',
                    en: 'report(s) to verify',
                  })}
                </span>
              </p>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <a href="#/association" className="btn-secondary" style={{ textDecoration: 'none' }}>
              {t(lang, UI.roles.association.cta)}
            </a>
            <span className="rights-meta" dir="ltr">#/association</span>
          </div>
        </article>

        <article className="role-cell">
          <div>
            <div className="role-cell-head">
              <Landmark size={21} aria-hidden="true" />
              <h2>{t(lang, UI.roles.decider.title)}</h2>
            </div>
            <p>{t(lang, UI.roles.decider.desc)}</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <a href="#/decideur" className="btn-secondary" style={{ textDecoration: 'none' }}>
              {t(lang, UI.roles.decider.cta)}
            </a>
            <span className="rights-meta" dir="ltr">#/decideur</span>
          </div>
        </article>

        <article className="role-cell">
          <div>
            <div className="role-cell-head">
              <Database size={21} aria-hidden="true" />
              <h2>{t(lang, UI.roles.opendata.title)}</h2>
            </div>
            <p>{t(lang, UI.roles.opendata.desc)}</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <a href="#/opendata" className="btn-secondary" style={{ textDecoration: 'none' }}>
              {t(lang, UI.roles.opendata.cta)}
            </a>
            <span className="rights-meta" dir="ltr">#/opendata</span>
          </div>
        </article>
      </div>

      <section className="panel" aria-labelledby="login-heading">
        <h2 id="login-heading" className="section-title">
          {t(lang, {
            fr: 'Connexion par compte (simulation locale reliée en direct)',
            ar: 'تسجيل الدخول حسب نوع الحساب (محاكاة محلية مترابطة)',
            en: 'Account sign-in (live local multi-account sync)',
          })}
        </h2>
        <form onSubmit={handleFormLogin} className="login-bar">
          <div>
            <label className="field-label" htmlFor="gw-role">
              {t(lang, { fr: 'Type de compte', ar: 'نوع الحساب', en: 'Account type' })}
            </label>
            <select id="gw-role" className="input-select" value={roleSelect} onChange={(e) => setRoleSelect(e.target.value as AccountRole)}>
              <option value="jeune">{t(lang, UI.roles.jeune.title)}</option>
              <option value="employer">{t(lang, UI.roles.employer.title)}</option>
              <option value="association">{t(lang, UI.roles.association.title)}</option>
              <option value="decider">{t(lang, UI.roles.decider.title)}</option>
              <option value="opendata">{t(lang, UI.roles.opendata.title)}</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="gw-email">
              {t(lang, { fr: 'E-mail professionnel ou personnel', ar: 'البريد الإلكتروني', en: 'Work or personal email' })}
            </label>
            <input id="gw-email" type="email" className="input-text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ex. rh@entreprise.ma" />
          </div>
          <button type="submit" className="btn-primary">
            {t(lang, { fr: 'Se connecter', ar: 'دخول', en: 'Sign in' })}
          </button>
        </form>
        <p className="rights-meta" style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <ShieldCheck size={16} aria-hidden="true" />
          {t(lang, {
            fr: 'Conformité vie privée (Loi 09-08) : aucun diagnostic médical n’est stocké. Toutes les actions effectuées dans un compte se mettent à jour instantanément dans les autres comptes via localStorage.',
            ar: 'حماية المعطيات الشخصية (القانون 09-08): لا يتم تخزين أي تشخيص طبي. كل إجراء ينعكس فورًا في الحسابات الأخرى عبر localStorage.',
            en: 'Privacy first (Law 09-08): zero medical diagnosis is ever stored. Actions across accounts sync instantaneously in localStorage.',
          })}
        </p>
      </section>
    </main>
  );
}

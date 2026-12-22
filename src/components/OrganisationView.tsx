import { lazy, useEffect, useState } from 'react';
import { ALL_SKILLS, NEED_OPTIONS, skillLabel } from '../data/adaptationCatalog';
import { EDUCATION_LEVELS, LANGUAGES, WORK_MODES } from '../data/profileOptions';
import { regionalStats } from '../data/qadirinData';
import CompanyOffers from './CompanyOffers';
import ComplaintsInbox from './ComplaintsInbox';
import ContactCandidate from './ContactCandidate';
import { supabase } from '../utils/supabase';
import { t, type TrText } from '../i18n';
import type { Account, Lang } from '../types';

const DeciderAccountView = lazy(() => import('./DeciderAccountView'));

const SOURCES = { employer: 'company_candidates', association: 'association_people', decider: 'ministry_stats' } as const;

const TITLES: Record<keyof typeof SOURCES, { title: TrText; intro: TrText; empty: TrText }> = {
  employer: {
    title: { fr: 'Profils de candidats', ar: 'ملفات المترشحين', en: 'Candidate profiles' },
    intro: { fr: 'Des personnes qui acceptent d’être vues par les entreprises. Leur nom et leur téléphone s’affichent seulement si elles acceptent votre demande.', ar: 'أشخاص وافقوا على أن تراهم الشركات. لا يظهر الاسم والهاتف إلا إذا قبلوا طلبكم.', en: 'People who agreed to be seen by companies. Their name and phone appear only if they accept your request.' },
    empty: { fr: 'Aucun profil partagé avec les entreprises pour le moment.', ar: 'لا يوجد حاليًا أي ملف مشارَك مع الشركات.', en: 'No profiles are shared with companies yet.' },
  },
  association: {
    title: { fr: 'Personnes à accompagner', ar: 'أشخاص يحتاجون إلى المواكبة', en: 'People asking for support' },
    intro: { fr: 'Des personnes de votre région qui ont demandé à être contactées par une association.', ar: 'أشخاص من جهتكم طلبوا أن تتواصل معهم جمعية.', en: 'People in your region who asked to be contacted by an association.' },
    empty: { fr: 'Aucune demande dans votre région pour le moment.', ar: 'لا يوجد حاليًا أي طلب في جهتكم.', en: 'No requests in your region yet.' },
  },
  decider: {
    title: { fr: 'Chiffres des personnes inscrites', ar: 'أرقام الأشخاص المسجلين', en: 'Figures on registered people' },
    intro: { fr: 'Totaux des personnes qui ont accepté les statistiques. Les groupes de moins de 5 personnes sont masqués.', ar: 'مجموع الأشخاص الذين وافقوا على الإحصائيات. لا تظهر المجموعات التي تضم أقل من 5 أشخاص.', en: 'Totals for people who agreed to statistics. Groups of fewer than 5 people are hidden.' },
    empty: { fr: 'Pas encore assez de réponses pour afficher des chiffres.', ar: 'لا توجد بعد أجوبة كافية لعرض الأرقام.', en: 'Not enough answers yet to show figures.' },
  },
};

const DIMENSIONS: Record<string, TrText> = {
  region: { fr: 'Par région', ar: 'حسب الجهة', en: 'By region' },
  education: { fr: 'Par niveau d’études', ar: 'حسب المستوى الدراسي', en: 'By education level' },
  skill: { fr: 'Par compétence', ar: 'حسب المهارة', en: 'By skill' },
  need: { fr: 'Par aménagement utile', ar: 'حسب التهيئة اللازمة', en: 'By useful adjustment' },
};

type Row = Record<string, unknown>;

// Rows were written by other people's browsers: only known keys and plain text reach the page.
const text = (v: unknown) => (typeof v === 'string' ? v : '');
const has = (v: unknown, id: string) => Array.isArray(v) && v.includes(id);

export default function OrganisationView({ lang, account, onOffersChanged, onSpeak }: { lang: Lang; account: Account; onOffersChanged: () => void; onSpeak: (text: string) => void }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<'people' | 'offers'>('people');
  const { role, approved } = account;

  useEffect(() => {
    if (!supabase || !approved || role === 'person') return;
    let current = true;
    setRows(null);
    setFailed(false);
    void supabase.rpc(SOURCES[role]).then(({ data, error }) => {
      if (!current) return;
      if (error) setFailed(true);
      else setRows(data as Row[]);
    });
    return () => {
      current = false;
    };
  }, [role, approved, attempt]);

  if (role === 'person') return null;

  const regionName = (code: unknown) => {
    const r = regionalStats.regions.find((x) => x.code === code);
    return r ? (lang === 'ar' ? r.nameAr : r.nameFr) : '';
  };
  const option = (options: Record<string, TrText>, key: unknown) => {
    const label = options[text(key)];
    return label ? t(lang, label) : '';
  };
  const needs = (v: unknown) => NEED_OPTIONS.filter((n) => has(v, n.id)).map((n) => t(lang, n.label)).join(' · ');
  const statLabel = (dimension: unknown, key: unknown) =>
    dimension === 'region' ? regionName(key)
      : dimension === 'education' ? option(EDUCATION_LEVELS, key)
      : dimension === 'skill' ? (ALL_SKILLS.includes(text(key)) ? skillLabel(lang, text(key)) : '')
      : needs([key]);

  const { title, intro, empty } = TITLES[role];
  const line = (label: TrText, value: string) => value && <p style={{ margin: '0.25rem 0 0' }}><strong>{t(lang, label)}</strong> {value}</p>;
  const jobLabel: TrText = { fr: 'Travail recherché :', ar: 'العمل المطلوب:', en: 'Job wanted:' };
  const needLabel: TrText = { fr: 'Aménagements utiles :', ar: 'التهيئة اللازمة:', en: 'Useful adjustments:' };

  if (!approved) {
    return (
      <section aria-labelledby="org-h">
        <div className="view-head"><h1 id="org-h">{account.org_name}</h1></div>
        <div className="panel">
          <h2 className="section-title">{t(lang, { fr: 'Votre demande est en cours de vérification', ar: 'طلبكم قيد التحقق', en: 'Your request is being checked' })}</h2>
          <p style={{ margin: 0 }}>{t(lang, { fr: 'Nous vérifions chaque organisation pour protéger les personnes inscrites. Revenez ici : votre espace s’ouvrira après la vérification.', ar: 'نتحقق من كل مؤسسة لحماية الأشخاص المسجلين. عودوا إلى هذه الصفحة لاحقًا، وسيُفتح فضاؤكم بعد التحقق.', en: 'We check every organisation to protect the people registered. Come back here: your space will open once the check is done.' })}</p>
        </div>
      </section>
    );
  }

  const content = failed ? (
    <div className="panel" role="alert">
      <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Les données n’ont pas pu être chargées.', ar: 'تعذّر تحميل البيانات.', en: 'The data could not be loaded.' })}</p>
      <button type="button" className="btn-secondary" onClick={() => setAttempt((n) => n + 1)}>{t(lang, { fr: 'Réessayer', ar: 'إعادة المحاولة', en: 'Try again' })}</button>
    </div>
  ) : !rows ? (
    <p role="status">{t(lang, { fr: 'Chargement…', ar: 'جارٍ التحميل…', en: 'Loading…' })}</p>
  ) : !rows.length ? (
    <div className="panel"><p style={{ margin: 0 }}>{t(lang, empty)}</p></div>
  ) : role === 'decider' ? (
    <div className="landing-audiences" style={{ marginTop: 0 }}>
      {Object.entries(DIMENSIONS).map(([id, label]) => {
        const stats = rows.filter((r) => r.dimension === id && statLabel(id, r.key));
        return stats.length > 0 && (
          <table key={id} className="data-table">
            <caption className="field-label" style={{ textAlign: 'start' }}>{t(lang, label)}</caption>
            <tbody>
              {stats.map((r) => (
                <tr key={text(r.key)}>
                  <th scope="row">{statLabel(id, r.key)}</th>
                  <td className="tabular">{Number(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </div>
  ) : (
    <div className="panel">
      {rows.map((r, i) => (
        <article key={text(r.ref) || i} className="org-row">
          {role === 'employer' ? (
            <>
              <h2 className="section-title">{text(r.name) || <>{t(lang, { fr: 'Profil', ar: 'ملف', en: 'Profile' })} <span dir="ltr">{text(r.ref).slice(0, 6)}</span></>}</h2>
              <p className="rights-meta">{[regionName(r.region_code), option(EDUCATION_LEVELS, r.education), option(WORK_MODES, r.work_mode)].filter(Boolean).join(' · ')}</p>
              {line(jobLabel, text(r.target_job))}
              {line({ fr: 'Compétences :', ar: 'المهارات:', en: 'Skills:' }, ALL_SKILLS.filter((s) => has(r.skills, s)).map((s) => skillLabel(lang, s)).join(' · '))}
              {line({ fr: 'Langues :', ar: 'اللغات:', en: 'Languages:' }, Object.keys(LANGUAGES).filter((l) => has(r.languages, l)).map((l) => t(lang, LANGUAGES[l])).join(' · '))}
            </>
          ) : (
            <>
              <h2 className="section-title">{text(r.name)}</h2>
              <p className="rights-meta">{text(r.city)}</p>
              {line({ fr: 'Téléphone :', ar: 'الهاتف:', en: 'Phone:' }, text(r.phone))}
              {line(jobLabel, text(r.target_job))}
            </>
          )}
          {line(needLabel, needs(r.needs))}
          {role === 'employer' && <ContactCandidate lang={lang} candidate={text(r.ref)} status={text(r.request_status)} phone={text(r.phone)} />}
        </article>
      ))}
    </div>
  );

  if (role === 'decider') {
    return (
      <>
        <DeciderAccountView lang={lang} onSpeak={onSpeak}>
          <h3>{t(lang, title)}</h3>
          <p className="rights-meta">{t(lang, intro)}</p>
          {content}
        </DeciderAccountView>
        <ComplaintsInbox lang={lang} />
      </>
    );
  }

  return (
    <section aria-labelledby="org-h">
      {role === 'employer' && (
        <div className="seg-group-light role-actions" role="group" aria-label={t(lang, { fr: 'Outils employeur', ar: 'أدوات المشغّل', en: 'Hiring tools' })}>
          <button type="button" className="seg-btn" aria-pressed={tab === 'people'} onClick={() => setTab('people')}>{t(lang, TITLES.employer.title)}</button>
          <button type="button" className="seg-btn" aria-pressed={tab === 'offers'} onClick={() => setTab('offers')}>{t(lang, { fr: 'Mes offres', ar: 'عروض العمل', en: 'My jobs' })}</button>
        </div>
      )}
      <div className="view-head">
        <div>
          <h1 id="org-h">{tab === 'offers' ? t(lang, { fr: 'Mes offres d’emploi', ar: 'عروض العمل الخاصة بنا', en: 'My job offers' }) : t(lang, title)}</h1>
          {tab === 'people' && <p>{t(lang, intro)}</p>}
        </div>
      </div>

      {tab === 'offers' ? <CompanyOffers lang={lang} company={account.org_name} onChanged={onOffersChanged} /> : content}
    </section>
  );
}

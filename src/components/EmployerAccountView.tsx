import { useState } from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import { NEED_OPTIONS, skillLabel } from '../data/adaptationCatalog';
import { DISABILITIES } from '../data/offerSheet';
import { offerLabel, offerTerms } from '../utils/discovery';
import { EDUCATION_LEVELS, WORK_MODES } from '../data/profileOptions';
import { cvLanguages, profileOf } from '../utils/cv';
import JobAdapterView from './JobAdapterView';
import OfferForm from './OfferForm';
import EmployerAiRewriter from './EmployerAiRewriter';
import type { AccommodationStatus, Lang, PublishedOffer, SharedPassport } from '../types';
import { UI, t, type TrText } from '../i18n';

interface EmployerAccountViewProps {
  lang: Lang;
  passports: SharedPassport[];
  offers: PublishedOffer[];
  highlightPassportId?: string;
  onRespond: (
    passportId: string,
    status: SharedPassport['employerStatus'],
    reply: string,
    needResponses: Record<string, AccommodationStatus>
  ) => void;
  onPublishOffer: (offer: Omit<PublishedOffer, 'id' | 'createdAt'>) => void;
  onSpeak: (text: string) => void;
}

export default function EmployerAccountView({
  lang,
  passports,
  offers,
  highlightPassportId,
  onRespond,
  onPublishOffer,
  onSpeak,
}: EmployerAccountViewProps) {
  const [subTab, setSubTab] = useState<'passports' | 'adapter' | 'audit' | 'publish'>('passports');
  const [selectedId, setSelectedId] = useState(highlightPassportId || passports[0]?.id || '');
  // An unreadable or withdrawn link must never fall back to someone else's passport.
  const active = passports.find((p) => p.id === selectedId) ?? (highlightPassportId ? undefined : passports[0]);

  const profile = profileOf(active);
  const jobsOf = (p: SharedPassport) => offers.filter((o) => p.appliedOfferIds?.includes(o.id)).map((o) => `${offerLabel(o, lang).title} · ${o.company}`).join(' / ');

  const [replyText, setReplyText] = useState(active?.employerReply ?? '');
  const [empStatus, setEmpStatus] = useState<SharedPassport['employerStatus']>(active?.employerStatus || 'new');
  const [needMap, setNeedMap] = useState<Record<string, AccommodationStatus>>(active?.needResponses || {});
  const [savedReply, setSavedReply] = useState(false);

  const selectPassport = (p: SharedPassport) => {
    setSelectedId(p.id);
    setReplyText(p.employerReply);
    setEmpStatus(p.employerStatus);
    setNeedMap(p.needResponses);
    setSavedReply(false);
  };

  const handleSaveReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    onRespond(active.id, empStatus, replyText.trim(), needMap);
    setSavedReply(true);
  };

  return (
    <section aria-labelledby="emp-heading">
      <div className="view-head no-print">
        <div>
          <h1 id="emp-heading">
            {t(lang, {
              fr: 'Espace employeur',
              ar: 'فضاء المشغّل',
              en: 'Employer workspace',
            })}
          </h1>
          <p>
            {t(lang, {
              fr: 'Aucun diagnostic médical n’apparaît ici : seulement les compétences et les aménagements pratiques que le candidat a choisi de partager.',
              ar: 'لا يظهر أي تشخيص طبي هنا: فقط الكفاءات وحاجيات التهيئة العملية التي وافق المترشح على مشاركتها.',
              en: 'No medical diagnosis ever appears here: only skills and practical adjustments the candidate chose to share.',
            })}
          </p>
        </div>
      </div>

      <div className="seg-group-light role-actions no-print" role="group" aria-label={t(lang, { fr: 'Outils employeur', ar: 'أدوات المشغّل', en: 'Hiring tools' })}>
          <button type="button" className="seg-btn" aria-pressed={subTab === 'passports'} onClick={() => setSubTab('passports')}>
            {t(lang, { fr: `Profils reçus (${passports.length})`, ar: `الملفات الواردة (${passports.length})`, en: `Received profiles (${passports.length})` })}
          </button>
          <button type="button" className="seg-btn" aria-pressed={subTab === 'adapter'} onClick={() => setSubTab('adapter')}>
            {t(lang, { fr: 'Adapter un poste', ar: 'تكييف منصب', en: 'Adapt a job' })}
          </button>
          <button type="button" className="seg-btn" aria-pressed={subTab === 'audit'} onClick={() => setSubTab('audit')}>
            {t(lang, { fr: 'Audit IA', ar: 'فحص IA', en: 'AI Rewrite' })}
          </button>
          <button type="button" className="seg-btn" aria-pressed={subTab === 'publish'} onClick={() => setSubTab('publish')}>
            {t(lang, { fr: 'Publier une offre', ar: 'نشر عرض شغل', en: 'Post a job' })}
          </button>
        </div>
      {subTab === 'adapter' && <JobAdapterView lang={lang} onSpeak={onSpeak} />}
      {subTab === 'audit' && <EmployerAiRewriter lang={lang} />}

      {subTab === 'passports' && (
        <div className="split-grid">
          <div className="panel">
            <h2 className="section-title">{t(lang, { fr: 'Boîte de réception', ar: 'الطلبات الواردة', en: 'Inbox' })}</h2>
            {passports.map((p) => (
              <button key={p.id} type="button" className="inspector-list-item" onClick={() => selectPassport(p)}>
                <div>
                  <strong>
                    {p.candidateDisplayName}
                    {!p.origin && ` · ${t(lang, { fr: 'exemple', ar: 'مثال', en: 'example' })}`}
                  </strong>
                  <span>{p.city}</span>
                  {jobsOf(p)
                    ? <span className="status-cell status-ok">{t(lang, { fr: 'Candidature :', ar: 'طلب عمل:', en: 'Application:' })} <bdi>{jobsOf(p)}</bdi></span>
                    : <span>{t(lang, { fr: 'Profil partagé, pas encore de candidature', ar: 'ملف مشارَك، دون طلب عمل حتى الآن', en: 'Shared profile, no application yet' })}</span>}
                </div>
              </button>
            ))}
          </div>

          {!active && (
            <div className="panel" role="status">
              <h2 className="section-title">
                {highlightPassportId
                  ? t(lang, { fr: 'Ce profil n’est pas disponible', ar: 'هذا الملف غير متاح', en: 'This profile is not available' })
                  : t(lang, { fr: 'Aucun profil reçu', ar: 'لا يوجد أي ملف وارد', en: 'No profile received' })}
              </h2>
              {highlightPassportId && (
                <p style={{ margin: 0 }}>
                  {t(lang, {
                    fr: 'Le lien est incomplet ou ancien, ou la personne a arrêté le partage. Demandez-lui un nouveau lien.',
                    ar: 'الرابط ناقص أو قديم، أو أوقف صاحبه المشاركة. اطلب منه رابطًا جديدًا.',
                    en: 'The link is incomplete or outdated, or the person stopped sharing. Ask them for a new link.',
                  })}
                </p>
              )}
            </div>
          )}

          {active && (
            <form className="panel" onSubmit={handleSaveReply}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <h2 className="section-title" style={{ margin: 0 }}>{active.candidateDisplayName}</h2>
                  <p className="rights-meta">{[active.diplomaLabel, active.city].filter(Boolean).join(' · ')}</p>
                </div>
                <button type="button" className="btn-secondary" onClick={() => onSpeak(`${active.candidateDisplayName}\n${active.skills.join(', ')}.`)}>
                  <Volume2 size={15} aria-hidden="true" />
                  {t(lang, UI.readAloud)}
                </button>
              </div>

              <div className="caveat-note" style={{ marginBottom: '1rem' }}>
                {t(lang, {
                  fr: 'Respect de la vie privée (Loi 09-08) : seul le volet fonctionnel partagé par le candidat est visible.',
                  ar: 'حماية المعطيات (قانون 09-08): لا تُعرض سوى المعلومات الوظيفية المسموح بمشاركتها.',
                  en: 'Privacy first (Law 09-08): only functional needs approved by the candidate are shown.',
                })}
              </div>

              {jobsOf(active) && (
                <p>
                  <strong>{t(lang, { fr: 'Candidature pour :', ar: 'مترشح(ة) لـ:', en: 'Applied for:' })}</strong>{' '}
                  <bdi>{jobsOf(active)}</bdi>
                </p>
              )}
              {profile.summary && <p dir="auto">{profile.summary}</p>}
              <p><strong>{t(lang, { fr: 'Compétences :', ar: 'الكفاءات:', en: 'Skills:' })}</strong> {active.skills.map((s) => skillLabel(lang, s)).join(' · ')}</p>
              {profile.experiences.length > 0 && (
                <>
                  <h3 className="field-label">{t(lang, { fr: 'Expérience', ar: 'التجربة', en: 'Experience' })}</h3>
                  <ul>{profile.experiences.map((e, i) => <li key={i} dir="auto"><strong>{e.role}</strong> · {[e.place, e.period].filter(Boolean).join(' · ')}{e.description && <><br />{e.description}</>}</li>)}</ul>
                </>
              )}
              {[
                [{ fr: 'Études :', ar: 'المستوى الدراسي:', en: 'Education:' }, EDUCATION_LEVELS[profile.educationLevel] && t(lang, EDUCATION_LEVELS[profile.educationLevel])],
                [{ fr: 'Langues :', ar: 'اللغات:', en: 'Languages:' }, cvLanguages(active, lang).join(' · ')],
                [{ fr: 'Façon de travailler :', ar: 'طريقة العمل:', en: 'Way of working:' }, WORK_MODES[profile.workMode] && t(lang, WORK_MODES[profile.workMode])],
              ].map(([label, value]) => value && <p key={(label as TrText).fr}><strong>{t(lang, label as TrText)}</strong> {value as string}</p>)}
              {active.note && <p className="rights-meta" dir="auto">« {active.note} »</p>}

              <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })} style={{ margin: '1rem 0' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t(lang, { fr: 'Aménagement demandé', ar: 'التهيئة المطلوبة', en: 'Requested adjustment' })}</th>
                      <th>{t(lang, { fr: 'Votre réponse', ar: 'قرار الشركة', en: 'Your response' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.needs.map((nid) => {
                      const opt = NEED_OPTIONS.find((n) => n.id === nid);
                      return (
                        <tr key={nid}>
                          <td><strong>{opt ? t(lang, opt.label) : nid}</strong></td>
                          <td>
                            <select
                              className="input-select"
                              aria-label={opt ? t(lang, opt.label) : nid}
                              value={needMap[nid] ?? active.needResponses[nid] ?? 'pending'}
                              onChange={(e) =>
                                setNeedMap((prev) => ({ ...prev, [nid]: e.target.value as AccommodationStatus }))
                              }
                            >
                              <option value="pending">{t(lang, { fr: 'En attente', ar: 'في الانتظار', en: 'Pending' })}</option>
                              <option value="confirmed">{t(lang, { fr: 'Confirmé', ar: 'مؤكد', en: 'Confirmed' })}</option>
                              <option value="to_verify">{t(lang, { fr: 'À vérifier', ar: 'قيد التحقق', en: 'To verify' })}</option>
                              <option value="to_adapt">{t(lang, { fr: 'Adaptation lancée', ar: 'جاري التكييف', en: 'Adapting now' })}</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <div>
                  <label className="field-label" htmlFor="emp-st">{t(lang, { fr: 'Décision globale', ar: 'الحالة العامة للطلب', en: 'Overall decision' })}</label>
                  <select id="emp-st" className="input-select" value={empStatus} onChange={(e) => setEmpStatus(e.target.value as SharedPassport['employerStatus'])}>
                    <option value="new" disabled>{t(lang, { fr: 'Pas encore de réponse', ar: 'لا يوجد رد بعد', en: 'No answer yet' })}</option>
                    <option value="reviewing">{t(lang, { fr: 'En cours d’examen', ar: 'قيد المراجعة', en: 'Under review' })}</option>
                    <option value="adapting">{t(lang, { fr: 'Aménagement en cours', ar: 'جاري تكييف المنصب', en: 'Adapting workspace' })}</option>
                    <option value="ready_interview">{t(lang, { fr: 'Prêt pour entretien adapté', ar: 'جاهز لمقابلة مهيأة', en: 'Ready for adapted interview' })}</option>
                    <option value="not_selected">{t(lang, { fr: 'Non retenu pour ce poste', ar: 'لم يتم اختياره لهذا المنصب', en: 'Not selected for this job' })}</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="emp-reply">{t(lang, { fr: 'Message pour le candidat', ar: 'رسالة للمترشح(ة)', en: 'Message to candidate' })}</label>
                  {empStatus === 'not_selected' && <p id="emp-why" className="rights-meta">{t(lang, { fr: 'Expliquez votre choix avec respect : un motif lié au poste, jamais à la mobilité réduite.', ar: 'اشرح قرارك باحترام: سبب يتعلق بالمنصب، وليس بالاحتياجات الخاصة أبدًا.', en: 'Explain your choice with respect: a reason about the job, never about disability.' })}</p>}
                  <textarea id="emp-reply" className="input-text" rows={2} required={empStatus === 'not_selected'} aria-describedby={empStatus === 'not_selected' ? 'emp-why' : undefined} value={replyText} placeholder={t(lang, { fr: 'Ex. Entretien possible au rez-de-chaussée ou en visio avec sous-titrage.', ar: 'مثال: المقابلة ممكنة في الطابق الأرضي أو عن بُعد مع ترجمة نصية.', en: 'e.g. Interview possible on the ground floor or by captioned video call.' })} onChange={(e) => setReplyText(e.target.value)} />
                </div>
                <button type="submit" className="btn-primary">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {t(lang, { fr: 'Enregistrer la réponse', ar: 'حفظ الرد', en: 'Save reply' })}
                </button>
              </div>
              {savedReply && (
                <div className="feedback-banner" role="status">
                  {t(lang, {
                    fr: 'Réponse enregistrée sur cet appareil. Si le candidat utilise un autre appareil, envoyez-la-lui aussi directement.',
                    ar: 'تم حفظ الرد على هذا الجهاز. إذا كان المترشح يستعمل جهازًا آخر، أرسل له الرد مباشرة أيضًا.',
                    en: 'Reply saved on this device. If the candidate uses another device, also send it to them directly.',
                  })}
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {subTab === 'publish' && (
        <div className="split-grid">
          <OfferForm lang={lang} company="Atlas Solidaire Services (démo)" onPublish={(offer) => { onPublishOffer(offer); return true; }} />

          <div className="panel">
            <h2 className="section-title">{t(lang, { fr: `Offres actives (${offers.length})`, ar: `العروض النشطة (${offers.length})`, en: `Active offers (${offers.length})` })}</h2>
            {offers.map((o) => (
              <div key={o.id} style={{ padding: '0.7rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong dir="auto">{offerLabel(o, lang).title}</strong>
                <div className="rights-meta"><bdi>{o.company}</bdi> · {offerLabel(o, lang).city} · {offerTerms(o, lang)}</div>
                <div className="rights-meta">{o.disabilities.map((key) => t(lang, DISABILITIES[key])).join(' · ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

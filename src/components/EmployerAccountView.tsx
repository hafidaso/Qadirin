import { useState } from 'react';
import { CheckCircle2, Plus, Volume2 } from 'lucide-react';
import { NEED_OPTIONS } from '../data/adaptationCatalog';
import JobAdapterView from './JobAdapterView';
import EmployerAiRewriter from './EmployerAiRewriter';
import type { AccommodationStatus, Lang, PublishedOffer, SharedPassport } from '../types';
import { UI, t } from '../i18n';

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

  const [replyText, setReplyText] = useState(active?.employerReply ?? '');
  const [empStatus, setEmpStatus] = useState<SharedPassport['employerStatus']>(active?.employerStatus || 'reviewing');
  const [needMap, setNeedMap] = useState<Record<string, AccommodationStatus>>(active?.needResponses || {});
  const [savedReply, setSavedReply] = useState(false);

  // New offer form state
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Ouarzazate');
  const [salary, setSalary] = useState('4 500 MAD');
  const [ramp, setRamp] = useState<'confirmed' | 'to_verify'>('confirmed');
  const [sanitary, setSanitary] = useState<'confirmed' | 'to_verify'>('to_verify');
  const [written, setWritten] = useState<'confirmed' | 'to_verify'>('confirmed');
  const [remote, setRemote] = useState<'confirmed' | 'to_verify'>('confirmed');
  const [publishedNote, setPublishedNote] = useState(false);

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

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onPublishOffer({
      title: title.trim(),
      company: 'Atlas Solidaire Services',
      city: city.trim() || 'Ouarzazate',
      regionCode: 'DRT',
      contract: `CDI · ${salary}`,
      salary,
      diploma: 'bac2',
      skills: ['Excel', 'Communication écrite'],
      accessRamp: ramp,
      accessSanitary: sanitary,
      accessWritten: written,
      accessRemote: remote,
    });
    setTitle('');
    setPublishedNote(true);
  };

  return (
    <section aria-labelledby="emp-heading">
      <div className="view-head">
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

      <div className="seg-group-light role-actions" role="group" aria-label={t(lang, { fr: 'Outils employeur', ar: 'أدوات المشغّل', en: 'Hiring tools' })}>
          <button type="button" className="seg-btn" aria-pressed={subTab === 'passports'} onClick={() => setSubTab('passports')}>
            {t(lang, { fr: `Passeports reçus (${passports.length})`, ar: `الجوازات الواردة (${passports.length})`, en: `Received passports (${passports.length})` })}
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
                  <span>{p.city} · {p.id}</span>
                  <span>{p.skills.join(', ')}</span>
                </div>
              </button>
            ))}
          </div>

          {!active && (
            <div className="panel" role="status">
              <h2 className="section-title">
                {highlightPassportId
                  ? t(lang, { fr: 'Ce passeport n’est pas disponible', ar: 'هذا الجواز غير متاح', en: 'This passport is not available' })
                  : t(lang, { fr: 'Aucun passeport reçu', ar: 'لا يوجد أي جواز وارد', en: 'No passport received' })}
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
                <button type="button" className="btn-secondary" onClick={() => onSpeak(`${active.candidateDisplayName}. ${active.skills.join(', ')}.`)}>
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

              <p><strong>{t(lang, { fr: 'Compétences :', ar: 'الكفاءات:', en: 'Skills:' })}</strong> {active.skills.join(' · ')}</p>
              {Boolean(active.appliedOfferIds?.length) && (
                <p>
                  <strong>{t(lang, { fr: 'Candidature pour :', ar: 'مترشح(ة) لـ:', en: 'Applied for:' })}</strong>{' '}
                  {offers.filter((o) => active.appliedOfferIds?.includes(o.id)).map((o) => `${o.title} (${o.company})`).join(' · ')}
                </p>
              )}
              {active.note && <p className="rights-meta">« {active.note} »</p>}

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
                    <option value="reviewing">{t(lang, { fr: 'En cours d’examen', ar: 'قيد المراجعة', en: 'Under review' })}</option>
                    <option value="adapting">{t(lang, { fr: 'Aménagement en cours', ar: 'جاري تكييف المنصب', en: 'Adapting workspace' })}</option>
                    <option value="ready_interview">{t(lang, { fr: 'Prêt pour entretien adapté', ar: 'جاهز لمقابلة مهيأة', en: 'Ready for adapted interview' })}</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="emp-reply">{t(lang, { fr: 'Message pour le candidat', ar: 'رسالة للمترشح(ة)', en: 'Message to candidate' })}</label>
                  <textarea id="emp-reply" className="input-text" rows={2} value={replyText} placeholder={t(lang, { fr: 'Ex. Entretien possible au rez-de-chaussée ou en visio avec sous-titrage.', ar: 'مثال: المقابلة ممكنة في الطابق الأرضي أو عن بُعد مع ترجمة نصية.', en: 'e.g. Interview possible on the ground floor or by captioned video call.' })} onChange={(e) => setReplyText(e.target.value)} />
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
          <form className="panel" onSubmit={handlePublish} style={{ display: 'grid', gap: '0.75rem' }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              {t(lang, { fr: 'Nouvelle offre avec fiche d’accessibilité', ar: 'عرض شغل جديد مع بطاقة ولوجيات', en: 'New job offer with accessibility checklist' })}
            </h2>
            <div>
              <label className="field-label" htmlFor="off-title">{t(lang, { fr: 'Intitulé du poste', ar: 'عنوان المنصب', en: 'Job title' })}</label>
              <input id="off-title" className="input-text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t(lang, { fr: 'Ex. Assistant comptable junior', ar: 'مثال: مساعد محاسب مبتدئ', en: 'e.g. Junior accounting assistant' })} required />
            </div>
            <div>
              <label className="field-label" htmlFor="off-city">{t(lang, { fr: 'Ville', ar: 'المدينة', en: 'City' })}</label>
              <input id="off-city" className="input-text" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="off-sal">{t(lang, { fr: 'Rémunération', ar: 'الأجر المقترح', en: 'Compensation' })}</label>
              <input id="off-sal" className="input-text" value={salary} onChange={(e) => setSalary(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <div>
                <label className="field-label" htmlFor="a-ramp">{t(lang, { fr: 'Accès plain-pied', ar: 'دخول بدون درج', en: 'Step-free access' })}</label>
                <select id="a-ramp" className="input-select" value={ramp} onChange={(e) => setRamp(e.target.value as 'confirmed' | 'to_verify')}>
                  <option value="confirmed">Confirmé</option>
                  <option value="to_verify">À vérifier</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="a-san">{t(lang, { fr: 'WC PMR', ar: 'مرحاض مهيأ', en: 'Accessible restroom' })}</label>
                <select id="a-san" className="input-select" value={sanitary} onChange={(e) => setSanitary(e.target.value as 'confirmed' | 'to_verify')}>
                  <option value="confirmed">Confirmé</option>
                  <option value="to_verify">À vérifier</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="a-wr">{t(lang, { fr: 'Canal écrit / chat', ar: 'تواصل كتابي', en: 'Written / chat channel' })}</label>
                <select id="a-wr" className="input-select" value={written} onChange={(e) => setWritten(e.target.value as 'confirmed' | 'to_verify')}>
                  <option value="confirmed">Confirmé</option>
                  <option value="to_verify">À vérifier</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="a-rem">{t(lang, { fr: 'Télétravail / hybride', ar: 'عمل عن بعد', en: 'Remote / hybrid' })}</label>
                <select id="a-rem" className="input-select" value={remote} onChange={(e) => setRemote(e.target.value as 'confirmed' | 'to_verify')}>
                  <option value="confirmed">Confirmé</option>
                  <option value="to_verify">À vérifier</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary">
              <Plus size={16} aria-hidden="true" />
              {t(lang, { fr: 'Publier pour les candidats', ar: 'نشر العرض للمترشحين', en: 'Publish for candidates' })}
            </button>
            {publishedNote && (
              <div className="feedback-banner" role="status">
                {t(lang, {
                  fr: 'Offre publiée ! Elle apparaît dans la rubrique « Offres » des candidats, sur cet appareil.',
                  ar: 'تم نشر العرض! يظهر الآن في قسم «الفرص» لدى المترشحين على هذا الجهاز.',
                  en: 'Offer published! It now appears in the candidates’ Jobs section on this device.',
                })}
              </div>
            )}
          </form>

          <div className="panel">
            <h2 className="section-title">{t(lang, { fr: `Offres actives (${offers.length})`, ar: `العروض النشطة (${offers.length})`, en: `Active offers (${offers.length})` })}</h2>
            {offers.map((o) => (
              <div key={o.id} style={{ padding: '0.7rem 0', borderBottom: '1px solid var(--border)' }}>
                <strong>{o.title}</strong>
                <div className="rights-meta">{o.company} · {o.city} · {o.contract}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

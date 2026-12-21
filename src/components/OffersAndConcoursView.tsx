import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Send, Volume2 } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import ConcoursCoachPanel from './ConcoursCoachPanel';
import type { ConcoursData, Lang, PublishedOffer, SharedPassport } from '../types';
import { UI, t } from '../i18n';

interface OffersAndConcoursViewProps {
  lang: Lang;
  offers: PublishedOffer[];
  concours: ConcoursData;
  myPassport?: SharedPassport;
  onApplyWithPassport: (offer: PublishedOffer) => void;
  onSpeak: (text: string) => void;
}

export default function OffersAndConcoursView({
  lang,
  offers,
  concours,
  myPassport,
  onApplyWithPassport,
  onSpeak,
}: OffersAndConcoursViewProps) {
  const [section, setSection] = useState<'all' | 'partners' | 'concours'>('all');
  const [search, setSearch] = useState('');
  const [onlyRamp, setOnlyRamp] = useState(false);
  const [onlyWritten, setOnlyWritten] = useState(false);
  const [onlyRemote, setOnlyRemote] = useState(false);
  const [onlyNoDiploma, setOnlyNoDiploma] = useState(false);
  const [gradeFilter, setGradeFilter] = useState('ALL');

  const activeSkills = myPassport?.skills ?? [];
  const appliedOfferIds = myPassport?.appliedOfferIds ?? [];

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers
      .filter((o) => {
        if (onlyRamp && o.accessRamp !== 'confirmed') return false;
        if (onlyWritten && o.accessWritten !== 'confirmed') return false;
        if (onlyRemote && o.accessRemote !== 'confirmed') return false;
        if (onlyNoDiploma && o.diploma !== 'none') return false;
        if (q) {
          const hay = `${o.title} ${o.company} ${o.city} ${o.skills.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((offer) => {
        const matched = offer.skills.filter((sk) => activeSkills.includes(sk)).length;
        const matchPct = offer.skills.length ? Math.round((matched / offer.skills.length) * 100) : 100;
        return { offer, matchPct };
      })
      .sort((a, b) => b.matchPct - a.matchPct);
  }, [offers, search, onlyRamp, onlyWritten, onlyRemote, onlyNoDiploma, activeSkills]);

  const filteredConcours = useMemo(() => {
    const q = search.trim().toLowerCase();
    return concours.reservedRows.filter((row) => {
      if (gradeFilter !== 'ALL' && row.grade !== gradeFilter) return false;
      if (q) {
        const hay = `${row.grade} ${row.levelLabel} ${row.year} ${row.publishedAt}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [concours.reservedRows, gradeFilter, search]);

  const heading = t(lang, {
    fr: 'Offres accessibles et concours réservés',
    ar: 'عروض الشغل الولوجة والمباريات المخصصة',
    en: 'Accessible jobs and reserved public exams',
  });

  const subtitle = t(lang, {
    fr: 'Distinction stricte entre les concours publics officiels (data.gov.ma · emploi-public.ma) et les offres privées publiées via l’espace Employeur (simulation démonstrative).',
    ar: 'فصل واضح بين المباريات العمومية الرسمية (data.gov.ma · emploi-public.ma) وعروض الشركات المنشورة عبر حساب المشغّل (محاكاة تجريبية).',
    en: 'Clear separation between official public-sector reserved exams (data.gov.ma) and partner offers published from the Employer portal (demo simulation).',
  });

  return (
    <section aria-labelledby="offers-heading">
      <div className="view-head">
        <div>
          <h1 id="offers-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}. ${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="metrics-row">
        <div className="metric-cell">
          <div className="metric-value accent tabular">{offers.length}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Offres partenaires / démo actives', ar: 'عروض شريكة / تجريبية نشطة', en: 'Active partner / demo offers' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{concours.summary.reservedLines}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Concours unifiés réservés (data.gov.ma)', ar: 'إعلانات مباريات مخصصة (data.gov.ma)', en: 'Official reserved exams (data.gov.ma)' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{qadirinSummary.rgph2024.concours2025Posts}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Postes concours unifié 2025 (+2 000 candidats)', ar: 'منصب بمباراة 2025 (+2 000 مترشح)', en: '2025 exam seats (2,000+ applicants)' })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-value tabular">{qadirinSummary.rgph2024.concours2027Planned}</div>
          <div className="metric-label">
            {t(lang, { fr: 'Postes prévus loi de finances 2027', ar: 'منصب مبرمج بقانون مالية 2027', en: 'Seats planned in 2027 Finance Bill' })}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.25rem', display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'end' }}>
          <div style={{ flex: '1 1 260px' }}>
            <label className="field-label" htmlFor="offers-search">
              {t(lang, { fr: 'Rechercher un métier, une ville ou un grade', ar: 'ابحث عن وظيفة أو مدينة أو درجة', en: 'Search a job, city, or grade' })}
            </label>
            <input
              id="offers-search"
              type="search"
              className="input-text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'fr' ? 'Ex. Ouarzazate, chat, Excel, Technicien…' : 'مثال: ورزازات، كتابة، إكسيل، تقني…'}
            />
          </div>
          <div className="seg-group-light" role="group" aria-label="Type d'opportunité">
            <button type="button" className="seg-btn" aria-pressed={section === 'all'} onClick={() => setSection('all')}>
              {t(lang, { fr: 'Tout', ar: 'الكل', en: 'All' })}
            </button>
            <button type="button" className="seg-btn" aria-pressed={section === 'partners'} onClick={() => setSection('partners')}>
              {t(lang, { fr: `Entreprises (${offers.length})`, ar: `الشركات (${offers.length})`, en: `Companies (${offers.length})` })}
            </button>
            <button type="button" className="seg-btn" aria-pressed={section === 'concours'} onClick={() => setSection('concours')}>
              {t(lang, { fr: 'Concours (20)', ar: 'المباريات (20)', en: 'Exams (20)' })}
            </button>
          </div>
        </div>

        {section !== 'concours' && (
          <div className="cat-filters" style={{ margin: 0, padding: '0.65rem 0 0', borderBottom: 0 }}>
            <label className="cat-check">
              <input type="checkbox" checked={onlyRamp} onChange={() => setOnlyRamp((v) => !v)} />
              <span>{t(lang, { fr: 'Accès plain-pied confirmé', ar: 'دخول بدون درج مؤكد', en: 'Step-free confirmed' })}</span>
            </label>
            <label className="cat-check">
              <input type="checkbox" checked={onlyWritten} onChange={() => setOnlyWritten((v) => !v)} />
              <span>{t(lang, { fr: 'Canal écrit / chat', ar: 'تواصل كتابي / شات', en: 'Written / chat' })}</span>
            </label>
            <label className="cat-check">
              <input type="checkbox" checked={onlyRemote} onChange={() => setOnlyRemote((v) => !v)} />
              <span>{t(lang, { fr: 'Télétravail / hybride', ar: 'عمل عن بُعد', en: 'Remote / hybrid' })}</span>
            </label>
            <label className="cat-check">
              <input type="checkbox" checked={onlyNoDiploma} onChange={() => setOnlyNoDiploma((v) => !v)} />
              <span>{t(lang, { fr: 'Sans diplôme', ar: 'بدون دبلوم', en: 'No degree required' })}</span>
            </label>
          </div>
        )}
      </div>

      {section !== 'concours' && (
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-title">
            {t(lang, {
              fr: 'Offres d’entreprises partenaires (simulation / publiées via #/employeur)',
              ar: 'عروض الشركات الشريكة (محاكاة / منشورة عبر حساب الشركة)',
              en: 'Partner employer offers (demo / published via #/employeur)',
            })}
          </h2>
          <p className="rights-meta" style={{ marginBottom: '0.85rem' }}>
            {t(lang, {
              fr: 'Aucune offre privée n’étant publiée en open data sur data.gov.ma, cette section illustre le circuit réel avec les offres saisies dans le compte Employeur. Une mention « À vérifier » ne provoque aucune exclusion automatique.',
              ar: 'بما أن عروض القطاع الخاص غير متوفرة كبيانات مفتوحة على data.gov.ma، يعرض هذا القسم العروض المسجلة في حساب الشركة. أي خانة «قيد التحقق» لا تُقصي المترشح تلقائيًا.',
              en: 'Because private job listings are not published as open data on data.gov.ma, this section shows offers submitted from the Employer portal. "To verify" never auto-excludes candidates.',
            })}
          </p>

          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredOffers.map(({ offer, matchPct }) => {
              const applied = appliedOfferIds.includes(offer.id);
              return (
                <article key={offer.id} className="panel">
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 'var(--text-h2)', color: 'var(--ink)' }}>{offer.title}</h3>
                      <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
                        {offer.company} · {offer.city} · {offer.contract}
                      </p>
                      <p className="rights-meta" style={{ margin: '0.25rem 0 0' }}>
                        {t(lang, { fr: 'Compétences :', ar: 'الكفاءات:', en: 'Skills:' })} {offer.skills.join(' · ')}
                        {offer.diploma === 'none' ? ` · ${t(lang, { fr: 'Accessible sans diplôme', ar: 'مفتوح بدون دبلوم', en: 'Open without degree' })}` : ''}
                      </p>
                    </div>
                    {myPassport && <div style={{ textAlign: 'end' }}>
                      <div className="metric-value accent tabular">{matchPct} %</div>
                      <div className="rights-meta">
                        {t(lang, { fr: 'Compétences passeport', ar: 'توافق مع جوازك', en: 'Passport match' })}
                      </div>
                    </div>}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', margin: '0.85rem 0' }}>
                    <span className={`status-cell ${offer.accessRamp === 'confirmed' ? 'status-ok' : 'status-warn'}`}>
                      {t(lang, { fr: 'Plain-pied', ar: 'دخول سهل', en: 'Step-free' })}:{' '}
                      {offer.accessRamp === 'confirmed' ? t(lang, { fr: 'Confirmé', ar: 'مؤكد', en: 'Confirmed' }) : t(lang, { fr: 'À vérifier', ar: 'للتأكد', en: 'To verify' })}
                    </span>
                    <span className={`status-cell ${offer.accessSanitary === 'confirmed' ? 'status-ok' : 'status-warn'}`}>
                      {t(lang, { fr: 'WC PMR', ar: 'مرحاض مهيأ', en: 'Restroom' })}:{' '}
                      {offer.accessSanitary === 'confirmed' ? t(lang, { fr: 'Confirmé', ar: 'مؤكد', en: 'Confirmed' }) : t(lang, { fr: 'À vérifier', ar: 'للتأكد', en: 'To verify' })}
                    </span>
                    <span className={`status-cell ${offer.accessWritten === 'confirmed' ? 'status-ok' : 'status-warn'}`}>
                      {t(lang, { fr: 'Écrit/Chat', ar: 'كتابة', en: 'Chat/Email' })}:{' '}
                      {offer.accessWritten === 'confirmed' ? t(lang, { fr: 'Confirmé', ar: 'مؤكد', en: 'Confirmed' }) : t(lang, { fr: 'À vérifier', ar: 'للتأكد', en: 'To verify' })}
                    </span>
                    <span className={`status-cell ${offer.accessRemote === 'confirmed' ? 'status-ok' : 'status-warn'}`}>
                      {t(lang, { fr: 'Télétravail', ar: 'عن بعد', en: 'Remote' })}:{' '}
                      {offer.accessRemote === 'confirmed' ? t(lang, { fr: 'Confirmé', ar: 'مؤكد', en: 'Confirmed' }) : t(lang, { fr: 'À vérifier', ar: 'للتأكد', en: 'To verify' })}
                    </span>
                  </div>

                  <div className="divider-top" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="rights-meta">
                      {applied
                        ? t(lang, {
                            fr: 'Candidature enregistrée sur cet appareil (démonstration : aucune entreprise réelle n’est contactée).',
                            ar: 'تم تسجيل ترشيحك على هذا الجهاز (نسخة تجريبية: لا يتم الاتصال بأي شركة حقيقية).',
                            en: 'Application saved on this device (demo: no real company is contacted).',
                          })
                        : t(lang, {
                            fr: 'Envoi sans diagnostic médical : seuls vos besoins pratiques sont transmis.',
                            ar: 'يُرسل بدون تشخيص طبي: فقط التهيئات العملية.',
                            en: 'Sent without medical diagnosis: only practical workplace needs are shared.',
                          })}
                    </span>
                    {!applied && !myPassport?.shareEnabled ? (
                      <a href="#/jeune/passeport" className="btn-primary" style={{ textDecoration: 'none' }}>
                        {myPassport
                          ? t(lang, { fr: 'Autoriser d’abord le partage', ar: 'اسمح بالمشاركة أولًا', en: 'Allow sharing first' })
                          : t(lang, { fr: 'Créer d’abord mon passeport', ar: 'أنشئ جوازي أولًا', en: 'Create my passport first' })}
                      </a>
                    ) : <button
                      type="button"
                      className="btn-primary"
                      disabled={applied}
                      onClick={() => onApplyWithPassport(offer)}
                    >
                      {applied ? (
                        <>
                          <CheckCircle2 size={16} aria-hidden="true" />
                          {t(lang, { fr: 'Candidature enregistrée', ar: 'تم تسجيل الترشيح', en: 'Application saved' })}
                        </>
                      ) : (
                        <>
                          <Send size={15} aria-hidden="true" />
                          {t(lang, { fr: 'Postuler avec mon passeport', ar: 'ترشّح بجوازي', en: 'Apply with my passport' })}
                        </>
                      )}
                    </button>}
                  </div>
                </article>
              );
            })}
            {filteredOffers.length === 0 && (
              <div className="panel">
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                  {t(lang, {
                    fr: 'Aucune offre partenaire ne correspond aux filtres choisis.',
                    ar: 'لا يوجد عرض مطابق للفلاتر المختارة.',
                    en: 'No partner offer matches your selected filters.',
                  })}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {section !== 'partners' && (
        <div className="panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <h2 className="section-title" style={{ margin: 0 }}>
                {t(lang, {
                  fr: 'Concours unifiés réservés PSH (100 % data.gov.ma)',
                  ar: 'المباريات الموحدة المخصصة (100% data.gov.ma)',
                  en: 'Reserved public-sector exams (100% data.gov.ma)',
                })}
              </h2>
              <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
                {t(lang, {
                  fr: 'Historique officiel 2018-2025 (emploi-public.ma) : 1 450 postes ouverts / 1 246 recrutés selon maroc.ma (85,9 %).',
                  ar: 'السجل الرسمي 2018-2025 (emploi-public.ma): 1 450 منصبًا مفتوحًا / 1 246 توظيفًا فعليًا (85.9%).',
                  en: 'Official 2018-2025 history (emploi-public.ma): 1,450 openings / 1,246 hired per maroc.ma (85.9%).',
                })}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <select
                aria-label="Filtrer par grade"
                className="input-select"
                style={{ width: 'auto' }}
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
              >
                <option value="ALL">{t(lang, { fr: 'Tous les grades', ar: 'جميع الدرجات', en: 'All grades' })}</option>
                {concours.grades.map((g) => (
                  <option key={g.grade} value={g.grade}>{g.grade}</option>
                ))}
              </select>
              <a href="https://www.emploi-public.ma" target="_blank" rel="noreferrer" className="btn-secondary" style={{ textDecoration: 'none' }}>
                emploi-public.ma <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t(lang, { fr: 'Année', ar: 'السنة', en: 'Year' })}</th>
                  <th>{t(lang, { fr: 'Grade', ar: 'الدرجة', en: 'Grade' })}</th>
                  <th>{t(lang, { fr: 'Niveau requis', ar: 'المستوى المطلوب', en: 'Education required' })}</th>
                  <th>{t(lang, { fr: 'Postes', ar: 'المناصب', en: 'Seats' })}</th>
                  <th>{t(lang, { fr: 'Publication', ar: 'تاريخ النشر', en: 'Published' })}</th>
                  <th>{t(lang, { fr: 'Examen', ar: 'الامتحان', en: 'Exam date' })}</th>
                </tr>
              </thead>
              <tbody>
                {filteredConcours.map((row, i) => (
                  <tr key={`${row.year}-${row.grade}-${i}`} className={row.year === 2025 ? 'row-highlight' : ''}>
                    <td className="tabular"><strong>{row.year}</strong></td>
                    <td><strong>{row.grade}</strong></td>
                    <td>{row.levelLabel}</td>
                    <td className="tabular"><strong>{row.posts}</strong></td>
                    <td className="tabular">{row.publishedAt}</td>
                    <td className="tabular">{row.examAt || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="caveat-note warn">
            {t(lang, {
              fr: 'Constat clé : aucun concours réservé identifié sans diplôme (85,5 % Administrateur Bac+3/5). C’est pourquoi Qadirin met aussi en avant les offres partenaires sans diplôme et les formations OFPPT / MJCC.',
              ar: 'خلاصة مهمة: 0 مباراة مخصصة بدون شهادة (85.5% إجازة/ماستر). لذلك تبرز قادرين أيضًا العروض بدون دبلوم ومراكز OFPPT ودور الشباب.',
              en: 'Key finding: zero reserved public exams require no degree (85.5% require Bachelor’s or Master’s). That is why Qadirin also highlights non-degree employer roles and OFPPT / MJCC training.',
            })}
          </div>
          <ConcoursCoachPanel lang={lang} />
        </div>
      )}
    </section>
  );
}

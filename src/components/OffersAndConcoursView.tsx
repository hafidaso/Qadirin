import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Send, Volume2 } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import WorkplaceAccessibility from './WorkplaceAccessibility';
import { offerLabel, offerLocation, terms } from '../utils/discovery';
import { skillLabel } from '../data/adaptationCatalog';
import ConcoursCoachPanel from './ConcoursCoachPanel';
import type { ConcoursData, Lang, PublishedOffer, SharedPassport } from '../types';
import { UI, t } from '../i18n';

interface OffersAndConcoursViewProps {
  lang: Lang;
  offers: PublishedOffer[];
  concours: ConcoursData;
  myPassport?: SharedPassport;
  query?: string;
  onApplyWithPassport?: (offer: PublishedOffer) => void;
  onSpeak: (text: string) => void;
}

export default function OffersAndConcoursView({
  lang,
  offers,
  concours,
  myPassport,
  query,
  onApplyWithPassport,
  onSpeak,
}: OffersAndConcoursViewProps) {
  const params = new URLSearchParams(query);
  const [selectedOffer, setSelectedOffer] = useState(params.get('offre') ?? '');
  const [city, setCity] = useState(params.get('lieu') ?? '');
  const [section, setSection] = useState<'all' | 'partners' | 'concours'>(selectedOffer || city ? 'partners' : 'all');
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [onlyRamp, setOnlyRamp] = useState(false);
  const [onlyWritten, setOnlyWritten] = useState(false);
  const [onlyRemote, setOnlyRemote] = useState(false);
  const [onlyNoDiploma, setOnlyNoDiploma] = useState(false);
  const [gradeFilter, setGradeFilter] = useState('ALL');

  const activeSkills = myPassport?.skills ?? [];
  const appliedOfferIds = myPassport?.appliedOfferIds ?? [];

  const filteredOffers = useMemo(() => {
    const q = terms(search);
    return offers
      .filter((o) => {
        if (selectedOffer && o.id !== selectedOffer) return false;
        if (city && !offerLocation(o).includes(terms(city))) return false;
        if (onlyRamp && o.accessRamp !== 'confirmed') return false;
        if (onlyWritten && o.accessWritten !== 'confirmed') return false;
        if (onlyRemote && o.accessRemote !== 'confirmed') return false;
        if (onlyNoDiploma && o.diploma !== 'none') return false;
        if (q) {
          const hay = terms(`${o.title} ${offerLabel(o, lang).title} ${o.company} ${offerLocation(o)} ${o.skills.join(' ')} ${o.skills.map((skill) => skillLabel(lang, skill)).join(' ')}`);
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
  }, [offers, selectedOffer, city, lang, search, onlyRamp, onlyWritten, onlyRemote, onlyNoDiploma, activeSkills]);

  const filteredConcours = useMemo(() => {
    const q = terms(search);
    return concours.reservedRows.filter((row) => {
      if (gradeFilter !== 'ALL' && row.grade !== gradeFilter) return false;
      if (q) {
        const hay = terms(`${row.grade} ${row.levelLabel} ${row.year} ${row.publishedAt}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [concours.reservedRows, gradeFilter, search]);

  const heading = t(lang, {
    fr: 'Trouver un emploi',
    ar: 'إيجاد عمل',
    en: 'Find a job',
  });

  const subtitle = t(lang, {
    fr: 'Explorez les offres de démonstration et les archives officielles des concours publics.',
    ar: 'تصفّح العروض التجريبية والأرشيف الرسمي للمباريات العمومية.',
    en: 'Explore demo jobs and official public competition archives.',
  });

  return (
    <section className="marketplace" aria-labelledby="offers-heading">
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

      <div className="panel market-search" style={{ marginBottom: '1.25rem', display: 'grid', gap: '0.85rem' }}>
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
              onChange={(e) => { setSelectedOffer(''); setSearch(e.target.value); }}
              placeholder={t(lang, { fr: 'Ex. Excel, Technicien…', ar: 'مثال: إكسيل، تقني…', en: 'e.g. Excel, technician…' })}
            />
          </div>
          {section !== 'concours' && <label className="market-city"><span className="field-label">{t(lang, { fr: 'Ville ou région', ar: 'المدينة أو الجهة', en: 'City or region' })}</span><input className="input-text" type="search" value={city} onChange={(event) => {setSelectedOffer(''); setCity(event.target.value);}} /></label>}
          <div className="seg-group-light" role="group" aria-label={t(lang, { fr: 'Type d’opportunité', ar: 'نوع الفرصة', en: 'Opportunity type' })}>
            <button type="button" className="seg-btn" aria-pressed={section === 'all'} onClick={() => setSection('all')}>
              {t(lang, { fr: 'Tout', ar: 'الكل', en: 'All' })}
            </button>
            <button type="button" className="seg-btn" aria-pressed={section === 'partners'} onClick={() => setSection('partners')}>
              {t(lang, { fr: `Entreprises (${offers.length})`, ar: `الشركات (${offers.length})`, en: `Companies (${offers.length})` })}
            </button>
            <button type="button" className="seg-btn" aria-pressed={section === 'concours'} onClick={() => setSection('concours')}>
              {t(lang, { fr: 'Archives des concours', ar: 'أرشيف المباريات', en: 'Competition archive' })}
            </button>
          </div>
        </div>

        {section !== 'concours' && (
          <details className="market-filters">
            <summary>{t(lang, { fr: 'Filtres', ar: 'المرشحات', en: 'Filters' })} ({[onlyRamp, onlyWritten, onlyRemote, onlyNoDiploma].filter(Boolean).length})</summary>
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
          </details>
        )}
      </div>

      {selectedOffer && <button type="button" className="btn-secondary market-reset" onClick={() => setSelectedOffer('')}>{t(lang, { fr: 'Afficher toutes les offres', ar: 'عرض كل العروض', en: 'Show all jobs' })}</button>}
      {section !== 'concours' && (
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-title" aria-live="polite">
            {t(lang, { fr: `Offres de démonstration (${filteredOffers.length})`, ar: `عروض تجريبية (${filteredOffers.length})`, en: `Demo jobs (${filteredOffers.length})` })}
          </h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredOffers.map(({ offer, matchPct }) => {
              const applied = appliedOfferIds.includes(offer.id);
              return (
                <article key={offer.id} className="panel marketplace-job">
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 'var(--text-h2)', color: 'var(--ink)' }}><bdi>{offerLabel(offer, lang).title}</bdi></h3>
                      <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
                        <bdi>{offer.company} · {offerLabel(offer, lang).city} · {offer.contract}{offer.salary && !offer.contract.includes(offer.salary) ? ` · ${offer.salary}` : ''}</bdi>
                      </p>
                      <p className="rights-meta" style={{ margin: '0.25rem 0 0' }}>
                        {t(lang, { fr: 'Compétences :', ar: 'الكفاءات:', en: 'Skills:' })} {offer.skills.map((skill) => skillLabel(lang, skill)).join(' · ')}
                        {offer.diploma === 'none' ? ` · ${t(lang, { fr: 'Accessible sans diplôme', ar: 'مفتوح بدون دبلوم', en: 'Open without degree' })}` : ''}
                      </p>
                    </div>
                    {myPassport && offer.skills.length > 0 && <div style={{ textAlign: 'end' }}>
                      <div className="metric-value accent tabular">{new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang, { style: 'percent' }).format(matchPct / 100)}</div>
                      <div className="rights-meta">
                        {t(lang, { fr: 'Compétences demandées présentes dans votre profil', ar: 'المهارات المطلوبة المسجلة في ملفك', en: 'Requested skills listed in your profile' })}
                      </div>
                    </div>}
                  </div>

                  <p className="rights-meta">
                    {t(lang, { fr: 'Source : espace employeur (démonstration)', ar: 'المصدر: فضاء المشغّل (تجريبي)', en: 'Source: employer workspace (demo)' })}
                    {offer.createdAt && Number.isFinite(Date.parse(offer.createdAt)) && <> · <time dateTime={offer.createdAt}>{new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang, { dateStyle: 'medium' }).format(new Date(offer.createdAt))}</time></>}
                  </p>
                  <WorkplaceAccessibility lang={lang} offer={offer} />

                  <div className="divider-top" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="rights-meta">
                      {applied
                        ? t(lang, {
                            fr: 'Candidature enregistrée (démonstration : aucune entreprise réelle n’est contactée).',
                            ar: 'تم تسجيل ترشيحك (نسخة تجريبية: لا يتم الاتصال بأي شركة حقيقية).',
                            en: 'Application saved (demo: no real company is contacted).',
                          })
                        : t(lang, {
                            fr: 'Envoi sans diagnostic médical : seuls vos besoins pratiques sont transmis.',
                            ar: 'يُرسل بدون تشخيص طبي: فقط التهيئات العملية.',
                            en: 'Sent without medical diagnosis: only practical workplace needs are shared.',
                          })}
                    </span>
                    {(!onApplyWithPassport || (!applied && !myPassport?.shareEnabled)) ? (
                      <a href={onApplyWithPassport ? "#/jeune/passeport" : `#/jeune/offres?offre=${encodeURIComponent(offer.id)}`} className="btn-primary" style={{ textDecoration: 'none' }}>
                        {!onApplyWithPassport ? t(lang, { fr: 'Continuer dans mon espace', ar: 'المتابعة في حسابي', en: 'Continue in my workspace' }) : myPassport
                          ? t(lang, { fr: 'Autoriser d’abord le partage', ar: 'اسمح بالمشاركة أولًا', en: 'Allow sharing first' })
                          : t(lang, { fr: 'Créer d’abord mon passeport', ar: 'أنشئ جوازي أولًا', en: 'Create my passport first' })}
                      </a>
                    ) : <button
                      type="button"
                      className="btn-primary"
                      disabled={applied}
                      onClick={() => onApplyWithPassport?.(offer)}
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
                aria-label={t(lang, { fr: 'Filtrer par grade', ar: 'التصفية حسب الدرجة', en: 'Filter by grade' })}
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

          <div className="data-table-wrap" tabIndex={0} role="region" aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}>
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
      <details className="market-method"><summary>{t(lang, { fr: 'Sources et chiffres des concours', ar: 'مصادر وأرقام المباريات', en: 'Competition sources and figures' })}</summary>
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

      </details>
    </section>
  );
}

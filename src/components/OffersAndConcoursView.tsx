import { useMemo, useState } from 'react';
import { Send, Undo2, Volume2 } from 'lucide-react';
import { qadirinSummary } from '../data/qadirinData';
import WorkplaceAccessibility from './WorkplaceAccessibility';
import { matchesSearch, offerLabel, offerLocation, offerText } from '../utils/discovery';
import { CONTRACTS, DISABILITIES } from '../data/offerSheet';
import OfferSheet from './OfferSheet';
import ConcoursCoachPanel from './ConcoursCoachPanel';
import { AdReader, OpportunityPlan } from './OpportunityPlan';
import { fromOffer } from '../utils/opportunity';
import type { ConcoursData, Lang, PublishedOffer, SharedPassport } from '../types';
import { UI, t, copyFor } from '../i18n';

interface OffersAndConcoursViewProps {
  lang: Lang;
  offers: PublishedOffer[];
  offersFailed?: boolean;
  concours: ConcoursData;
  myPassport?: SharedPassport;
  query?: string;
  onApplyWithPassport?: (offer: PublishedOffer) => void; // applies, or withdraws when already applied
  isExample?: boolean; // Hiba's demo account
  emailedOfferIds?: string[];
  onSpeak: (text: string) => void;
}

export default function OffersAndConcoursView({
  lang,
  offers,
  offersFailed,
  concours,
  myPassport,
  query,
  onApplyWithPassport,
  isExample,
  emailedOfferIds,
  onSpeak,
}: OffersAndConcoursViewProps) {
  const params = new URLSearchParams(query);
  const [selectedOffer, setSelectedOffer] = useState(params.get('offre') ?? '');
  const [city, setCity] = useState(params.get('lieu') ?? '');
  const [section, setSection] = useState<'partners' | 'adapt' | 'concours'>(
    params.has('adapter') ? 'adapt' : params.has('archives') ? 'concours' : 'partners',
  );
  const [search, setSearch] = useState(params.get('q') ?? '');
  const l = copyFor(lang);
  const options = {
    accessRamp: l('Accès sans marche', 'دخول دون درج', 'Step-free entry'),
    accessWritten: l('Communication écrite', 'تواصل كتابي', 'Written communication'),
    accessRemote: l('Télétravail ou hybride', 'عمل عن بعد أو هجين', 'Remote or hybrid'),
    accessScreen: l('Lecteur d’écran et zoom', 'قارئ الشاشة والتكبير', 'Screen reader and zoom'),
    accessSanitary: l('Sanitaires adaptés', 'مرافق صحية مهيأة', 'Accessible toilets'),
    accessOnboarding: l('Consignes simples et tuteur', 'تعليمات مبسطة ومرافق', 'Simple instructions and a tutor'),
    diploma: l('Sans diplôme', 'بدون دبلوم', 'No degree required'),
  };
  type Filter = keyof typeof options;
  const [filters, setFilters] = useState<Filter[]>([]);
  const [disability, setDisability] = useState('');
  const [contract, setContract] = useState(params.get('contrat') ?? '');
  const [gradeFilter, setGradeFilter] = useState('ALL');

  const activeSkills = myPassport?.skills ?? [];
  const appliedOfferIds = myPassport?.appliedOfferIds ?? [];

  const filteredOffers = useMemo(() => {
    return offers
      .filter((o) => {
        if (selectedOffer && o.id !== selectedOffer) return false;
        if (!matchesSearch(offerLocation(o), city)) return false;
        if (contract && o.contract !== contract) return false;
        if (disability && !o.disabilities.some((key) => key === disability)) return false;
        if (!filters.every((key) => (key === 'diploma' ? o.diploma === 'none' : o[key] === 'confirmed')))
          return false;
        return matchesSearch(offerText(o), section === 'partners' ? search : '');
      })
      .map((offer) => {
        const matched = offer.skills.filter((sk) => activeSkills.includes(sk)).length;
        const matchPct = offer.skills.length ? Math.round((matched / offer.skills.length) * 100) : 100;
        return { offer, matchPct };
      })
      .sort((a, b) => b.matchPct - a.matchPct);
  }, [offers, selectedOffer, city, search, section, disability, contract, filters, activeSkills]);

  const filteredConcours = useMemo(() => {
    return concours.reservedRows.filter((row) => {
      if (gradeFilter !== 'ALL' && row.grade !== gradeFilter) return false;
      return matchesSearch(`${row.grade} ${row.levelLabel} ${row.year} ${row.publishedAt}`, search);
    });
  }, [concours.reservedRows, gradeFilter, search]);

  const heading = t(lang, {
    fr: 'Offres d’emploi',
    ar: 'عروض الشغل',
    en: 'Job offers',
  });

  const subtitle = t(lang, {
    fr: 'Offres des entreprises et exemples de démonstration. Les anciens concours publics sont dans les archives.',
    ar: 'عروض الشركات مع أمثلة تجريبية. تجد المباريات العمومية السابقة في الأرشيف.',
    en: 'Jobs from companies, plus demo examples. Past public competitions are in the archive.',
  });

  return (
    <section className="marketplace" aria-labelledby="offers-heading">
      <div className="view-head">
        <div>
          <h1 id="offers-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}\n${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="panel market-search" style={{ marginBottom: '1.25rem', display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'end' }}>
          {section !== 'adapt' && (
            <div style={{ flex: '1 1 260px' }}>
              <label className="field-label" htmlFor="offers-search">
                {section === 'concours'
                  ? t(lang, {
                      fr: 'Rechercher un grade ou une année',
                      ar: 'ابحث عن درجة أو سنة',
                      en: 'Search a grade or year',
                    })
                  : t(lang, {
                      fr: 'Rechercher un métier ou une compétence',
                      ar: 'ابحث عن وظيفة أو مهارة',
                      en: 'Search a job or skill',
                    })}
              </label>
              <input
                id="offers-search"
                type="search"
                className="input-text"
                value={search}
                onChange={(e) => {
                  setSelectedOffer('');
                  setSearch(e.target.value);
                }}
                placeholder={
                  section === 'concours'
                    ? t(lang, {
                        fr: 'Ex. Technicien, 2024…',
                        ar: 'مثال: Technicien، 2024…',
                        en: 'e.g. Technicien, 2024…',
                      })
                    : t(lang, {
                        fr: 'Ex. Excel, assistante…',
                        ar: 'مثال: إكسيل، مساعدة…',
                        en: 'e.g. Excel, assistant…',
                      })
                }
              />
            </div>
          )}
          {section === 'partners' && (
            <label className="market-city">
              <span className="field-label">
                {t(lang, { fr: 'Ville ou région', ar: 'المدينة أو الجهة', en: 'City or region' })}
              </span>
              <input
                className="input-text"
                type="search"
                value={city}
                onChange={(event) => {
                  setSelectedOffer('');
                  setCity(event.target.value);
                }}
              />
            </label>
          )}
          {section === 'partners' && (
            <label className="market-city">
              <span className="field-label">{t(lang, { fr: 'Contrat', ar: 'نوع العقد', en: 'Contract' })}</span>
              <select
                className="input-select"
                value={contract}
                onChange={(event) => {
                  setSelectedOffer('');
                  setContract(event.target.value);
                }}
              >
                <option value="">{t(lang, { fr: 'Tous', ar: 'الكل', en: 'All' })}</option>
                {Object.entries(CONTRACTS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {t(lang, label)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div
            className="seg-group-light"
            role="group"
            aria-label={t(lang, { fr: 'Offres ou archives', ar: 'العروض أو الأرشيف', en: 'Jobs or archive' })}
          >
            <button
              type="button"
              className="seg-btn"
              aria-pressed={section === 'partners'}
              onClick={() => {
                setSection('partners');
                setSearch('');
              }}
            >
              {t(lang, {
                fr: `Offres (${filteredOffers.length})`,
                ar: `العروض (${filteredOffers.length})`,
                en: `Jobs (${filteredOffers.length})`,
              })}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={section === 'adapt'}
              onClick={() => setSection('adapt')}
            >
              {t(lang, { fr: 'Adapter une annonce', ar: 'تكييف إعلان', en: 'Adapt an ad' })}
            </button>
            <button
              type="button"
              className="seg-btn"
              aria-pressed={section === 'concours'}
              onClick={() => {
                setSection('concours');
                setSearch('');
              }}
            >
              {t(lang, { fr: 'Archives des concours', ar: 'أرشيف المباريات', en: 'Competition archive' })}
            </button>
          </div>
        </div>

        {section === 'partners' && (
          <div className="market-filters">
            <strong>{l('Conditions de travail', 'ظروف العمل', 'Work conditions')}</strong>
            <p className="rights-meta">
              {l(
                'Sans sélection, les offres à vérifier restent visibles. Chaque condition cochée doit être indiquée comme confirmée.',
                'دون اختيار تبقى العروض قيد التحقق ظاهرة. يجب تأكيد كل شرط محدد.',
                'Unconfirmed listings stay visible by default. Each selected condition must be marked confirmed.',
              )}
            </p>
            <div className="condition-list">
              {(Object.keys(options) as Filter[]).map((key) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={filters.includes(key)}
                    onChange={(e) => {
                      setSelectedOffer('');
                      setFilters(e.target.checked ? [...filters, key] : filters.filter((x) => x !== key));
                    }}
                  />
                  {options[key]}
                </label>
              ))}
            </div>
            <details>
              <summary>
                {l('Autre critère', 'معيار آخر', 'More criteria')}
                {disability && ' · ' + t(lang, DISABILITIES[disability as keyof typeof DISABILITIES])}
              </summary>
              {section === 'partners' && (
                <label className="market-city">
                  <span className="field-label">
                    {t(lang, {
                      fr: 'Type de besoin indiqué (facultatif)',
                      ar: 'نوع الاحتياجات',
                      en: 'Type of disability',
                    })}
                  </span>
                  <select
                    className="input-select"
                    value={disability}
                    onChange={(event) => {
                      setSelectedOffer('');
                      setDisability(event.target.value);
                    }}
                  >
                    <option value="">{t(lang, { fr: 'Tous', ar: 'الكل', en: 'All' })}</option>
                    {Object.entries(DISABILITIES).map(([key, label]) => (
                      <option key={key} value={key}>
                        {t(lang, label)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </details>
            <div className="filter-total">
              <span role="status">
                {l('Filtres actifs', 'الفلاتر النشطة', 'Active filters')} (
                {filters.length +
                  [city.trim(), search.trim(), contract, disability, selectedOffer].filter(Boolean).length}
                )
              </span>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setFilters([]);
                  setCity('');
                  setSearch('');
                  setContract('');
                  setDisability('');
                  setSelectedOffer('');
                }}
              >
                {l('Réinitialiser', 'إعادة ضبط', 'Reset')}
              </button>
            </div>
          </div>
        )}
      </div>

      {section === 'partners' && selectedOffer && (
        <button type="button" className="btn-secondary market-reset" onClick={() => setSelectedOffer('')}>
          {t(lang, { fr: 'Afficher toutes les offres', ar: 'عرض كل العروض', en: 'Show all jobs' })}
        </button>
      )}
      {section === 'adapt' && <AdReader lang={lang} passport={myPassport} />}
      {section === 'partners' && (
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 className="section-title" aria-live="polite">
            {t(lang, {
              fr: `Offres (${filteredOffers.length})`,
              ar: `العروض (${filteredOffers.length})`,
              en: `Jobs (${filteredOffers.length})`,
            })}
          </h2>
          {offersFailed && (
            <p className="caveat-note warn" role="status">
              {t(lang, {
                fr: 'Les offres des entreprises n’ont pas pu être chargées. Seuls les exemples sont affichés.',
                ar: 'تعذّر تحميل عروض الشركات. تظهر الأمثلة التجريبية فقط.',
                en: 'Company jobs could not be loaded. Only examples are shown.',
              })}
            </p>
          )}
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredOffers.map(({ offer, matchPct }) => {
              const applied = appliedOfferIds.includes(offer.id);
              return (
                <article key={offer.id} className="panel marketplace-job">
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontSize: 'var(--text-h2)', color: 'var(--ink)' }}>
                        <bdi>{offerLabel(offer, lang).title}</bdi>
                      </h3>
                      <p className="rights-meta" style={{ margin: '0.2rem 0 0' }}>
                        <bdi>{offer.company}</bdi>
                      </p>
                    </div>
                    {myPassport && offer.skills.length > 0 && (
                      <div style={{ textAlign: 'end' }}>
                        <div className="metric-value accent tabular">
                          {new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang, { style: 'percent' }).format(
                            matchPct / 100,
                          )}
                        </div>
                        <div className="rights-meta">
                          {t(lang, {
                            fr: 'Compétences demandées présentes dans votre profil',
                            ar: 'المهارات المطلوبة المسجلة في ملفك',
                            en: 'Requested skills listed in your profile',
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="rights-meta">
                    {offer.online
                      ? t(lang, {
                          fr: 'Publiée par l’entreprise',
                          ar: 'نشرته الشركة',
                          en: 'Posted by the company',
                        })
                      : t(lang, {
                          fr: 'Source : espace employeur (démonstration)',
                          ar: 'المصدر: فضاء المشغّل (تجريبي)',
                          en: 'Source: employer workspace (demo)',
                        })}
                    {offer.createdAt && Number.isFinite(Date.parse(offer.createdAt)) && (
                      <>
                        {' '}
                        ·{' '}
                        <time dateTime={offer.createdAt}>
                          {new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang, { dateStyle: 'medium' }).format(
                            new Date(offer.createdAt),
                          )}
                        </time>
                      </>
                    )}
                  </p>
                  <OfferSheet lang={lang} offer={offer} />
                  <WorkplaceAccessibility lang={lang} offer={offer} />
                  {['off-1', 'off-2'].includes(offer.id) && offer.isDemo && (
                    <a
                      className="simulation-link"
                      href={offer.id === 'off-1' ? '#/amenagement' : '#/amenagement?poste=client-agent'}
                    >
                      {l(
                        'Visualiser mon environnement de travail (simulation fictive)',
                        'عرض بيئة العمل (محاكاة خيالية)',
                        'View my work environment (fictional simulation)',
                      )}
                    </a>
                  )}
                  <details className="workplace-access">
                    <summary>
                      {t(lang, {
                        fr: 'Mon plan pour ce poste',
                        ar: 'خطتي لهذا المنصب',
                        en: 'My plan for this job',
                      })}
                    </summary>
                    <OpportunityPlan
                      lang={lang}
                      job={fromOffer(offer, offerLabel(offer, lang).title)}
                      passport={myPassport}
                    />
                  </details>

                  <div
                    className="divider-top"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <span className="rights-meta" role="status">
                      {offer.online ? (
                        t(lang, {
                          fr: 'Garder une offre ne prévient pas l’entreprise. Elle peut vous contacter si votre profil est visible par les entreprises.',
                          ar: 'حفظ العرض لا يُشعر الشركة. يمكنها التواصل معك إذا كان ملفك ظاهرًا للشركات.',
                          en: 'Saving a job does not notify the company. It can contact you if your profile is visible to companies.',
                        })
                      ) : applied && isExample ? (
                        <>
                          {t(lang, {
                            fr: 'Candidature arrivée dans le compte entreprise de démonstration.',
                            ar: 'وصل طلبك إلى حساب الشركة التجريبي.',
                            en: 'Your application reached the demo company account.',
                          })}
                          {emailedOfferIds?.includes(offer.id) &&
                            ` ${t(lang, { fr: 'L’entreprise a aussi été prévenue par e-mail.', ar: 'وأُرسل أيضًا بريد إلكتروني إلى الشركة.', en: 'The company was also told by e-mail.' })}`}{' '}
                          <a href="#/employeur">
                            {t(lang, {
                              fr: 'Voir ce que l’entreprise reçoit',
                              ar: 'مشاهدة ما وصل إلى الشركة',
                              en: 'See what the company receives',
                            })}
                          </a>
                        </>
                      ) : applied ? (
                        t(lang, {
                          fr: 'Candidature enregistrée (démonstration : aucune entreprise réelle n’est contactée).',
                          ar: 'تم تسجيل ترشيحك (نسخة تجريبية: لا يتم الاتصال بأي شركة حقيقية).',
                          en: 'Application saved (demo: no real company is contacted).',
                        })
                      ) : (
                        t(lang, {
                          fr: 'L’entreprise verra vos compétences, votre expérience et vos besoins pratiques, jamais un diagnostic médical.',
                          ar: 'سترى الشركة مهاراتك وتجربتك وحاجياتك العملية، ولن ترى أي تشخيص طبي.',
                          en: 'The company will see your skills, experience and practical needs, never a medical diagnosis.',
                        })
                      )}
                    </span>
                    {!onApplyWithPassport || (!applied && !myPassport?.shareEnabled) ? (
                      <a
                        href={
                          onApplyWithPassport
                            ? '#/jeune/passeport?partage=1'
                            : `#/jeune/offres?offre=${encodeURIComponent(offer.id)}`
                        }
                        className="btn-primary"
                        style={{ textDecoration: 'none' }}
                      >
                        {!onApplyWithPassport
                          ? t(lang, {
                              fr: 'Continuer dans mon espace',
                              ar: 'المتابعة في حسابي',
                              en: 'Continue in my workspace',
                            })
                          : myPassport
                            ? t(lang, {
                                fr: 'Autoriser d’abord le partage',
                                ar: 'اسمح بالمشاركة أولًا',
                                en: 'Allow sharing first',
                              })
                            : t(lang, {
                                fr: 'Créer d’abord mon profil',
                                ar: 'أنشئ ملفي أولًا',
                                en: 'Create my profile first',
                              })}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={applied ? 'btn-secondary' : 'btn-primary'}
                        onClick={() => onApplyWithPassport?.(offer)}
                      >
                        {applied ? (
                          <>
                            <Undo2 size={16} className="flip-rtl" aria-hidden="true" />
                            {offer.online
                              ? t(lang, {
                                  fr: 'Ne plus garder cette offre',
                                  ar: 'إزالة العرض من المحفوظات',
                                  en: 'Remove from saved jobs',
                                })
                              : t(lang, {
                                  fr: 'Retirer ma candidature',
                                  ar: 'سحب طلبي',
                                  en: 'Withdraw my application',
                                })}
                          </>
                        ) : (
                          <>
                            <Send size={15} aria-hidden="true" />
                            {offer.online
                              ? t(lang, { fr: 'Garder cette offre', ar: 'احفظ هذا العرض', en: 'Save this job' })
                              : t(lang, {
                                  fr: 'Postuler avec mon profil',
                                  ar: 'ترشّح بملفي',
                                  en: 'Apply with my profile',
                                })}
                          </>
                        )}
                      </button>
                    )}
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

      {section === 'concours' && (
        <div className="panel">
          {/* shortcut: every row in the 2025 file is over, compare exam dates with today if the data is refreshed */}
          <p className="caveat-note warn" style={{ marginTop: 0 }}>
            <strong>
              {t(lang, {
                fr: 'Ces concours sont terminés : vous ne pouvez plus postuler.',
                ar: 'انتهت هذه المباريات: لا يمكنك الترشح لها.',
                en: 'These competitions are over: you can no longer apply.',
              })}
            </strong>{' '}
            {t(lang, {
              fr: 'Les nouveaux concours sont annoncés sur',
              ar: 'تُنشر المباريات الجديدة على',
              en: 'New competitions are announced on',
            })}{' '}
            <a href="https://www.emploi-public.ma" target="_blank" rel="noreferrer" dir="ltr">
              emploi-public.ma
            </a>
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '0.85rem',
            }}
          >
            <div>
              <h2 className="section-title" style={{ margin: 0 }}>
                {t(lang, {
                  fr: `Archives des concours réservés (${filteredConcours.length})`,
                  ar: `أرشيف المباريات المخصصة (${filteredConcours.length})`,
                  en: `Archive of reserved competitions (${filteredConcours.length})`,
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
                <option value="ALL">
                  {t(lang, { fr: 'Tous les grades', ar: 'جميع الدرجات', en: 'All grades' })}
                </option>
                {concours.grades.map((g) => (
                  <option key={g.grade} value={g.grade}>
                    {g.grade}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="data-table-wrap"
            tabIndex={0}
            role="region"
            aria-label={t(lang, { fr: 'Tableau de données', ar: 'جدول البيانات', en: 'Data table' })}
          >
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
                  <tr key={`${row.year}-${row.grade}-${i}`}>
                    <td className="tabular">
                      <strong>{row.year}</strong>
                    </td>
                    <td>
                      <strong>{row.grade}</strong>
                    </td>
                    <td>{row.levelLabel}</td>
                    <td className="tabular">
                      <strong>{row.posts}</strong>
                    </td>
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
      {section === 'concours' && (
        <details className="market-method">
          <summary>
            {t(lang, {
              fr: 'Sources et chiffres des concours',
              ar: 'مصادر وأرقام المباريات',
              en: 'Competition sources and figures',
            })}
          </summary>
          <div className="metrics-row">
            <div className="metric-cell">
              <div className="metric-value tabular">{concours.summary.reservedLines}</div>
              <div className="metric-label">
                {t(lang, {
                  fr: 'Concours unifiés réservés (data.gov.ma)',
                  ar: 'إعلانات مباريات مخصصة (data.gov.ma)',
                  en: 'Official reserved exams (data.gov.ma)',
                })}
              </div>
            </div>
            <div className="metric-cell">
              <div className="metric-value tabular">{qadirinSummary.rgph2024.concours2025Posts}</div>
              <div className="metric-label">
                {t(lang, {
                  fr: 'Postes concours unifié 2025 (+2 000 candidats)',
                  ar: 'منصب بمباراة 2025 (+2 000 مترشح)',
                  en: '2025 exam seats (2,000+ applicants)',
                })}
              </div>
            </div>
            <div className="metric-cell">
              <div className="metric-value tabular">{qadirinSummary.rgph2024.concours2027Planned}</div>
              <div className="metric-label">
                {t(lang, {
                  fr: 'Postes prévus loi de finances 2027',
                  ar: 'منصب مبرمج بقانون مالية 2027',
                  en: 'Seats planned in 2027 Finance Bill',
                })}
              </div>
            </div>
          </div>
        </details>
      )}
    </section>
  );
}

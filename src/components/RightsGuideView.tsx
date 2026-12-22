import { filingPlace, procedureTitle } from '../data/guideLabels';
import { useMemo, useState } from 'react';
import { ChevronDown, ExternalLink, Volume2 } from 'lucide-react';
import type { Demarche, Lang } from '../types';
import { UI, t, copyFor } from '../i18n';
import { matchesSearch } from '../utils/discovery';
import details from '../data/demarche_details.json';
import { guideFor, guideSpeech, titleSpeech } from '../data/rightsGuides';

type Official = { page: string; days: number | null; docs: string[]; laws: string[] };
const OFFICIAL = details.items as Record<string, Official>;
const DOC_WORDING = details.docs as Record<string, string[]>;

interface RightsGuideViewProps {
  lang: Lang;
  demarches: Demarche[];
  onSpeak: (text: string) => void;
}

type CatFilter = 'all' | 'aid' | Demarche['category'];

const CAT_LABELS: Record<CatFilter, { fr: string; ar: string; en: string }> = {
  all: { fr: 'Toutes', ar: 'الكل', en: 'All' },
  aid: { fr: 'Trouver une aide', ar: 'طلب مساعدة', en: 'Find assistance' },
  card_rights: { fr: 'Obtenir une carte ou un certificat', ar: 'البطاقة والشهادة', en: 'Card & certificate' },
  health_amo: { fr: 'Accéder aux soins', ar: 'التغطية الصحية CNOPS', en: 'Health & CNOPS' },
  education: { fr: 'Poursuivre mes études', ar: 'مرافق بالجامعة', en: 'University assistant' },
  mobility_tax: { fr: 'Adapter mes déplacements', ar: 'السيارة والجمارك', en: 'Vehicle & customs' },
  social_cnss: { fr: 'Accidents du travail et CNSS', ar: 'CNSS وحوادث الشغل', en: 'CNSS & pensions' },
};

// Everyday words that the official titles do not use.
const EVERYDAY_WORDS: Record<Demarche['category'], string> = {
  card_rights: '',
  health_amo: 'assurance maladie insurance تأمين صحة',
  education: 'université university student étudiant طالب جامعة دراسة',
  mobility_tax: 'voiture car vehicle customs douane سيارة جمارك',
  social_cnss: 'retraite pension تقاعد معاش',
};

function RightDetails({ item, lang }: { item: Demarche; lang: Lang }) {
  const guide = guideFor(item.id);
  const official = OFFICIAL[item.id];
  const l = copyFor(lang);
  const key = 'qadirin-check-' + details.checkedOn + '-' + item.id;
  const [saved, save] = useState(true);
  const [checked, set] = useState<string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  });
  function store(ids: string[]) {
    set(ids);
    try {
      if (ids.length) localStorage.setItem(key, JSON.stringify(ids));
      else localStorage.removeItem(key);
      save(true);
    } catch {
      save(false);
    }
  }
  if (!guide) return null;
  const docs =
    guide.docs?.map((d) => t(lang, d)) ??
    official?.docs.map((ar) =>
      lang === 'ar'
        ? ar
        : (DOC_WORDING[ar]?.[lang === 'fr' ? 0 : 1] ??
          ar.replace('استمارة رقم', lang === 'fr' ? 'Formulaire' : 'Form')),
    ) ??
    [];
  // The portal mixes headings such as "For the guardian:" with the documents.
  const groups: { title: string; docs: string[] }[] = [{ title: '', docs: [] }];
  docs.forEach((d) =>
    /:$/.test(d.trim()) || d === 'بالنسبة للمؤمن أو الأرملة'
      ? groups.push({ title: d, docs: [] })
      : groups[groups.length - 1].docs.push(d),
  );

  return (
    <div className="rights-details" id={`details-${item.id}`}>
      <button className="btn-secondary no-print" onClick={() => window.print()}>
        {l('Imprimer la fiche', 'طباعة الدليل', 'Print procedure')}
      </button>
      {guide.notice && (
        <p className="rights-notice">
          <strong>{t(lang, { fr: 'À savoir :', ar: 'انتبه:', en: 'Please note:' })}</strong>{' '}
          {t(lang, guide.notice)}
        </p>
      )}
      {guide.video && (
        <figure>
          <video
            controls
            playsInline
            preload="none"
            poster={`/media/droits/${guide.video}.jpg`}
            src={`/media/droits/${guide.video}.mp4`}
            aria-label={t(lang, {
              fr: 'Vidéo explicative en arabe, sous-titrée',
              ar: 'فيديو يشرح هذا الحق، مع ترجمة مكتوبة',
              en: 'Explainer video in Arabic, with captions',
            })}
          >
            {/* Not on by default: the captions are already drawn in the picture. */}
            <track kind="captions" srcLang="ar" label="العربية" src={`/media/droits/${guide.video}.ar.vtt`} />
          </video>
          <figcaption className="rights-meta">
            {t(lang, {
              fr: 'Les deux présentateurs sont des personnages créés par IA, pas de vrais juristes.',
              ar: 'المقدّمان شخصيتان من إنشاء الذكاء الاصطناعي، وليسا محاميين حقيقيين.',
              en: 'The two presenters are AI-made characters, not real lawyers.',
            })}
          </figcaption>
        </figure>
      )}
      <h4>{t(lang, { fr: 'Ce que vous obtenez', ar: 'ماذا تستفيد؟', en: 'What you get' })}</h4>
      <p>{t(lang, guide.gives)}</p>
      <h4>{t(lang, { fr: 'Pour qui ?', ar: 'لمن هذا الحق؟', en: 'Who it is for' })}</h4>
      <p>{t(lang, guide.who)}</p>
      {docs.length > 0 ? (
        <>
          <h4>{t(lang, { fr: 'Documents à préparer', ar: 'الوثائق المطلوبة', en: 'Documents to prepare' })}</h4>
          <p role="status">
            <bdi dir="ltr">{checked.length} / {groups.reduce((n, g) => n + g.docs.length, 0)}</bdi> ·{' '}
            {saved
              ? l(
                  'Progression enregistrée sur cet appareil',
                  'التقدم محفوظ على الجهاز',
                  'Progress saved on this device',
                )
              : l('Enregistrement impossible', 'تعذر الحفظ', 'Unable to save')}
          </p>
          {groups
            .filter((g) => g.docs.length)
            .map((g, group) => (
              <div key={group}>
                {g.title && (
                  <p>
                    <strong>{g.title}</strong>
                  </p>
                )}
                {g.docs.map((d, i) => {
                  const id = group + '-' + i;
                  return (
                    <label className="doc-check" key={i}>
                      <input
                        type="checkbox"
                        checked={checked.includes(id)}
                        onChange={(e) =>
                          store(e.target.checked ? [...checked, id] : checked.filter((x) => x !== id))
                        }
                      />
                      <bdi>{d}</bdi>
                    </label>
                  );
                })}
              </div>
            ))}
          <div className="check-tools no-print">
            <a
              className="btn-secondary"
              download={item.id + '.txt'}
              href={
                'data:text/plain;charset=utf-8,' +
                encodeURIComponent(
                  [
                    procedureTitle(item, lang),
                    item.source,
                    details.checkedOn,
                    ...groups
                      .filter((g) => g.docs.length)
                      .flatMap((g, j) => [
                        g.title,
                        ...g.docs.map((d, i) => (checked.includes(j + '-' + i) ? '[x] ' : '[ ] ') + d),
                      ]),
                  ].join('\n'),
                )
              }
            >
              {l('Télécharger la liste', 'تحميل القائمة', 'Download checklist')}
            </a>
            <button className="btn-secondary" onClick={() => store([])}>
              {l('Effacer ma progression', 'مسح التقدم', 'Clear progress')}
            </button>
          </div>
        </>
      ) : (
        <p>
          {l(
            'Vérifiez les pièces à fournir auprès de l’organisme.',
            'تأكد من الوثائق لدى الإدارة.',
            'Check required documents with the agency.',
          )}
        </p>
      )}
      <h4>{l('Où déposer la demande ?', 'أين يودع الطلب؟', 'Where to apply')}</h4>
      <p dir="auto">{guide.deposit ? t(lang, guide.deposit) : filingPlace(item, lang) || item.org}</p>
      {!guide.deposit && item.deposit !== filingPlace(item, lang) && (
        <details>
          <summary>{l('Libellé du fichier', 'النص الأصلي', 'Source wording')}</summary>
          <p dir="auto">{item.deposit}</p>
        </details>
      )}
      <h4>{t(lang, { fr: 'Les étapes', ar: 'الخطوات', en: 'Steps' })}</h4>
      <ol>
        {guide.steps.map((s) => (
          <li key={s.fr}>{t(lang, s)}</li>
        ))}
      </ol>
      {official?.days && (
        <>
          <h4>{t(lang, { fr: 'Délai officiel', ar: 'الأجل الرسمي', en: 'Official time limit' })}</h4>
          <p>
            {t(lang, {
              fr: `${official.days} jours`,
              ar: `${official.days} ${official.days <= 10 ? 'أيام' : 'يومًا'}`,
              en: `${official.days} days`,
            })}
          </p>
        </>
      )}
      {guide.tip && (
        <>
          <h4>{t(lang, { fr: 'Conseil', ar: 'نصيحة', en: 'Tip' })}</h4>
          <p>{t(lang, guide.tip)}</p>
        </>
      )}
      <h4>{t(lang, { fr: 'Sources officielles', ar: 'المصادر', en: 'Sources' })}</h4>
      <ul>
        {official && (
          <li>
            <a
              href={`https://www.idarati.ma/idarati-procedures/procedures/procedure/${official.page}`}
              target="_blank"
              rel="noreferrer"
            >
              {t(lang, {
                fr: 'Page officielle de la démarche, idarati.ma',
                ar: 'الصفحة الرسمية للمسطرة، idarati.ma',
                en: 'Official procedure page, idarati.ma',
              })}
            </a>
          </li>
        )}
        {guide.sources?.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {t(lang, s.label)}
            </a>
          </li>
        ))}
        {!official && !guide.sources && <li>{item.source}</li>}
      </ul>
      {official?.laws.length ? (
        <details>
          <summary>
            {t(lang, { fr: 'Textes de loi (en arabe)', ar: 'النصوص القانونية', en: 'Legal texts (in Arabic)' })}
          </summary>
          <ul lang="ar" dir="rtl">
            {official.laws.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <p className="rights-meta">
        {t(lang, {
          fr: `Vérifié le ${details.checkedOn.split('-').reverse().join('/')}. Résumé et traduction par Qadirin : le texte officiel arabe fait foi. Ceci n’est pas un avis juridique.`,
          ar: `آخر تحقق: ${details.checkedOn.split('-').reverse().join('/')}. الشرح من إعداد قادرين، والمرجع هو النص الرسمي. هذه المعلومات ليست استشارة قانونية.`,
          en: `Checked on ${details.checkedOn.split('-').reverse().join('/')}. Summary and translation by Qadirin: the official Arabic text prevails. This is not legal advice.`,
        })}
      </p>
    </div>
  );
}

export default function RightsGuideView({ lang, demarches, onSpeak }: RightsGuideViewProps) {
  const [cat, setCat] = useState<CatFilter>('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState('');

  const filtered = useMemo(() => {
    return demarches.filter((d) => {
      if (cat === 'aid' ? d.id !== 'sp-625' : cat !== 'all' && (d.category !== cat || d.id === 'sp-625'))
        return false;
      const label = Object.values(CAT_LABELS[d.id === 'sp-625' ? 'aid' : d.category]).join(' ');
      return matchesSearch(
        `${procedureTitle(d, lang)} ${d.titleFr} ${d.titleAr} ${d.org} ${d.deposit} ${label} ${EVERYDAY_WORDS[d.category]} handicap إعاقة`,
        search,
      );
    });
  }, [demarches, cat, search, lang]);

  const l = copyFor(lang);
  const heading = l('De quoi avez-vous besoin aujourd’hui ?', 'ماذا تحتاج اليوم؟', 'What do you need today?');
  const subtitle = l(
    'Trouvez les démarches, les documents et les organismes qui peuvent vous aider.',
    'اعثر على المساطر والوثائق والجهات التي تساعدك.',
    'Find procedures, documents and agencies that can help.',
  );
  const provenance = t(lang, {
    fr: 'Répertoire nettoyé depuis idarati.gov.ma (10/2025) et service-public.ma (2021) sur data.gov.ma. Ouvrez une démarche pour voir les étapes et les documents.',
    ar: 'لائحة منقاة من البوابة الوطنية idarati.gov.ma (10/2025) وservice-public.ma (2021) على data.gov.ma. افتح أي خدمة لترى الخطوات والوثائق.',
    en: 'Cleaned official catalog from idarati.gov.ma (10/2025) and service-public.ma (2021) on data.gov.ma. Open a procedure to see its steps and documents.',
  });

  return (
    <section aria-labelledby="rights-heading" className="guide">
      <div className="view-head">
        <div>
          <h1 id="rights-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}\n${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: '1.25rem', display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'end' }}>
          <div style={{ flex: '1 1 260px' }}>
            <label className="field-label" htmlFor="rights-search">
              {t(lang, {
                fr: 'Chercher une démarche ou un organisme',
                ar: 'ابحث عن مسطرة أو إدارة',
                en: 'Search a procedure or ministry',
              })}
            </label>
            <input
              id="rights-search"
              type="search"
              className="input-text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'مثال: بطاقة، جامعة، سيارة…'
                  : lang === 'fr'
                    ? 'Ex. carte, CNOPS, université, CNSS…'
                    : 'e.g. card, CNOPS, university, CNSS…'
              }
            />
          </div>
          <a
            href="https://khadamaty.social.gov.ma"
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
            style={{ textDecoration: 'none' }}
          >
            khadamaty.social.gov.ma <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>

        <div
          className="guide-needs"
          role="group"
          aria-label={l('Filtrer les démarches', 'تصفية المساطر', 'Filter procedures')}
          style={{ flexWrap: 'wrap' }}
        >
          {(Object.keys(CAT_LABELS) as CatFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              className="seg-btn"
              aria-pressed={cat === key}
              onClick={() => setCat(key)}
            >
              {t(lang, CAT_LABELS[key])}
            </button>
          ))}
        </div>
      </div>

      <details className="no-print">
        <summary>{l('Origine des informations', 'مصدر المعلومات', 'Data sources')}</summary>
        <p>{provenance}</p>
        <a href="#/sources">{l('Données ouvertes', 'البيانات المفتوحة', 'Open data')}</a>
      </details>
      <h2 className="section-title" aria-live="polite">
        {l('Démarches', 'المساطر', 'Procedures')} ({filtered.length})
      </h2>
      <div className="panel-flush">
        {filtered.map((item) => {
          const guide = guideFor(item.id);
          const free = item.isFree || guide?.free;
          const deposit = guide?.deposit ? t(lang, guide.deposit) : filingPlace(item, lang);
          const open = openId === item.id;
          return (
            <article key={item.id} className="rights-row" data-open={open}>
              <div>
                <h3 dir="auto">{procedureTitle(item, lang)}</h3>
                <p className="rights-meta" lang={lang === 'ar' ? 'fr' : 'ar'} dir="auto">
                  {lang === 'ar' ? item.titleFr : item.titleAr}
                </p>
                <p className="rights-meta">
                  <strong>{t(lang, { fr: 'Organisme :', ar: 'الإدارة:', en: 'Agency:' })}</strong>{' '}
                  <bdi>{item.org}</bdi>
                </p>
                {deposit && (
                  <p className="rights-meta">
                    <strong>{t(lang, { fr: 'Dépôt :', ar: 'مكان الإيداع:', en: 'Submit at:' })}</strong> {deposit}
                  </p>
                )}
                {!free && (
                  <p className="rights-meta">
                    <strong>{t(lang, { fr: 'Frais :', ar: 'الرسوم:', en: 'Fees:' })}</strong>{' '}
                    {item.fee === 'Non précisé' ? (
                      t(lang, {
                        fr: 'non précisés dans le fichier public',
                        ar: 'غير محددة في الملف العمومي',
                        en: 'not stated in the public file',
                      })
                    ) : (
                      <bdi>{item.fee}</bdi>
                    )}
                  </p>
                )}
                <p className="rights-meta">{item.source}</p>
                <button
                  type="button"
                  className="btn-secondary rights-toggle"
                  aria-expanded={open}
                  aria-controls={open ? `details-${item.id}` : undefined}
                  onClick={() => setOpenId(open ? '' : item.id)}
                >
                  <ChevronDown size={16} aria-hidden="true" />
                  {open
                    ? t(lang, { fr: 'Fermer les détails', ar: 'إغلاق التفاصيل', en: 'Close details' })
                    : t(lang, { fr: 'Étapes et documents', ar: 'الخطوات والوثائق', en: 'Steps and documents' })}
                  <span className="sr-only"> : {procedureTitle(item, lang)}</span>
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                {free && (
                  <span className="status-cell status-ok">
                    {t(lang, { fr: 'Gratuit', ar: 'مجانا', en: 'Free' })}
                  </span>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    onSpeak([titleSpeech(item, lang), ...(guide ? [guideSpeech(guide, lang)] : [])].join('\n'))
                  }
                >
                  <Volume2 size={14} aria-hidden="true" />
                  {t(lang, { fr: 'Écouter', ar: 'استماع', en: 'Listen' })}
                </button>
              </div>
              {open && <RightDetails item={item} lang={lang} />}
            </article>
          );
        })}
        {filtered.length === 0 && (
          <p style={{ padding: '1.5rem', color: 'var(--ink-muted)', margin: 0 }}>
            {t(lang, {
              fr: 'Aucune démarche ne correspond à cette recherche.',
              ar: 'لا توجد مسطرة مطابقة لبحثك.',
              en: 'No procedure matches your search.',
            })}
          </p>
        )}
      </div>
    </section>
  );
}

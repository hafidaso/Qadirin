import { useMemo, useState } from 'react';
import { ChevronDown, ExternalLink, Volume2 } from 'lucide-react';
import type { Demarche, Lang } from '../types';
import { UI, t } from '../i18n';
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

type CatFilter = 'all' | Demarche['category'];

const CAT_LABELS: Record<CatFilter, { fr: string; ar: string; en: string }> = {
  all: { fr: 'Toutes (38)', ar: 'الكل (38)', en: 'All (38)' },
  card_rights: { fr: 'Carte & certificat', ar: 'البطاقة والشهادة', en: 'Card & certificate' },
  health_amo: { fr: 'AMO & santé (CNOPS)', ar: 'التغطية الصحية CNOPS', en: 'Health & CNOPS' },
  education: { fr: 'Accompagnant universitaire', ar: 'مرافق بالجامعة', en: 'University assistant' },
  mobility_tax: { fr: 'Véhicule & douanes', ar: 'السيارة والجمارك', en: 'Vehicle & customs' },
  social_cnss: { fr: 'CNSS & AT/MP', ar: 'CNSS وحوادث الشغل', en: 'CNSS & pensions' },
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
  if (!guide) return null;
  const docs = guide.docs?.map((d) => t(lang, d))
    ?? official?.docs.map((ar) => (lang === 'ar' ? ar : DOC_WORDING[ar]?.[lang === 'fr' ? 0 : 1] ?? ar.replace('استمارة رقم', lang === 'fr' ? 'Formulaire' : 'Form')))
    ?? [];
  // The portal mixes headings such as "For the guardian:" with the documents.
  const groups: { title: string; docs: string[] }[] = [{ title: '', docs: [] }];
  docs.forEach((d) => (/:$/.test(d.trim()) || d === 'بالنسبة للمؤمن أو الأرملة' ? groups.push({ title: d, docs: [] }) : groups[groups.length - 1].docs.push(d)));

  return (
    <div className="rights-details" id={`details-${item.id}`}>
      {guide.notice && <p className="rights-notice"><strong>{t(lang, { fr: 'À savoir :', ar: 'انتبه:', en: 'Please note:' })}</strong> {t(lang, guide.notice)}</p>}
      {guide.video && (
        <figure>
          <video controls playsInline preload="none" poster={`/media/droits/${guide.video}.jpg`} src={`/media/droits/${guide.video}.mp4`} aria-label={t(lang, { fr: 'Vidéo explicative en arabe, sous-titrée', ar: 'فيديو يشرح هذا الحق، مع ترجمة مكتوبة', en: 'Explainer video in Arabic, with captions' })}>
            {/* Not on by default: the captions are already drawn in the picture. */}
            <track kind="captions" srcLang="ar" label="العربية" src={`/media/droits/${guide.video}.ar.vtt`} />
          </video>
          <figcaption className="rights-meta">
            {t(lang, { fr: 'Les deux présentateurs sont des personnages créés par IA, pas de vrais juristes.', ar: 'المقدّمان شخصيتان من إنشاء الذكاء الاصطناعي، وليسا محاميين حقيقيين.', en: 'The two presenters are AI-made characters, not real lawyers.' })}
          </figcaption>
        </figure>
      )}
      <h4>{t(lang, { fr: 'Ce que vous obtenez', ar: 'ماذا تستفيد؟', en: 'What you get' })}</h4>
      <p>{t(lang, guide.gives)}</p>
      <h4>{t(lang, { fr: 'Pour qui ?', ar: 'لمن هذا الحق؟', en: 'Who it is for' })}</h4>
      <p>{t(lang, guide.who)}</p>
      <h4>{t(lang, { fr: 'Les étapes', ar: 'الخطوات', en: 'Steps' })}</h4>
      <ol>{guide.steps.map((s) => <li key={s.fr}>{t(lang, s)}</li>)}</ol>
      {official?.days && (
        <>
          <h4>{t(lang, { fr: 'Délai officiel', ar: 'الأجل الرسمي', en: 'Official time limit' })}</h4>
          <p>{t(lang, { fr: `${official.days} jours`, ar: `${official.days} ${official.days <= 10 ? 'أيام' : 'يومًا'}`, en: `${official.days} days` })}</p>
        </>
      )}
      {docs.length > 0 && (
        <>
          <h4>{t(lang, { fr: 'Documents à préparer', ar: 'الوثائق المطلوبة', en: 'Documents to prepare' })}</h4>
          {groups.filter((g) => g.docs.length).map((g) => (
            <div key={g.title}>
              {g.title && <p><strong>{g.title}</strong></p>}
              <ul>{g.docs.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </div>
          ))}
        </>
      )}
      {guide.tip && (
        <>
          <h4>{t(lang, { fr: 'Conseil', ar: 'نصيحة', en: 'Tip' })}</h4>
          <p>{t(lang, guide.tip)}</p>
        </>
      )}
      <h4>{t(lang, { fr: 'Sources', ar: 'المصادر', en: 'Sources' })}</h4>
      <ul>
        {official && (
          <li>
            <a href={`https://www.idarati.ma/idarati-procedures/procedures/procedure/${official.page}`} target="_blank" rel="noreferrer">
              {t(lang, { fr: 'Page officielle de la démarche, idarati.ma', ar: 'الصفحة الرسمية للمسطرة، idarati.ma', en: 'Official procedure page, idarati.ma' })}
            </a>
          </li>
        )}
        {guide.sources?.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{t(lang, s.label)}</a></li>)}
        {!official && !guide.sources && <li>{item.source}</li>}
      </ul>
      {official?.laws.length ? (
        <details>
          <summary>{t(lang, { fr: 'Textes de loi (en arabe)', ar: 'النصوص القانونية', en: 'Legal texts (in Arabic)' })}</summary>
          <ul lang="ar" dir="rtl">{official.laws.map((l, i) => <li key={i}>{l}</li>)}</ul>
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
      if (cat !== 'all' && d.category !== cat) return false;
      const label = d.category === 'card_rights' ? '' : Object.values(CAT_LABELS[d.category]).join(' ');
      return matchesSearch(`${d.titleFr} ${d.titleAr} ${d.org} ${d.deposit} ${label} ${EVERYDAY_WORDS[d.category]}`, search);
    });
  }, [demarches, cat, search]);

  const heading = t(lang, {
    fr: 'Droits et démarches administratives officielles',
    ar: 'الحقوق والمساطر الإدارية الرسمية',
    en: 'Official disability rights and procedures',
  });

  const subtitle = t(lang, {
    fr: 'Répertoire nettoyé depuis idarati.gov.ma (10/2025) et service-public.ma (2021) sur data.gov.ma. Ouvrez une démarche pour voir les étapes et les documents.',
    ar: 'لائحة منقاة من البوابة الوطنية idarati.gov.ma (10/2025) وservice-public.ma (2021) على data.gov.ma. افتح أي خدمة لترى الخطوات والوثائق.',
    en: 'Cleaned official catalog from idarati.gov.ma (10/2025) and service-public.ma (2021) on data.gov.ma. Open a procedure to see its steps and documents.',
  });

  return (
    <section aria-labelledby="rights-heading">
      <div className="view-head">
        <div>
          <h1 id="rights-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}. ${subtitle}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: '1.25rem', display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'end' }}>
          <div style={{ flex: '1 1 260px' }}>
            <label className="field-label" htmlFor="rights-search">
              {t(lang, { fr: 'Chercher une démarche ou un organisme', ar: 'ابحث عن مسطرة أو إدارة', en: 'Search a procedure or ministry' })}
            </label>
            <input
              id="rights-search"
              type="search"
              className="input-text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: بطاقة، CNOPS، جامعة، سيارة، عجز…' : 'e.g. carte, CNOPS, university, CNSS…'}
            />
          </div>
          <a href="https://khadamaty.social.gov.ma" target="_blank" rel="noreferrer" className="btn-primary" style={{ textDecoration: 'none' }}>
            khadamaty.social.gov.ma <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="seg-group-light" role="group" aria-label="Filter procedures" style={{ flexWrap: 'wrap' }}>
          {(Object.keys(CAT_LABELS) as CatFilter[]).map((key) => (
            <button key={key} type="button" className="seg-btn" aria-pressed={cat === key} onClick={() => setCat(key)}>
              {t(lang, CAT_LABELS[key])}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-flush">
        {filtered.map((item) => {
          const guide = guideFor(item.id);
          const free = item.isFree || guide?.free;
          const deposit = guide?.deposit ? t(lang, guide.deposit) : item.deposit;
          const open = openId === item.id;
          return (
          <article key={item.id} className="rights-row">
            <div>
              <h3>{lang === 'ar' ? item.titleAr : item.titleFr}</h3>
              <p className="rights-meta">{lang === 'ar' ? item.titleFr : item.titleAr}</p>
              <p className="rights-meta">
                <strong>{t(lang, { fr: 'Organisme :', ar: 'الإدارة:', en: 'Agency:' })}</strong> {item.org}
              </p>
              {deposit && (
                <p className="rights-meta">
                  <strong>{t(lang, { fr: 'Dépôt :', ar: 'مكان الإيداع:', en: 'Submit at:' })}</strong> {deposit}
                </p>
              )}
              {!free && (
                <p className="rights-meta">
                  <strong>{t(lang, { fr: 'Frais :', ar: 'الرسوم:', en: 'Fees:' })}</strong>{' '}
                  {item.fee === 'Non précisé' ? t(lang, { fr: 'non précisés dans le fichier public', ar: 'غير محددة في الملف العمومي', en: 'not stated in the public file' }) : <bdi>{item.fee}</bdi>}
                </p>
              )}
              <p className="rights-meta">{item.source}</p>
              <button type="button" className="btn-secondary rights-toggle" aria-expanded={open} aria-controls={open ? `details-${item.id}` : undefined} onClick={() => setOpenId(open ? '' : item.id)}>
                <ChevronDown size={16} aria-hidden="true" />
                {open ? t(lang, { fr: 'Fermer les détails', ar: 'إغلاق التفاصيل', en: 'Close details' }) : t(lang, { fr: 'Étapes et documents', ar: 'الخطوات والوثائق', en: 'Steps and documents' })}
                <span className="sr-only"> : {lang === 'ar' ? item.titleAr : item.titleFr}</span>
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
              {free && <span className="status-cell status-ok">{t(lang, { fr: 'Gratuit', ar: 'مجانا', en: 'Free' })}</span>}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onSpeak([titleSpeech(item, lang), ...(guide ? [guideSpeech(guide, lang)] : [])].join('\n'))}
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
            {t(lang, { fr: 'Aucune démarche ne correspond à cette recherche.', ar: 'لا توجد مسطرة مطابقة لبحثك.', en: 'No procedure matches your search.' })}
          </p>
        )}
      </div>
    </section>
  );
}

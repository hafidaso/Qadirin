import { useMemo, useState } from 'react';
import { ExternalLink, Volume2 } from 'lucide-react';
import type { Demarche, Lang } from '../types';
import { UI, t } from '../i18n';
import { matchesSearch } from '../utils/discovery';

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

export default function RightsGuideView({ lang, demarches, onSpeak }: RightsGuideViewProps) {
  const [cat, setCat] = useState<CatFilter>('all');
  const [search, setSearch] = useState('');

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
    fr: 'Répertoire nettoyé depuis idarati.gov.ma (10/2025) et service-public.ma (2021) sur data.gov.ma. Pour déposer la demande en ligne : khadamaty.social.gov.ma.',
    ar: 'لائحة منقاة من البوابة الوطنية idarati.gov.ma (10/2025) وservice-public.ma (2021) على data.gov.ma. لإيداع الطلب رقميًا: khadamaty.social.gov.ma.',
    en: 'Cleaned official catalog from idarati.gov.ma (10/2025) and service-public.ma (2021) on data.gov.ma. Apply online at khadamaty.social.gov.ma.',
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
        {filtered.map((item) => (
          <article key={item.id} className="rights-row">
            <div>
              <h3>{lang === 'ar' ? item.titleAr : item.titleFr}</h3>
              <p className="rights-meta">{lang === 'ar' ? item.titleFr : item.titleAr}</p>
              <p className="rights-meta">
                <strong>{t(lang, { fr: 'Organisme :', ar: 'الإدارة:', en: 'Agency:' })}</strong> {item.org}
              </p>
              {item.deposit && (
                <p className="rights-meta">
                  <strong>{t(lang, { fr: 'Dépôt :', ar: 'مكان الإيداع:', en: 'Submit at:' })}</strong> {item.deposit}
                </p>
              )}
              {!item.isFree && (
                <p className="rights-meta">
                  <strong>{t(lang, { fr: 'Frais :', ar: 'الرسوم:', en: 'Fees:' })}</strong>{' '}
                  {item.fee === 'Non précisé' ? t(lang, { fr: 'non précisés dans le fichier public', ar: 'غير محددة في الملف العمومي', en: 'not stated in the public file' }) : <bdi>{item.fee}</bdi>}
                </p>
              )}
              <p className="rights-meta">{item.source}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
              {item.isFree && <span className="status-cell status-ok">{t(lang, { fr: 'Gratuit', ar: 'مجانا', en: 'Free' })}</span>}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onSpeak(lang === 'ar' ? `${item.titleAr}. ${item.org}. ${item.fee}` : `${item.titleFr}. ${item.org}. ${item.fee}`)}
              >
                <Volume2 size={14} aria-hidden="true" />
                {t(lang, { fr: 'Écouter', ar: 'استماع', en: 'Listen' })}
              </button>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <p style={{ padding: '1.5rem', color: 'var(--ink-muted)', margin: 0 }}>
            {t(lang, { fr: 'Aucune démarche ne correspond à cette recherche.', ar: 'لا توجد مسطرة مطابقة لبحثك.', en: 'No procedure matches your search.' })}
          </p>
        )}
      </div>
    </section>
  );
}

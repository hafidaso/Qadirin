import { useCallback, useEffect, useState } from 'react';
import { DISABILITIES } from '../data/offerSheet';
import { fromRow, publishOnline, withdrawOnline, type NewOffer } from '../store/useOnlineOffers';
import { offerLabel, offerTerms } from '../utils/discovery';
import { supabase } from '../utils/supabase';
import OfferForm from './OfferForm';
import type { Lang, PublishedOffer } from '../types';
import { t } from '../i18n';

/** A real company account: its offers go to the shared bank, not to this device. */
export default function CompanyOffers({ lang, company, onChanged }: { lang: Lang; company: string; onChanged: () => void }) {
  const [offers, setOffers] = useState<PublishedOffer[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('offers').select('*').is('withdrawn_at', null).order('created_at', { ascending: false });
    setFailed(Boolean(error));
    if (data) setOffers(data.map(fromRow));
  }, []);
  useEffect(() => { void load(); }, [load]);

  const changed = async (ok: boolean) => {
    if (ok) {
      onChanged();
      await load();
    }
    return ok;
  };

  return (
    <div className="split-grid">
      <OfferForm lang={lang} company={company} online onPublish={async (offer: NewOffer) => changed(await publishOnline(offer))} />
      <div className="panel">
        <h2 className="section-title">{t(lang, { fr: 'Mes offres en ligne', ar: 'عروضي المنشورة', en: 'My published jobs' })}{offers ? ` (${offers.length})` : ''}</h2>
        {failed && (
          <div role="alert">
            <p>{t(lang, { fr: 'L’opération n’a pas abouti. Vérifiez votre connexion.', ar: 'لم تكتمل العملية. تحقق من اتصالك بالإنترنت.', en: 'That did not work. Check your connection.' })}</p>
            <button type="button" className="btn-secondary" onClick={() => void load()}>{t(lang, { fr: 'Réessayer', ar: 'إعادة المحاولة', en: 'Try again' })}</button>
          </div>
        )}
        {offers?.length === 0 && <p>{t(lang, { fr: 'Aucune offre publiée pour le moment.', ar: 'لا يوجد أي عرض منشور حاليًا.', en: 'No job published yet.' })}</p>}
        {offers?.map((offer) => (
          <article key={offer.id} className="org-row">
            <h3 className="section-title" dir="auto">{offer.title}</h3>
            <p className="rights-meta">{offerLabel(offer, lang).city} · {offerTerms(offer, lang)}</p>
            <p className="rights-meta">{offer.disabilities.map((key) => t(lang, DISABILITIES[key])).join(' · ')}</p>
            <button type="button" className="btn-secondary" onClick={() => void withdrawOnline(offer.id).then(changed).then((ok) => { if (!ok) setFailed(true); })}>
              {t(lang, { fr: 'Retirer l’offre du site', ar: 'سحب العرض من الموقع', en: 'Take this job off the site' })}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

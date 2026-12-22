import { Check, FileText, MapPin } from 'lucide-react';
import { allStructures } from '../data/qadirinData';
import raw from '../data/structures.json';
import { copyFor } from '../i18n';
import type { Lang } from '../types';

// The real record explained on the sources page: published with the wrong city, corrected here.
const published = raw.find((x) => x.id === 'anapec-1179')!;
const corrected = allStructures.find((x) => x.id === published.id)!;

/** Picture of the "record's journey" card. Decorative: the card's own title says where the link goes. */
export default function RecordJourney({ lang }: { lang: Lang }) {
  const l = copyFor(lang);
  return (
    <div className="record-journey" aria-hidden="true">
      <div><i><FileText size={18} /></i><small>data.gov.ma</small><s dir="ltr">{published.city}</s></div>
      <div><i><Check size={18} /></i><small>{l('Ville corrigée', 'تصحيح المدينة', 'City corrected')}</small><b>{lang === 'ar' ? 'صفرو' : corrected.city}</b></div>
      <div><i><MapPin size={18} /></i><small>{l('Dans Qadirin', 'في قادرين', 'In Qadirin')}</small><b>{l('Visible sur la carte', 'ظاهرة على الخريطة', 'Shown on the map')}</b></div>
    </div>
  );
}

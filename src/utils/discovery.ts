import { regionalStats } from '../data/qadirinData';
import type { Lang, PublishedOffer } from '../types';

export function terms(value: string) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’'-]/g, ' ').trim();
}

const demoLabels: Record<string, {
  ar: { title: string; city: string };
  en: { title: string; city: string };
}> = {
  'off-1': {
    ar: { title: 'متدربة في المساعدة الإدارية', city: 'ورزازات' },
    en: { title: 'Administrative assistant intern', city: 'Ouarzazate' },
  },
  'off-2': {
    ar: { title: 'موظف خدمة العملاء (المحادثة والبريد الإلكتروني)', city: 'الرشيدية / عمل هجين' },
    en: { title: 'Customer service agent (chat and email)', city: 'Errachidia / Hybrid' },
  },
  'off-3': {
    ar: { title: 'موظف الأعمال المكتبية والأرشفة (بدون دبلوم)', city: 'ميدلت / عمل جزئي عن بُعد' },
    en: { title: 'Back-office and archive assistant (no degree required)', city: 'Midelt / Partly remote' },
  },
};

export function offerLabel(offer: PublishedOffer, lang: Lang) {
  return lang === 'fr' ? offer : demoLabels[offer.id]?.[lang] ?? offer;
}

export function offerLocation(offer: PublishedOffer) {
  const region = regionalStats.regions.find((entry) => entry.code === offer.regionCode);
  return terms([offer.city, demoLabels[offer.id]?.ar.city, region?.nameFr, region?.nameAr].filter(Boolean).join(' '));
}

export function offersLink(filters: { keyword?: string; city?: string; offer?: string } = {}, base = '#/emploi') {
  const query = new URLSearchParams();
  if (filters.keyword?.trim()) query.set('q', filters.keyword.trim());
  if (filters.city?.trim()) query.set('lieu', filters.city.trim());
  if (filters.offer) query.set('offre', filters.offer);
  return query.size ? `${base}?${query}` : base;
}

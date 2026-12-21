import { skillLabel } from '../data/adaptationCatalog';
import { regionalStats } from '../data/qadirinData';
import type { Lang, PublishedOffer } from '../types';

export function terms(value: string) {
  return value.normalize('NFKD').replace(/[\p{M}ـ]/gu, '').toLowerCase()
    .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[گڭ]/g, 'ك')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const SMALL_WORDS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'a', 'en', 'et', 'in', 'the', 'of', 'at', 'في', 'من', 'علي', 'الي', 'و']);
const bare = (word: string) => word.replace(/^(?:[وبفك]?ال|لل)(?=.{3})/, '');

export function searchWords(text: string) {
  return [...new Set(terms(text).split(' ').flatMap((word) => [word, bare(word), word.replace(/^[وبلفك](?=.{3})/, '')]))];
}

/** Every word of the query must start a word of the text, whatever the order, accents or Arabic article. */
export function matchesSearch(text: string | string[], query: string) {
  const all = terms(query).split(' ').filter(Boolean);
  const useful = all.filter((word) => !SMALL_WORDS.has(word));
  const words = typeof text === 'string' ? searchWords(text) : text;
  return (useful.length ? useful : all).every((q) => words.some((word) => word.startsWith(q) || word.startsWith(bare(q))));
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

export function offerText(offer: PublishedOffer) {
  const labels = demoLabels[offer.id];
  return [offer.title, labels?.ar.title, labels?.en.title, offer.company, offer.contract, offerLocation(offer),
    ...offer.skills.flatMap((skill) => [skill, skillLabel('ar', skill), skillLabel('en', skill)])].filter(Boolean).join(' ');
}

export function offerLocation(offer: PublishedOffer) {
  const region = regionalStats.regions.find((entry) => entry.code === offer.regionCode);
  return terms([offer.city, demoLabels[offer.id]?.ar.city, demoLabels[offer.id]?.en.city, region?.nameFr, region?.nameAr].filter(Boolean).join(' '));
}

export function offersLink(filters: { keyword?: string; city?: string; offer?: string } = {}, base = '#/emploi') {
  const query = new URLSearchParams();
  if (filters.keyword?.trim()) query.set('q', filters.keyword.trim());
  if (filters.city?.trim()) query.set('lieu', filters.city.trim());
  if (filters.offer) query.set('offre', filters.offer);
  return query.size ? `${base}?${query}` : base;
}

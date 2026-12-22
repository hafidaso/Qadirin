import { skillLabel } from '../data/adaptationCatalog';
import { CONTRACTS, DISABILITIES } from '../data/offerSheet';
import { WORK_MODES } from '../data/profileOptions';
import { PROVINCES } from '../data/provinces';
import { t } from '../i18n';
import { regionalStats } from '../data/qadirinData';
import type { Lang, PublishedOffer } from '../types';
import { terms } from './terms';

export { terms };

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

const demoLabels: Record<string, Record<'ar' | 'en', { title: string; tasks: string }>> = {
  'off-1': {
    ar: { title: 'مساعد(ة) إداري(ة)', tasks: 'إدخال الملفات في الحاسوب، وترتيب الوثائق، والرد على الرسائل الإلكترونية.' },
    en: { title: 'Administrative assistant', tasks: 'Enter files on a computer, sort documents and answer emails.' },
  },
  'off-2': {
    ar: { title: 'موظف(ة) خدمة العملاء (المحادثة والبريد الإلكتروني)', tasks: 'الرد على العملاء كتابةً، ومتابعة الشكايات، وتسجيل الأجوبة. بدون أي مكالمة هاتفية.' },
    en: { title: 'Customer service agent (chat and email)', tasks: 'Answer customers in writing, follow up complaints and log the replies. No phone calls.' },
  },
  'off-3': {
    ar: { title: 'موظف(ة) الأرشيف', tasks: 'فرز الوثائق ووضع الملصقات عليها وترتيبها، مع تعليمات بالصور ومرافق في العمل.' },
    en: { title: 'Archive assistant', tasks: 'Sort, label and store documents, with picture instructions and a tutor.' },
  },
  'off-4': {
    ar: { title: 'مستشار(ة) عبر الهاتف', tasks: 'الرد على المكالمات، وإرشاد العملاء، وملء بطاقاتهم باستعمال قارئ الشاشة.' },
    en: { title: 'Phone adviser', tasks: 'Take calls, help customers and fill in their record using a screen reader.' },
  },
  'off-5': {
    ar: { title: 'خياط(ة) في ورشة', tasks: 'تجميع الملابس وإتمامها، جلوسًا في مكان ثابت، باتباع نماذج جاهزة.' },
    en: { title: 'Workshop tailor', tasks: 'Assemble and finish clothes, seated at a fixed station, following models.' },
  },
};

/** What an offer shows in one language. A company's own words are kept as written. */
export function offerLabel(offer: PublishedOffer, lang: Lang) {
  const { title, tasks } = lang === 'fr' ? offer : demoLabels[offer.id]?.[lang] ?? offer;
  const province = PROVINCES.find((p) => p.nameFr === offer.city);
  return { title, tasks, city: (lang === 'ar' && province?.nameAr) || offer.city };
}

/** One line for cards and lists: contract, work mode, pay. */
export function offerTerms(offer: PublishedOffer, lang: Lang) {
  const pay = offer.salary ? `${new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang).format(offer.salary)} ${t(lang, { fr: 'DH', ar: 'درهم', en: 'MAD' })}` : '';
  return [t(lang, CONTRACTS[offer.contract]), t(lang, WORK_MODES[offer.workMode]), pay].filter(Boolean).join(' · ');
}

export function offerText(offer: PublishedOffer) {
  const texts = (['fr', 'ar', 'en'] as const).flatMap((lang) => {
    const { title, tasks } = offerLabel(offer, lang);
    return [title, tasks, offerTerms(offer, lang), ...offer.skills.map((skill) => skillLabel(lang, skill)), ...offer.disabilities.map((key) => DISABILITIES[key][lang])];
  });
  // People also search with the older words.
  return [offer.company, offerLocation(offer), ...texts, offer.disabilities.length ? 'handicap إعاقة' : ''].join(' ');
}

export function offerLocation(offer: PublishedOffer) {
  const region = regionalStats.regions.find((entry) => entry.code === offer.regionCode);
  return terms([offer.city, offerLabel(offer, 'ar').city, region?.nameFr, region?.nameAr].filter(Boolean).join(' '));
}

export function offersLink(filters: { keyword?: string; city?: string; offer?: string } = {}, base = '#/emploi') {
  const query = new URLSearchParams();
  if (filters.keyword?.trim()) query.set('q', filters.keyword.trim());
  if (filters.city?.trim()) query.set('lieu', filters.city.trim());
  if (filters.offer) query.set('offre', filters.offer);
  return query.size ? `${base}?${query}` : base;
}

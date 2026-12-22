import { UI } from '../i18n';
import { allStructures, regionalStats, type AssistantFaq } from '../data/qadirinData';
import type { Lang, Structure, StructureCategory } from '../types';
import { matchesSearch, searchWords, terms } from './discovery';
import { MOROCCO_CITY_PRESETS } from './geo';

// Each row names one city in every spelling: the open data uses French in some files and Arabic in others.
const CITIES = [
  ...MOROCCO_CITY_PRESETS.map((c) => [c.fr, c.ar, c.en]),
  ...allStructures.filter((s) => s.category === 'coaph').map((s) => [s.city, s.province]),
  ['Fès', 'Fez'], ['Marrakech', 'Marrakesh'], ['Errachidia', 'الراشيدية'],
  ['Chefchaouen', 'شفشاون'], ['Al Hoceïma', 'الحسيمة'], ['Témara', 'تمارة'],
  ['Ouezzane', 'وزان'], ['Sefrou', 'صفرو'], ['El Hajeb', 'الحاجب'],
].map((names) => names.map(terms));

const spellings = (names: string[]) => {
  const known = names.map(terms).filter(Boolean);
  return [...new Set([...known, ...CITIES.filter((row) => row.some((n) => known.includes(n))).flat()])];
};

const index = new WeakMap<Structure, { cities: string[]; texts: string[][] }>();
function entry(s: Structure) {
  let found = index.get(s);
  if (!found) {
    const cities = spellings([s.city, s.province]);
    const label = Object.values(UI.categories[s.category]).join(' ').replace(/\(\d+\)/g, '');
    const region = regionalStats.regions.find((r) => r.code === s.regionCode);
    // People also search with the older words.
    const older = s.category === 'handicap_assoc' ? 'handicap إعاقة' : '';
    const place = `${s.nameFr} ${s.nameAr} ${label} ${older} ${cities.join(' ')}`;
    const address = `${place} ${s.addressFr} ${s.addressAr}`;
    found = { cities, texts: [place, address, `${address} ${region?.nameFr ?? ''} ${region?.nameAr ?? ''}`].map(searchWords) };
    index.set(s, found);
  }
  return found;
}

/** Matching places: those in the city first, then by address, then the rest of the region. */
export function searchPlaces(places: Structure[], query: string): Structure[] {
  if (!terms(query)) return places;
  return places
    .map((s) => ({ s, rank: entry(s).texts.findIndex((text) => matchesSearch(text, query)) }))
    .filter((x) => x.rank !== -1)
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.s);
}

const ASKED: [StructureCategory, RegExp][] = [
  ['hospital', /hopita|hospital|مستشفي/],
  ['ofppt', /ofppt|formation|former|training|\btrain\b|تكوين|اتكون/],
  ['anapec', /anapec|انابيك/],
  ['handicap_assoc', /associat|جمعي/],
  ['mjcc', /jeunes|youth|شباب/],
  ['entraide', /entraide|التعاون الوطني/],
  ['bts', /\bbts\b/],
  ['coaph', /coaph|centre|center|مركز|مراكز/],
];

function cityIn(question: string): string[] | undefined {
  const named = CITIES.flat()
    .filter((name) => name && new RegExp(`(^| )[بلوف]?(ال|لل)?${name.replace(/^ال/, '')}( |$)`).test(question))
    .sort((a, b) => b.length - a.length)[0];
  return named ? spellings([named]) : undefined;
}

/** Answer "where is … in <city>?" from the open data, or nothing when that is not the question. */
export function answerPlace(question: string, lang: Lang): { text: string; source: string } | null {
  const q = terms(question);
  const city = cityIn(q);
  if (!city || /carte|card|بطاق|concours|مبارا|exam/.test(q)) return null;
  const category = ASKED.find(([, words]) => words.test(q))?.[0] ?? (q.split(' ').length <= 3 ? 'coaph' : undefined);
  if (!category) return null;
  // These two have a fuller recorded answer.
  if (category === 'coaph' && (city.includes('ouarzazate') || city.includes('midelt'))) return null;

  const inCity = (s: Structure) => entry(s).cities.some((name) => city.includes(name));
  const all = allStructures.filter((s) => s.category === category);
  const local = all.filter(inCity);
  // A few old rows carry a wrong region, so keep the one most of the city's rows agree on.
  const regions = allStructures.filter(inCity).map((s) => s.regionCode);
  const count = (code: string) => regions.filter((r) => r === code).length;
  const region = [...regions].sort((a, b) => count(b) - count(a))[0];
  const shown = (local.length ? local : all.filter((s) => s.regionCode === region)).slice(0, 3);
  if (!shown.length) return null;

  const say = (fr: string, ar: string, en: string) => (lang === 'ar' ? ar : lang === 'en' ? en : fr);
  const lines = shown.map((s) => {
    const name = (lang === 'ar' && s.nameAr) || s.nameFr;
    const address = (lang === 'ar' ? s.addressAr || s.addressFr : s.addressFr || s.addressAr) || s.city;
    const phone = s.phone ? `\u2066${s.phone}\u2069` : say('téléphone non renseigné', 'الهاتف غير متوفر', 'no phone listed');
    return `• ${name} · ${address.replace(/[\u202a-\u202e]/g, '')} · ${phone}`;
  });
  const intro = local.length
    ? say(`Lieux trouvés : ${local.length}`, `عدد الأماكن التي وجدناها: ${local.length}`, `Places found: ${local.length}`) +
      (local.length > 3 ? say(' (voici les 3 premiers).', ' (هذه أول 3 منها).', ' (here are the first 3).') : '.')
    : say(
        'Nos données ne contiennent aucun lieu de ce type dans cette ville. Dans la même région :',
        'لا تتضمن بياناتنا مكانًا من هذا النوع في هذه المدينة. في نفس الجهة:',
        'Our data lists no place of this type in this city. In the same region:'
      );
  return { text: [intro, ...lines].join('\n'), source: [...new Set(shown.map((s) => s.source))].join(' · ') };
}
